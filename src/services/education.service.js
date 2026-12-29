const { EducationRepository } = require('../repositories/education.repository');
const { AppError } = require('../utils/api-response');
const { triggerRevalidate } = require('../utils/revalidate');

const EducationService = {
  list() {
    return EducationRepository.findAll();
  },

  async create(input) {
    const created = await EducationRepository.create({
      institution: input.institution,
      major: input.major,
      description: input.description || null,
      startDate: new Date(input.startDate),
      endDate: input.isCurrent || !input.endDate ? null : new Date(input.endDate),
      isCurrent: input.isCurrent,
    });
    await triggerRevalidate(['educations']);
    return created;
  },

  async update(id, input) {
    const existing = await EducationRepository.findById(id);
    if (!existing) throw new AppError(404, 'Education tidak ditemukan');

    const isCurrent = input.isCurrent ?? existing.isCurrent;
    const updated = await EducationRepository.update(id, {
      ...(input.institution !== undefined ? { institution: input.institution } : {}),
      ...(input.major !== undefined ? { major: input.major } : {}),
      ...(input.description !== undefined ? { description: input.description || null } : {}),
      ...(input.startDate !== undefined ? { startDate: new Date(input.startDate) } : {}),
      ...(input.isCurrent !== undefined ? { isCurrent: input.isCurrent } : {}),
      ...(isCurrent
        ? { endDate: null }
        : input.endDate !== undefined
          ? { endDate: input.endDate ? new Date(input.endDate) : null }
          : {}),
    });
    await triggerRevalidate(['educations']);
    return updated;
  },

  async remove(id) {
    const existing = await EducationRepository.findById(id);
    if (!existing) throw new AppError(404, 'Education tidak ditemukan');
    await EducationRepository.delete(id);
    await triggerRevalidate(['educations']);
  },
};

module.exports = { EducationService };
