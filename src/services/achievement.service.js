const { StorageService } = require('../config/supabase');
const { STORAGE_BUCKETS } = require('../constants/storage');
const { AchievementRepository } = require('../repositories/achievement.repository');
const { AppError } = require('../utils/api-response');
const { buildStoragePath, validateUploadedFile } = require('../utils/file-validation');
const { triggerRevalidate } = require('../utils/revalidate');

const AchievementService = {
  list() {
    return AchievementRepository.findAll();
  },

  async create(input) {
    const created = await AchievementRepository.create({
      title: input.title,
      organizer: input.organizer || null,
      achievementDate: new Date(input.achievementDate),
      sortOrder: input.sortOrder,
    });
    await triggerRevalidate(['achievements']);
    return created;
  },

  async update(id, input) {
    const existing = await AchievementRepository.findById(id);
    if (!existing) throw new AppError(404, 'Achievement tidak ditemukan');

    const updated = await AchievementRepository.update(id, {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.organizer !== undefined ? { organizer: input.organizer || null } : {}),
      ...(input.achievementDate !== undefined
        ? { achievementDate: new Date(input.achievementDate) }
        : {}),
      ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
    });
    await triggerRevalidate(['achievements']);
    return updated;
  },

  async uploadMedia(id, file) {
    const detected = validateUploadedFile(file, 'image-or-pdf');
    const existing = await AchievementRepository.findById(id);
    if (!existing) throw new AppError(404, 'Achievement tidak ditemukan');

    const objectPath = buildStoragePath('certificates', detected.ext);
    const uploaded = await StorageService.uploadBuffer(
      STORAGE_BUCKETS.ACHIEVEMENTS,
      objectPath,
      file.buffer,
      detected.mime
    );

    try {
      const updated = await AchievementRepository.updateImage(id, uploaded.url, uploaded.path);
      if (existing.imagePath && existing.imagePath !== uploaded.path) {
        await StorageService.removeFiles(STORAGE_BUCKETS.ACHIEVEMENTS, [existing.imagePath]);
      }
      await triggerRevalidate(['achievements']);
      return updated;
    } catch (err) {
      await StorageService.removeFiles(STORAGE_BUCKETS.ACHIEVEMENTS, [uploaded.path]);
      throw err;
    }
  },

  async remove(id) {
    const existing = await AchievementRepository.findById(id);
    if (!existing) throw new AppError(404, 'Achievement tidak ditemukan');

    await AchievementRepository.delete(id);
    await StorageService.removeFiles(STORAGE_BUCKETS.ACHIEVEMENTS, [existing.imagePath]);
    await triggerRevalidate(['achievements']);
  },

  async reorder(items) {
    await AchievementRepository.reorder(items);
    await triggerRevalidate(['achievements']);
    return AchievementRepository.findAll();
  },
};

module.exports = { AchievementService };
