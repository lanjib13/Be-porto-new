const { StorageService } = require('../config/supabase');
const { ALLOWED_SETTING_KEYS, STORAGE_BUCKETS } = require('../constants/storage');
const { SettingRepository } = require('../repositories/setting.repository');
const { buildStoragePath, validateUploadedFile } = require('../utils/file-validation');
const { triggerRevalidate } = require('../utils/revalidate');

const SettingService = {
  async getPublicMap() {
    const rows = await SettingRepository.findAll();
    const map = {};
    for (const row of rows) {
      if (
        row.key === 'favicon_path' ||
        row.key === 'hero_bg_path' ||
        row.key === 'hero_slides' ||
        row.key === 'project_links'
      ) {
        continue;
      }
      map[row.key] = row.value;
    }
    return map;
  },

  async updateSettings(input) {
    const entries = [];

    for (const key of ALLOWED_SETTING_KEYS) {
      const value = input[key];
      if (value !== undefined) {
        entries.push({ key, value });
      }
    }

    await SettingRepository.upsertMany(entries);
    await triggerRevalidate(['settings']);
    return this.getPublicMap();
  },

  async uploadFavicon(file) {
    const detected = validateUploadedFile(file, 'favicon');
    const existingPath = await SettingRepository.findByKey('favicon_path');

    const objectPath = buildStoragePath('favicon', detected.ext);
    const uploaded = await StorageService.uploadBuffer(
      STORAGE_BUCKETS.PROFILE,
      objectPath,
      file.buffer,
      detected.mime
    );

    try {
      await SettingRepository.upsertMany([
        { key: 'favicon_url', value: uploaded.url },
        { key: 'favicon_path', value: uploaded.path },
      ]);
      if (existingPath && existingPath.value && existingPath.value !== uploaded.path) {
        await StorageService.removeFiles(STORAGE_BUCKETS.PROFILE, [existingPath.value]);
      }
      await triggerRevalidate(['settings']);
      return this.getPublicMap();
    } catch (err) {
      await StorageService.removeFiles(STORAGE_BUCKETS.PROFILE, [uploaded.path]);
      throw err;
    }
  },

  async uploadHeroBackground(file) {
    const detected = validateUploadedFile(file, 'image');
    const existingPath = await SettingRepository.findByKey('hero_bg_path');

    const objectPath = buildStoragePath('hero', detected.ext);
    const uploaded = await StorageService.uploadBuffer(
      STORAGE_BUCKETS.PROFILE,
      objectPath,
      file.buffer,
      detected.mime
    );

    try {
      await SettingRepository.upsertMany([
        { key: 'hero_bg_url', value: uploaded.url },
        { key: 'hero_bg_path', value: uploaded.path },
      ]);
      if (existingPath && existingPath.value && existingPath.value !== uploaded.path) {
        await StorageService.removeFiles(STORAGE_BUCKETS.PROFILE, [existingPath.value]);
      }
      await triggerRevalidate(['settings']);
      return this.getPublicMap();
    } catch (err) {
      await StorageService.removeFiles(STORAGE_BUCKETS.PROFILE, [uploaded.path]);
      throw err;
    }
  },
};

module.exports = { SettingService };
