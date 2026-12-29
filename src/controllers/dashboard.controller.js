const { DashboardService } = require('../services/dashboard.service');
const { sendSuccess } = require('../utils/api-response');

const DashboardController = {
  async getStats(_req, res) {
    const stats = await DashboardService.getStats();
    return sendSuccess(res, stats);
  },

  async getRecentProjects(_req, res) {
    const projects = await DashboardService.getRecentProjects();
    return sendSuccess(res, projects);
  },

  async getRecentMessages(_req, res) {
    const messages = await DashboardService.getRecentMessages();
    return sendSuccess(res, messages);
  },
};

module.exports = { DashboardController };
