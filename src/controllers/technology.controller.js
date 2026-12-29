const { TechnologyService } = require('../services/technology.service');
const { sendSuccess } = require('../utils/api-response');

const TechnologyController = {
  async list(_req, res) {
    const data = await TechnologyService.list();
    return sendSuccess(res, data);
  },

  async create(req, res) {
    const created = await TechnologyService.create(req.body);
    return sendSuccess(res, created, 'Teknologi berhasil ditambahkan', 201);
  },

  async update(req, res) {
    const updated = await TechnologyService.update(req.params.id, req.body);
    return sendSuccess(res, updated, 'Teknologi berhasil diperbarui');
  },

  async remove(req, res) {
    await TechnologyService.remove(req.params.id);
    return sendSuccess(res, null, 'Teknologi berhasil dihapus');
  },
};

module.exports = { TechnologyController };
