const { ExperienceService } = require('../services/experience.service');
const { sendSuccess } = require('../utils/api-response');

const ExperienceController = {
  async list(_req, res) {
    const data = await ExperienceService.list();
    return sendSuccess(res, data);
  },

  async create(req, res) {
    const created = await ExperienceService.create(req.body);
    return sendSuccess(res, created, 'Pengalaman berhasil ditambahkan', 201);
  },

  async update(req, res) {
    const updated = await ExperienceService.update(req.params.id, req.body);
    return sendSuccess(res, updated, 'Pengalaman berhasil diperbarui');
  },

  async remove(req, res) {
    await ExperienceService.remove(req.params.id);
    return sendSuccess(res, null, 'Pengalaman berhasil dihapus');
  },
};

module.exports = { ExperienceController };
