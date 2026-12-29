const { env } = require('../config/env');
const { StorageService } = require('../config/supabase');
const { STORAGE_BUCKETS } = require('../constants/storage');
const { ProfileRepository } = require('../repositories/profile.repository');
const { AppError } = require('../utils/api-response');
const { buildStoragePath, validateUploadedFile } = require('../utils/file-validation');
const { triggerRevalidate } = require('../utils/revalidate');

const ProfileService = {
  async getPublicProfile() {
    const profile = await ProfileRepository.getFirst();
    if (!profile) {
      throw new AppError(404, 'Profil belum diatur');
    }
    return profile;
  },

  async updateProfile(input) {
    const updated = await ProfileRepository.upsert({
      name: input.name,
      headline: input.headline,
      bio: input.bio,
      email: input.email || null,
      phone: input.phone || null,
      location: input.location || null,
    });
    await triggerRevalidate(['profile']);
    return updated;
  },

  async uploadPhoto(file) {
    const detected = validateUploadedFile(file, 'image');
    const existing = await ProfileRepository.getFirst();
    if (!existing) {
      throw new AppError(404, 'Data profil belum dibuat');
    }

    const objectPath = buildStoragePath('avatar', detected.ext);
    const uploaded = await StorageService.uploadBuffer(
      STORAGE_BUCKETS.PROFILE,
      objectPath,
      file.buffer,
      detected.mime
    );

    try {
      const updated = await ProfileRepository.updatePhoto(existing.id, uploaded.url, uploaded.path);
      if (existing.photoPath && existing.photoPath !== uploaded.path) {
        await StorageService.removeFiles(STORAGE_BUCKETS.PROFILE, [existing.photoPath]);
      }
      await triggerRevalidate(['profile']);
      return updated;
    } catch (err) {
      await StorageService.removeFiles(STORAGE_BUCKETS.PROFILE, [uploaded.path]);
      throw err;
    }
  },

  async uploadCv(file) {
    const detected = validateUploadedFile(file, 'pdf');
    const existing = await ProfileRepository.getFirst();
    if (!existing) {
      throw new AppError(404, 'Data profil belum dibuat');
    }

    const objectPath = buildStoragePath('cv', detected.ext);
    const uploaded = await StorageService.uploadBuffer(
      STORAGE_BUCKETS.DOCUMENTS,
      objectPath,
      file.buffer,
      detected.mime
    );

    try {
      const updated = await ProfileRepository.updateCv(existing.id, uploaded.url, uploaded.path);
      if (existing.cvPath && existing.cvPath !== uploaded.path) {
        await StorageService.removeFiles(STORAGE_BUCKETS.DOCUMENTS, [existing.cvPath]);
      }
      await triggerRevalidate(['profile']);
      return updated;
    } catch (err) {
      await StorageService.removeFiles(STORAGE_BUCKETS.DOCUMENTS, [uploaded.path]);
      throw err;
    }
  },

  async getCvDownloadUrl() {
    const existing = await ProfileRepository.getFirst();
    if (!existing || !existing.cvUrl) {
      throw new AppError(404, 'CV belum tersedia');
    }

    if (env.SUPABASE_CV_PRIVATE && existing.cvPath) {
      const signedUrl = await StorageService.createSignedUrl(
        STORAGE_BUCKETS.DOCUMENTS,
        existing.cvPath,
        60
      );
      return { url: signedUrl, isSigned: true };
    }

    return { url: existing.cvUrl, isSigned: false };
  },
};

module.exports = { ProfileService };
