const { MessageService } = require('../services/message.service');
const { sendPaginated, sendSuccess } = require('../utils/api-response');

const MessageController = {
  async submitContact(req, res) {
    await MessageService.submitContact(req.body);
    return sendSuccess(res, null, 'Pesan Anda berhasil dikirim', 201);
  },

  async listAdmin(req, res) {
    const { items, meta } = await MessageService.listAdmin(req.query);
    return sendPaginated(res, items, meta);
  },

  async getById(req, res) {
    const data = await MessageService.getById(req.params.id);
    return sendSuccess(res, data);
  },

  async updateStatus(req, res) {
    const updated = await MessageService.updateStatus(req.params.id, req.body.status);
    return sendSuccess(res, updated, 'Status pesan berhasil diperbarui');
  },

  async remove(req, res) {
    await MessageService.remove(req.params.id);
    return sendSuccess(res, null, 'Pesan berhasil dihapus');
  },
};

module.exports = { MessageController };
