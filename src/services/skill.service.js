const { SkillRepository } = require('../repositories/skill.repository');
const { AppError } = require('../utils/api-response');
const { triggerRevalidate } = require('../utils/revalidate');

const SkillService = {
  list() {
    return SkillRepository.findAll();
  },

  async create(data) {
    const created = await SkillRepository.create({
      ...data,
      icon: data.icon || null,
    });
    await triggerRevalidate(['skills']);
    return created;
  },

  async update(id, data) {
    const existing = await SkillRepository.findById(id);
    if (!existing) throw new AppError(404, 'Skill tidak ditemukan');
    const updated = await SkillRepository.update(id, {
      ...data,
      ...(data.icon !== undefined ? { icon: data.icon || null } : {}),
    });
    await triggerRevalidate(['skills']);
    return updated;
  },

  async remove(id) {
    const existing = await SkillRepository.findById(id);
    if (!existing) throw new AppError(404, 'Skill tidak ditemukan');
    await SkillRepository.delete(id);
    await triggerRevalidate(['skills']);
  },

  async reorder(items) {
    await SkillRepository.reorder(items);
    await triggerRevalidate(['skills']);
    return SkillRepository.findAll();
  },
};

module.exports = { SkillService };
