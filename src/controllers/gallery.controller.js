const { GalleryService } = require('../services/gallery.service');
const { sendSuccess } = require('../utils/api-response');

const GalleryController = {
  async list(_req, res) {
    const data = await GalleryService.list();
    return sendSuccess(res, data);
  },

  async create(req, res) {
    const created = await GalleryService.createWithUpload(req.body, req.file);
    return sendSuccess(res, created, 'Foto galeri berhasil ditambahkan', 201);
  },

  async update(req, res) {
    const updated = await GalleryService.update(req.params.id, req.body);
    return sendSuccess(res, updated, 'Item galeri berhasil diperbarui');
  },

  async uploadImage(req, res) {
    const updated = await GalleryService.replaceImage(req.params.id, req.file);
    return sendSuccess(res, updated, 'Foto galeri berhasil diperbarui');
  },

  async remove(req, res) {
    await GalleryService.remove(req.params.id);
    return sendSuccess(res, null, 'Item galeri berhasil dihapus');
  },
};

module.exports = { GalleryController };
