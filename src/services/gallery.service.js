const { StorageService } = require('../config/supabase');
const { STORAGE_BUCKETS } = require('../constants/storage');
const { GalleryRepository } = require('../repositories/gallery.repository');
const { AppError } = require('../utils/api-response');
const { buildStoragePath, validateUploadedFile } = require('../utils/file-validation');
const { triggerRevalidate } = require('../utils/revalidate');

const GalleryService = {
  list() {
    return GalleryRepository.findAll();
  },

  async createWithUpload(input, file) {
    const detected = validateUploadedFile(file, 'image');
    const objectPath = buildStoragePath('items', detected.ext);

    const uploaded = await StorageService.uploadBuffer(
      STORAGE_BUCKETS.GALLERY,
      objectPath,
      file.buffer,
      detected.mime
    );

    try {
      const created = await GalleryRepository.create({
        title: input.title,
        description: input.description || null,
        imageUrl: uploaded.url,
        imagePath: uploaded.path,
      });
      await triggerRevalidate(['gallery']);
      return created;
    } catch (err) {
      await StorageService.removeFiles(STORAGE_BUCKETS.GALLERY, [uploaded.path]);
      throw err;
    }
  },

  async update(id, input) {
    const existing = await GalleryRepository.findById(id);
    if (!existing) throw new AppError(404, 'Item galeri tidak ditemukan');

    const updated = await GalleryRepository.update(id, {
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.description !== undefined ? { description: input.description || null } : {}),
    });
    await triggerRevalidate(['gallery']);
    return updated;
  },

  async replaceImage(id, file) {
    const detected = validateUploadedFile(file, 'image');
    const existing = await GalleryRepository.findById(id);
    if (!existing) throw new AppError(404, 'Item galeri tidak ditemukan');

    const objectPath = buildStoragePath('items', detected.ext);
    const uploaded = await StorageService.uploadBuffer(
      STORAGE_BUCKETS.GALLERY,
      objectPath,
      file.buffer,
      detected.mime
    );

    try {
      const updated = await GalleryRepository.updateImage(id, uploaded.url, uploaded.path);
      if (existing.imagePath && existing.imagePath !== uploaded.path) {
        await StorageService.removeFiles(STORAGE_BUCKETS.GALLERY, [existing.imagePath]);
      }
      await triggerRevalidate(['gallery']);
      return updated;
    } catch (err) {
      await StorageService.removeFiles(STORAGE_BUCKETS.GALLERY, [uploaded.path]);
      throw err;
    }
  },

  async remove(id) {
    const existing = await GalleryRepository.findById(id);
    if (!existing) throw new AppError(404, 'Item galeri tidak ditemukan');

    await GalleryRepository.delete(id);
    await StorageService.removeFiles(STORAGE_BUCKETS.GALLERY, [existing.imagePath]);
    await triggerRevalidate(['gallery']);
  },
};

module.exports = { GalleryService };
