const { TechnologyRepository } = require('../repositories/technology.repository');
const { AppError } = require('../utils/api-response');
const { triggerRevalidate } = require('../utils/revalidate');
const { slugify } = require('../utils/slug');

const TechnologyService = {
  list() {
    return TechnologyRepository.findAll();
  },

  async create(data) {
    const slug = slugify(data.slug || data.name);
    if (!slug) throw new AppError(422, 'Slug teknologi tidak valid');

    const created = await TechnologyRepository.create({
      name: data.name,
      slug,
      icon: data.icon || null,
    });
    await triggerRevalidate(['technologies', 'projects']);
    return created;
  },

  async update(id, data) {
    const existing = await TechnologyRepository.findById(id);
    if (!existing) throw new AppError(404, 'Teknologi tidak ditemukan');

    const nextSlug =
      data.slug !== undefined
        ? slugify(data.slug)
        : data.name !== undefined
          ? slugify(data.name)
          : undefined;

    if (nextSlug !== undefined && !nextSlug) {
      throw new AppError(422, 'Slug teknologi tidak valid');
    }

    const updated = await TechnologyRepository.update(id, {
      ...(data.name !== undefined ? { name: data.name } : {}),
      ...(nextSlug !== undefined ? { slug: nextSlug } : {}),
      ...(data.icon !== undefined ? { icon: data.icon || null } : {}),
    });
    await triggerRevalidate(['technologies', 'projects']);
    return updated;
  },

  async remove(id) {
    const existing = await TechnologyRepository.findById(id);
    if (!existing) throw new AppError(404, 'Teknologi tidak ditemukan');
    await TechnologyRepository.delete(id);
    await triggerRevalidate(['technologies', 'projects']);
  },
};

module.exports = { TechnologyService };
