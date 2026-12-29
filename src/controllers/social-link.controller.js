const { SocialLinkService } = require('../services/social-link.service');
const { sendSuccess } = require('../utils/api-response');

const SocialLinkController = {
  async list(_req, res) {
    const data = await SocialLinkService.list();
    return sendSuccess(res, data);
  },

  async create(req, res) {
    const created = await SocialLinkService.create(req.body);
    return sendSuccess(res, created, 'Social link berhasil ditambahkan', 201);
  },

  async update(req, res) {
    const updated = await SocialLinkService.update(req.params.id, req.body);
    return sendSuccess(res, updated, 'Social link berhasil diperbarui');
  },

  async remove(req, res) {
    await SocialLinkService.remove(req.params.id);
    return sendSuccess(res, null, 'Social link berhasil dihapus');
  },

  async reorder(req, res) {
    const data = await SocialLinkService.reorder(req.body.items);
    return sendSuccess(res, data, 'Urutan social link berhasil diperbarui');
  },
};

module.exports = { SocialLinkController };
