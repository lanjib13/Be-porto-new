const { ProjectService } = require('../services/project.service');
const { sendPaginated, sendSuccess } = require('../utils/api-response');

const ProjectController = {
  async listPublic(req, res) {
    const { items, meta } = await ProjectService.listPublic(req.query);
    return sendPaginated(res, items, meta);
  },

  async listFeaturedPublic(_req, res) {
    const items = await ProjectService.listFeaturedPublic();
    return sendSuccess(res, items);
  },

  async getPublicBySlug(req, res) {
    const project = await ProjectService.getPublicBySlug(req.params.slug);
    return sendSuccess(res, project);
  },

  async listAdmin(req, res) {
    const { items, meta } = await ProjectService.listAdmin(req.query);
    return sendPaginated(res, items, meta);
  },

  async getAdminById(req, res) {
    const project = await ProjectService.getAdminById(req.params.id);
    return sendSuccess(res, project);
  },

  async create(req, res) {
    const created = await ProjectService.create(req.body);
    return sendSuccess(res, created, 'Project berhasil ditambahkan', 201);
  },

  async update(req, res) {
    const updated = await ProjectService.update(req.params.id, req.body);
    return sendSuccess(res, updated, 'Project berhasil diperbarui');
  },

  async uploadThumbnail(req, res) {
    const updated = await ProjectService.uploadThumbnail(req.params.id, req.file);
    return sendSuccess(res, updated, 'Thumbnail project berhasil diunggah');
  },

  async uploadImages(req, res) {
    const gallery = await ProjectService.uploadImages(req.params.id, req.files);
    return sendSuccess(res, gallery, 'Gambar galeri project berhasil diunggah', 201);
  },

  async reorderImages(req, res) {
    const updated = await ProjectService.reorderImages(req.params.id, req.body.items);
    return sendSuccess(res, updated, 'Urutan galeri project berhasil diperbarui');
  },

  async deleteImage(req, res) {
    await ProjectService.deleteImage(req.params.id, req.params.imageId);
    return sendSuccess(res, null, 'Gambar galeri berhasil dihapus');
  },

  async replaceTechnologies(req, res) {
    const updated = await ProjectService.replaceTechnologies(
      req.params.id,
      req.body.technologyIds
    );
    return sendSuccess(res, updated, 'Teknologi project berhasil diperbarui');
  },

  async updateStatus(req, res) {
    const updated = await ProjectService.updateStatus(req.params.id, req.body.status);
    return sendSuccess(res, updated, 'Status project berhasil diperbarui');
  },

  async remove(req, res) {
    await ProjectService.remove(req.params.id);
    return sendSuccess(res, null, 'Project berhasil dihapus');
  },
};

module.exports = { ProjectController };
