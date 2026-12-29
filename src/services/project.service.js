const { StorageService } = require('../config/supabase');
const { STORAGE_BUCKETS } = require('../constants/storage');
const { ProjectLinksRepository } = require('../repositories/project-links.repository');
const { ProjectRepository } = require('../repositories/project.repository');
const { AppError } = require('../utils/api-response');
const { buildStoragePath, validateUploadedFile } = require('../utils/file-validation');
const { triggerRevalidate } = require('../utils/revalidate');
const { slugify } = require('../utils/slug');

function attachLinks(project, linksMap) {
  if (!project) return project;
  const entry = linksMap ? linksMap[project.id] : null;
  return {
    ...project,
    githubFrontendUrl: entry?.githubFrontendUrl ?? null,
    githubBackendUrl: entry?.githubBackendUrl ?? null,
    extraLinks: Array.isArray(entry?.extraLinks) ? entry.extraLinks : [],
  };
}

async function attachLinksToList(projects) {
  const linksMap = await ProjectLinksRepository.getMap();
  return projects.map((project) => attachLinks(project, linksMap));
}

async function attachLinksToOne(project) {
  const links = await ProjectLinksRepository.getByProjectId(project.id);
  return attachLinks(project, { [project.id]: links });
}

const ProjectService = {
  async listPublic(query) {
    const { items, total } = await ProjectRepository.findPublicPaginated(query);
    return {
      items: await attachLinksToList(items),
      meta: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
      },
    };
  },

  async listFeaturedPublic() {
    const items = await ProjectRepository.findFeaturedPublic();
    return attachLinksToList(items);
  },

  async getPublicBySlug(slug) {
    const project = await ProjectRepository.findPublishedBySlug(slug);
    if (!project) {
      throw new AppError(404, 'Project tidak ditemukan');
    }
    return attachLinksToOne(project);
  },

  async listAdmin(query) {
    const { items, total } = await ProjectRepository.findAdminPaginated(query);
    return {
      items: await attachLinksToList(items),
      meta: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
      },
    };
  },

  async getAdminById(id) {
    const project = await ProjectRepository.findById(id);
    if (!project) throw new AppError(404, 'Project tidak ditemukan');
    return attachLinksToOne(project);
  },

  async create(input) {
    const slug = slugify(input.slug || input.title);
    if (!slug) throw new AppError(422, 'Slug project tidak valid');

    const { githubFrontendUrl, githubBackendUrl, extraLinks, ...prismaInput } = input;

    const created = await ProjectRepository.create({
      ...prismaInput,
      slug,
      category: prismaInput.category || null,
      githubUrl: prismaInput.githubUrl || null,
      demoUrl: prismaInput.demoUrl || null,
    });

    const savedLinks = await ProjectLinksRepository.upsert(created.id, {
      githubFrontendUrl,
      githubBackendUrl,
      extraLinks,
    });

    await triggerRevalidate(['projects']);
    return attachLinks(created, { [created.id]: savedLinks });
  },

  async update(id, input) {
    const existing = await ProjectRepository.findById(id);
    if (!existing) throw new AppError(404, 'Project tidak ditemukan');

    const { githubFrontendUrl, githubBackendUrl, extraLinks, ...prismaInput } = input;

    const nextSlug = prismaInput.slug !== undefined ? slugify(prismaInput.slug) : undefined;
    if (nextSlug !== undefined && !nextSlug) {
      throw new AppError(422, 'Slug project tidak valid');
    }

    const updated = await ProjectRepository.update(id, {
      ...prismaInput,
      ...(nextSlug !== undefined ? { slug: nextSlug } : {}),
      ...(prismaInput.category !== undefined ? { category: prismaInput.category || null } : {}),
      ...(prismaInput.githubUrl !== undefined ? { githubUrl: prismaInput.githubUrl || null } : {}),
      ...(prismaInput.demoUrl !== undefined ? { demoUrl: prismaInput.demoUrl || null } : {}),
    });

    let links = await ProjectLinksRepository.getByProjectId(id);
    if (
      githubFrontendUrl !== undefined ||
      githubBackendUrl !== undefined ||
      extraLinks !== undefined
    ) {
      links = await ProjectLinksRepository.upsert(id, {
        githubFrontendUrl:
          githubFrontendUrl !== undefined ? githubFrontendUrl : links.githubFrontendUrl,
        githubBackendUrl:
          githubBackendUrl !== undefined ? githubBackendUrl : links.githubBackendUrl,
        extraLinks: extraLinks !== undefined ? extraLinks : links.extraLinks,
      });
    }

    await triggerRevalidate(['projects']);
    return attachLinks(updated, { [updated.id]: links });
  },

  async uploadThumbnail(projectId, file) {
    const detected = validateUploadedFile(file, 'image');
    const existing = await ProjectRepository.findById(projectId);
    if (!existing) throw new AppError(404, 'Project tidak ditemukan');

    const objectPath = buildStoragePath(`${projectId}/thumbnail`, detected.ext);
    const uploaded = await StorageService.uploadBuffer(
      STORAGE_BUCKETS.PROJECTS,
      objectPath,
      file.buffer,
      detected.mime
    );

    try {
      const updated = await ProjectRepository.updateThumbnail(projectId, uploaded.url, uploaded.path);
      if (existing.thumbnailPath && existing.thumbnailPath !== uploaded.path) {
        await StorageService.removeFiles(STORAGE_BUCKETS.PROJECTS, [existing.thumbnailPath]);
      }
      await triggerRevalidate(['projects']);
      return attachLinksToOne(updated);
    } catch (err) {
      await StorageService.removeFiles(STORAGE_BUCKETS.PROJECTS, [uploaded.path]);
      throw err;
    }
  },

  async uploadImages(projectId, files) {
    if (!files || files.length === 0) {
      throw new AppError(422, 'Minimal satu gambar galeri wajib diunggah');
    }

    const existing = await ProjectRepository.findById(projectId);
    if (!existing) throw new AppError(404, 'Project tidak ditemukan');

    const validatedFiles = files.map((file) => ({
      file,
      detected: validateUploadedFile(file, 'image'),
    }));

    const uploadedItems = [];

    try {
      for (const item of validatedFiles) {
        const objectPath = buildStoragePath(`${projectId}/gallery`, item.detected.ext);
        const uploaded = await StorageService.uploadBuffer(
          STORAGE_BUCKETS.PROJECTS,
          objectPath,
          item.file.buffer,
          item.detected.mime
        );
        uploadedItems.push({ imageUrl: uploaded.url, imagePath: uploaded.path });
      }

      const gallery = await ProjectRepository.addImages(projectId, uploadedItems);
      await triggerRevalidate(['projects']);
      return gallery;
    } catch (err) {
      await StorageService.removeFiles(
        STORAGE_BUCKETS.PROJECTS,
        uploadedItems.map((img) => img.imagePath)
      );
      throw err;
    }
  },

  async reorderImages(projectId, items) {
    const existing = await ProjectRepository.findById(projectId);
    if (!existing) throw new AppError(404, 'Project tidak ditemukan');
    await ProjectRepository.reorderImages(projectId, items);
    await triggerRevalidate(['projects']);
    const reloaded = await ProjectRepository.findById(projectId);
    return attachLinksToOne(reloaded);
  },

  async deleteImage(projectId, imageId) {
    const image = await ProjectRepository.findImage(projectId, imageId);
    if (!image) throw new AppError(404, 'Gambar galeri tidak ditemukan');

    await ProjectRepository.deleteImage(image.id);
    await StorageService.removeFiles(STORAGE_BUCKETS.PROJECTS, [image.imagePath]);
    await triggerRevalidate(['projects']);
  },

  async replaceTechnologies(projectId, technologyIds) {
    const existing = await ProjectRepository.findById(projectId);
    if (!existing) throw new AppError(404, 'Project tidak ditemukan');
    const updated = await ProjectRepository.replaceTechnologies(projectId, technologyIds);
    await triggerRevalidate(['projects']);
    return attachLinksToOne(updated);
  },

  async updateStatus(projectId, status) {
    const existing = await ProjectRepository.findById(projectId);
    if (!existing) throw new AppError(404, 'Project tidak ditemukan');
    const updated = await ProjectRepository.updateStatus(projectId, status);
    await triggerRevalidate(['projects']);
    return attachLinksToOne(updated);
  },

  async remove(projectId) {
    const existing = await ProjectRepository.findById(projectId);
    if (!existing) throw new AppError(404, 'Project tidak ditemukan');

    const pathsToDelete = [
      existing.thumbnailPath,
      ...existing.images.map((img) => img.imagePath),
    ];

    await ProjectRepository.delete(projectId);
    await ProjectLinksRepository.remove(projectId);
    await StorageService.removeFiles(STORAGE_BUCKETS.PROJECTS, pathsToDelete);
    await triggerRevalidate(['projects']);
  },
};

module.exports = { ProjectService };
