const { ContentStatus } = require('@prisma/client');
const { prisma } = require('../config/prisma');

const projectInclude = {
  images: {
    orderBy: { sortOrder: 'asc' },
  },
  technologies: {
    include: {
      technology: true,
    },
  },
};

const ProjectRepository = {
  async findPublicPaginated(params) {
    const where = {
      status: ContentStatus.PUBLISHED,
    };

    if (params.search) {
      where.OR = [
        { title: { contains: params.search, mode: 'insensitive' } },
        { summary: { contains: params.search, mode: 'insensitive' } },
        { description: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    if (params.category) {
      where.category = { equals: params.category, mode: 'insensitive' };
    }

    if (params.technology) {
      where.technologies = {
        some: {
          technology: {
            slug: { equals: params.technology.toLowerCase(), mode: 'insensitive' },
          },
        },
      };
    }

    const skip = (params.page - 1) * params.limit;

    const [items, total] = await Promise.all([
      prisma.project.findMany({
        where,
        include: projectInclude,
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
        skip,
        take: params.limit,
      }),
      prisma.project.count({ where }),
    ]);

    return { items, total };
  },

  findFeaturedPublic() {
    return prisma.project.findMany({
      where: {
        status: ContentStatus.PUBLISHED,
        isFeatured: true,
      },
      include: projectInclude,
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      take: 6,
    });
  },

  findPublishedBySlug(slug) {
    return prisma.project.findFirst({
      where: {
        slug,
        status: ContentStatus.PUBLISHED,
      },
      include: projectInclude,
    });
  },

  async findAdminPaginated(params) {
    const where = {};
    if (params.status) {
      where.status = params.status;
    }
    if (params.search) {
      where.OR = [
        { title: { contains: params.search, mode: 'insensitive' } },
        { summary: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const skip = (params.page - 1) * params.limit;
    const [items, total] = await Promise.all([
      prisma.project.findMany({
        where,
        include: projectInclude,
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
        skip,
        take: params.limit,
      }),
      prisma.project.count({ where }),
    ]);

    return { items, total };
  },

  findById(id) {
    return prisma.project.findUnique({
      where: { id },
      include: projectInclude,
    });
  },

  create(data) {
    const { technologyIds = [], ...projectData } = data;
    const uniqueTechIds = [...new Set(technologyIds)];
    return prisma.project.create({
      data: {
        ...projectData,
        ...(uniqueTechIds.length > 0
          ? {
              technologies: {
                create: uniqueTechIds.map((technologyId) => ({ technologyId })),
              },
            }
          : {}),
      },
      include: projectInclude,
    });
  },

  update(id, data) {
    const { technologyIds, ...projectData } = data;
    const uniqueTechIds =
      technologyIds !== undefined ? [...new Set(technologyIds)] : undefined;

    return prisma.project.update({
      where: { id },
      data: {
        ...projectData,
        ...(uniqueTechIds !== undefined
          ? {
              technologies: {
                deleteMany: {},
                ...(uniqueTechIds.length > 0
                  ? {
                      create: uniqueTechIds.map((technologyId) => ({ technologyId })),
                    }
                  : {}),
              },
            }
          : {}),
      },
      include: projectInclude,
    });
  },

  updateThumbnail(id, thumbnailUrl, thumbnailPath) {
    return prisma.project.update({
      where: { id },
      data: { thumbnailUrl, thumbnailPath },
      include: projectInclude,
    });
  },

  async addImages(projectId, uploadedImages) {
    const lastImage = await prisma.projectImage.findFirst({
      where: { projectId },
      orderBy: { sortOrder: 'desc' },
      select: { sortOrder: true },
    });
    const baseOrder = lastImage ? lastImage.sortOrder + 1 : 0;

    await prisma.projectImage.createMany({
      data: uploadedImages.map((img, idx) => ({
        projectId,
        imageUrl: img.imageUrl,
        imagePath: img.imagePath,
        sortOrder: baseOrder + idx,
      })),
    });

    return prisma.projectImage.findMany({
      where: { projectId },
      orderBy: { sortOrder: 'asc' },
    });
  },

  findImage(projectId, imageId) {
    return prisma.projectImage.findFirst({
      where: { id: imageId, projectId },
    });
  },

  deleteImage(imageId) {
    return prisma.projectImage.delete({ where: { id: imageId } });
  },

  reorderImages(projectId, items) {
    return prisma.$transaction(
      items.map((item) =>
        prisma.projectImage.updateMany({
          where: { id: item.id, projectId },
          data: { sortOrder: item.sortOrder },
        })
      )
    );
  },

  replaceTechnologies(projectId, technologyIds) {
    const uniqueTechIds = [...new Set(technologyIds)];
    return prisma.project.update({
      where: { id: projectId },
      data: {
        technologies: {
          deleteMany: {},
          ...(uniqueTechIds.length > 0
            ? {
                create: uniqueTechIds.map((technologyId) => ({ technologyId })),
              }
            : {}),
        },
      },
      include: projectInclude,
    });
  },

  updateStatus(id, status) {
    return prisma.project.update({
      where: { id },
      data: { status },
      include: projectInclude,
    });
  },

  delete(id) {
    return prisma.project.delete({ where: { id } });
  },
};

module.exports = { ProjectRepository };
