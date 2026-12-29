const { SocialLinkRepository } = require('../repositories/social-link.repository');
const { AppError } = require('../utils/api-response');
const { triggerRevalidate } = require('../utils/revalidate');

const SocialLinkService = {
  list() {
    return SocialLinkRepository.findAll();
  },

  async create(data) {
    const created = await SocialLinkRepository.create(data);
    await triggerRevalidate(['social-links']);
    return created;
  },

  async update(id, data) {
    const existing = await SocialLinkRepository.findById(id);
    if (!existing) throw new AppError(404, 'Social link tidak ditemukan');
    const updated = await SocialLinkRepository.update(id, data);
    await triggerRevalidate(['social-links']);
    return updated;
  },

  async remove(id) {
    const existing = await SocialLinkRepository.findById(id);
    if (!existing) throw new AppError(404, 'Social link tidak ditemukan');
    await SocialLinkRepository.delete(id);
    await triggerRevalidate(['social-links']);
  },

  async reorder(items) {
    await SocialLinkRepository.reorder(items);
    await triggerRevalidate(['social-links']);
    return SocialLinkRepository.findAll();
  },
};

module.exports = { SocialLinkService };
