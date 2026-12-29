const { ExperienceRepository } = require('../repositories/experience.repository');
const { AppError } = require('../utils/api-response');
const { triggerRevalidate } = require('../utils/revalidate');

const ExperienceService = {
  list() {
    return ExperienceRepository.findAll();
  },

  async create(input) {
    const created = await ExperienceRepository.create({
      organization: input.organization,
      position: input.position,
      description: input.description || null,
      startDate: new Date(input.startDate),
      endDate: input.isCurrent || !input.endDate ? null : new Date(input.endDate),
      isCurrent: input.isCurrent,
    });
    await triggerRevalidate(['experiences']);
    return created;
  },

  async update(id, input) {
    const existing = await ExperienceRepository.findById(id);
    if (!existing) throw new AppError(404, 'Experience tidak ditemukan');

    const isCurrent = input.isCurrent ?? existing.isCurrent;
    const updated = await ExperienceRepository.update(id, {
      ...(input.organization !== undefined ? { organization: input.organization } : {}),
      ...(input.position !== undefined ? { position: input.position } : {}),
      ...(input.description !== undefined ? { description: input.description || null } : {}),
      ...(input.startDate !== undefined ? { startDate: new Date(input.startDate) } : {}),
      ...(input.isCurrent !== undefined ? { isCurrent: input.isCurrent } : {}),
      ...(isCurrent
        ? { endDate: null }
        : input.endDate !== undefined
          ? { endDate: input.endDate ? new Date(input.endDate) : null }
          : {}),
    });
    await triggerRevalidate(['experiences']);
    return updated;
  },

  async remove(id) {
    const existing = await ExperienceRepository.findById(id);
    if (!existing) throw new AppError(404, 'Experience tidak ditemukan');
    await ExperienceRepository.delete(id);
    await triggerRevalidate(['experiences']);
  },
};

module.exports = { ExperienceService };
