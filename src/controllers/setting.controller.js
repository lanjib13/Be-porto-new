const { SettingService } = require('../services/setting.service');
const { sendSuccess } = require('../utils/api-response');

const SettingController = {
  async getPublic(_req, res) {
    const settings = await SettingService.getPublicMap();
    return sendSuccess(res, settings);
  },

  async update(req, res) {
    const settings = await SettingService.updateSettings(req.body);
    return sendSuccess(res, settings, 'Pengaturan website berhasil diperbarui');
  },

  async uploadFavicon(req, res) {
    const settings = await SettingService.uploadFavicon(req.file);
    return sendSuccess(res, settings, 'Favicon berhasil diunggah');
  },

  async uploadHeroBackground(req, res) {
    const settings = await SettingService.uploadHeroBackground(req.file);
    return sendSuccess(res, settings, 'Background Hero berhasil diunggah');
  },
};

module.exports = { SettingController };
