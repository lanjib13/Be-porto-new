const { HeroSlideService } = require('../services/hero-slide.service');
const { sendSuccess } = require('../utils/api-response');

const HeroSlideController = {
  async listPublic(_req, res) {
    const data = await HeroSlideService.listPublic();
    return sendSuccess(res, data);
  },

  async listAdmin(_req, res) {
    const data = await HeroSlideService.listAdmin();
    return sendSuccess(res, data);
  },

  async create(req, res) {
    const created = await HeroSlideService.createWithUpload(req.body, req.file);
    return sendSuccess(res, created, 'Slide hero berhasil ditambahkan', 201);
  },

  async update(req, res) {
    const updated = await HeroSlideService.update(req.params.id, req.body);
    return sendSuccess(res, updated, 'Slide hero berhasil diperbarui');
  },

  async uploadImage(req, res) {
    const updated = await HeroSlideService.replaceImage(req.params.id, req.file);
    return sendSuccess(res, updated, 'Foto slide hero berhasil diperbarui');
  },

  async remove(req, res) {
    await HeroSlideService.remove(req.params.id);
    return sendSuccess(res, null, 'Slide hero berhasil dihapus');
  },
};

module.exports = { HeroSlideController };
