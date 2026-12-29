const { AchievementService } = require('../services/achievement.service');
const { sendSuccess } = require('../utils/api-response');

const AchievementController = {
  async list(_req, res) {
    const data = await AchievementService.list();
    return sendSuccess(res, data);
  },

  async create(req, res) {
    const created = await AchievementService.create(req.body);
    return sendSuccess(res, created, 'Prestasi berhasil ditambahkan', 201);
  },

  async update(req, res) {
    const updated = await AchievementService.update(req.params.id, req.body);
    return sendSuccess(res, updated, 'Prestasi berhasil diperbarui');
  },

  async uploadMedia(req, res) {
    const updated = await AchievementService.uploadMedia(req.params.id, req.file);
    return sendSuccess(res, updated, 'Sertifikat prestasi berhasil diunggah');
  },

  async remove(req, res) {
    await AchievementService.remove(req.params.id);
    return sendSuccess(res, null, 'Prestasi berhasil dihapus');
  },

  async reorder(req, res) {
    const data = await AchievementService.reorder(req.body.items);
    return sendSuccess(res, data, 'Urutan prestasi berhasil diperbarui');
  },
};

module.exports = { AchievementController };
