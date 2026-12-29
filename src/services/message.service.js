const { MessageRepository } = require('../repositories/message.repository');
const { AppError } = require('../utils/api-response');

const MessageService = {
  async submitContact(input) {
    if (input.website && input.website.trim().length > 0) {
      return { accepted: true, filtered: true };
    }

    return MessageRepository.create({
      name: input.name,
      email: input.email,
      subject: input.subject,
      body: input.body,
    });
  },

  async listAdmin(query) {
    const { items, total } = await MessageRepository.findPaginated(query);
    return {
      items,
      meta: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
      },
    };
  },

  async getById(id) {
    const message = await MessageRepository.findById(id);
    if (!message) throw new AppError(404, 'Pesan tidak ditemukan');
    return message;
  },

  async updateStatus(id, status) {
    const existing = await MessageRepository.findById(id);
    if (!existing) throw new AppError(404, 'Pesan tidak ditemukan');
    return MessageRepository.updateStatus(id, status);
  },

  async remove(id) {
    const existing = await MessageRepository.findById(id);
    if (!existing) throw new AppError(404, 'Pesan tidak ditemukan');
    await MessageRepository.delete(id);
  },
};

module.exports = { MessageService };
