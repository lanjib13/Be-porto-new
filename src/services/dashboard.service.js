const { DashboardRepository } = require('../repositories/dashboard.repository');

const DashboardService = {
  getStats() {
    return DashboardRepository.getStats();
  },

  getRecentProjects() {
    return DashboardRepository.getRecentProjects();
  },

  getRecentMessages() {
    return DashboardRepository.getRecentMessages();
  },
};

module.exports = { DashboardService };
