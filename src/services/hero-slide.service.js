const crypto = require('crypto');
const { StorageService } = require('../config/supabase');
const { STORAGE_BUCKETS } = require('../constants/storage');
const { HeroSlideRepository } = require('../repositories/hero-slide.repository');
const { AppError } = require('../utils/api-response');
const { buildStoragePath, validateUploadedFile } = require('../utils/file-validation');
const { triggerRevalidate } = require('../utils/revalidate');

function sortSlides(slides) {
  return [...slides].sort((a, b) => {
    const orderDiff = (Number(a.sortOrder) || 0) - (Number(b.sortOrder) || 0);
    if (orderDiff !== 0) return orderDiff;
    const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return dateA - dateB;
  });
}

function sanitizeSlide(slide) {
  return {
    id: slide.id,
    subtitle: slide.subtitle ?? null,
    title: slide.title,
    description: slide.description ?? null,
    imageUrl: slide.imageUrl,
    sortOrder: Number.isFinite(Number(slide.sortOrder)) ? Number(slide.sortOrder) : 0,
    isActive: slide.isActive !== false,
    createdAt: slide.createdAt,
    updatedAt: slide.updatedAt,
  };
}

const HeroSlideService = {
  async listPublic() {
    const slides = await HeroSlideRepository.findAll();
    return sortSlides(slides.filter((slide) => slide.isActive !== false)).map(sanitizeSlide);
  },

  async listAdmin() {
    const slides = await HeroSlideRepository.findAll();
    return sortSlides(slides).map(sanitizeSlide);
  },

  async createWithUpload(input, file) {
    const detected = validateUploadedFile(file, 'image');
    const objectPath = buildStoragePath('hero', detected.ext);

    const uploaded = await StorageService.uploadBuffer(
      STORAGE_BUCKETS.PROFILE,
      objectPath,
      file.buffer,
      detected.mime
    );

    try {
      const now = new Date().toISOString();
      const slides = await HeroSlideRepository.findAll();
      const created = {
        id: crypto.randomUUID(),
        title: input.title,
        subtitle: input.subtitle || null,
        description: input.description || null,
        imageUrl: uploaded.url,
        imagePath: uploaded.path,
        sortOrder: input.sortOrder ?? 0,
        isActive: input.isActive !== false,
        createdAt: now,
        updatedAt: now,
      };
      slides.push(created);
      await HeroSlideRepository.saveAll(slides);
      await triggerRevalidate(['hero-slides', 'settings']);
      return sanitizeSlide(created);
    } catch (err) {
      await StorageService.removeFiles(STORAGE_BUCKETS.PROFILE, [uploaded.path]);
      throw err;
    }
  },

  async update(id, input) {
    const slides = await HeroSlideRepository.findAll();
    const index = slides.findIndex((slide) => slide.id === id);
    if (index === -1) throw new AppError(404, 'Slide hero tidak ditemukan');

    const existing = slides[index];
    const updated = {
      ...existing,
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.subtitle !== undefined ? { subtitle: input.subtitle || null } : {}),
      ...(input.description !== undefined ? { description: input.description || null } : {}),
      ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
      updatedAt: new Date().toISOString(),
    };

    slides[index] = updated;
    await HeroSlideRepository.saveAll(slides);
    await triggerRevalidate(['hero-slides', 'settings']);
    return sanitizeSlide(updated);
  },

  async replaceImage(id, file) {
    const detected = validateUploadedFile(file, 'image');
    const slides = await HeroSlideRepository.findAll();
    const index = slides.findIndex((slide) => slide.id === id);
    if (index === -1) throw new AppError(404, 'Slide hero tidak ditemukan');

    const existing = slides[index];
    const objectPath = buildStoragePath('hero', detected.ext);
    const uploaded = await StorageService.uploadBuffer(
      STORAGE_BUCKETS.PROFILE,
      objectPath,
      file.buffer,
      detected.mime
    );

    try {
      const updated = {
        ...existing,
        imageUrl: uploaded.url,
        imagePath: uploaded.path,
        updatedAt: new Date().toISOString(),
      };
      slides[index] = updated;
      await HeroSlideRepository.saveAll(slides);

      if (existing.imagePath && existing.imagePath !== uploaded.path) {
        await StorageService.removeFiles(STORAGE_BUCKETS.PROFILE, [existing.imagePath]);
      }

      await triggerRevalidate(['hero-slides', 'settings']);
      return sanitizeSlide(updated);
    } catch (err) {
      await StorageService.removeFiles(STORAGE_BUCKETS.PROFILE, [uploaded.path]);
      throw err;
    }
  },

  async remove(id) {
    const slides = await HeroSlideRepository.findAll();
    const existing = slides.find((slide) => slide.id === id);
    if (!existing) throw new AppError(404, 'Slide hero tidak ditemukan');

    const remaining = slides.filter((slide) => slide.id !== id);
    await HeroSlideRepository.saveAll(remaining);

    if (existing.imagePath) {
      await StorageService.removeFiles(STORAGE_BUCKETS.PROFILE, [existing.imagePath]);
    }
    await triggerRevalidate(['hero-slides', 'settings']);
  },
};

module.exports = { HeroSlideService };
