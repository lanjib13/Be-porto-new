const { SkillService } = require('../services/skill.service');
const { sendSuccess } = require('../utils/api-response');

const SkillController = {
  async list(_req, res) {
    const data = await SkillService.list();
    return sendSuccess(res, data);
  },

  async create(req, res) {
    const created = await SkillService.create(req.body);
    return sendSuccess(res, created, 'Skill berhasil ditambahkan', 201);
  },

  async update(req, res) {
    const updated = await SkillService.update(req.params.id, req.body);
    return sendSuccess(res, updated, 'Skill berhasil diperbarui');
  },

  async remove(req, res) {
    await SkillService.remove(req.params.id);
    return sendSuccess(res, null, 'Skill berhasil dihapus');
  },

  async reorder(req, res) {
    const data = await SkillService.reorder(req.body.items);
    return sendSuccess(res, data, 'Urutan skill berhasil diperbarui');
  },
};

module.exports = { SkillController };
