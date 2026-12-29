const { ProfileService } = require('../services/profile.service');
const { sendSuccess } = require('../utils/api-response');

const ProfileController = {
  async getPublic(_req, res) {
    const profile = await ProfileService.getPublicProfile();
    return sendSuccess(res, profile);
  },

  async update(req, res) {
    const profile = await ProfileService.updateProfile(req.body);
    return sendSuccess(res, profile, 'Profil berhasil diperbarui');
  },

  async uploadPhoto(req, res) {
    const profile = await ProfileService.uploadPhoto(req.file);
    return sendSuccess(res, profile, 'Foto profil berhasil diunggah');
  },

  async uploadCv(req, res) {
    const profile = await ProfileService.uploadCv(req.file);
    return sendSuccess(res, profile, 'CV berhasil diunggah');
  },

  async getCvDownload(_req, res) {
    const result = await ProfileService.getCvDownloadUrl();
    return sendSuccess(res, result);
  },
};

module.exports = { ProfileController };
