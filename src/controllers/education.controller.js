const { EducationService } = require('../services/education.service');
const { sendSuccess } = require('../utils/api-response');

const EducationController = {
  async list(_req, res) {
    const data = await EducationService.list();
    return sendSuccess(res, data);
  },

  async create(req, res) {
    const created = await EducationService.create(req.body);
    return sendSuccess(res, created, 'Pendidikan berhasil ditambahkan', 201);
  },

  async update(req, res) {
    const updated = await EducationService.update(req.params.id, req.body);
    return sendSuccess(res, updated, 'Pendidikan berhasil diperbarui');
  },

  async remove(req, res) {
    await EducationService.remove(req.params.id);
    return sendSuccess(res, null, 'Pendidikan berhasil dihapus');
  },
};

module.exports = { EducationController };
