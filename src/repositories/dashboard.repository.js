const { ContentStatus, MessageStatus } = require('@prisma/client');
const { prisma } = require('../config/prisma');

const DashboardRepository = {
  async getStats() {
    const [
      totalProjects,
      draftProjects,
      publishedProjects,
      archivedProjects,
      totalSkills,
      totalExperiences,
      totalAchievements,
      unreadMessages,
      totalMessages,
    ] = await Promise.all([
      prisma.project.count(),
      prisma.project.count({ where: { status: ContentStatus.DRAFT } }),
      prisma.project.count({ where: { status: ContentStatus.PUBLISHED } }),
      prisma.project.count({ where: { status: ContentStatus.ARCHIVED } }),
      prisma.skill.count(),
      prisma.experience.count(),
      prisma.achievement.count(),
      prisma.message.count({ where: { status: MessageStatus.UNREAD } }),
      prisma.message.count(),
    ]);

    return {
      totalProjects,
      projectsByStatus: {
        draft: draftProjects,
        published: publishedProjects,
        archived: archivedProjects,
      },
      totalSkills,
      totalExperiences,
      totalAchievements,
      unreadMessages,
      totalMessages,
    };
  },

  getRecentProjects() {
    return prisma.project.findMany({
      orderBy: { updatedAt: 'desc' },
      take: 5,
      select: {
        id: true,
        title: true,
        slug: true,
        status: true,
        isFeatured: true,
        thumbnailUrl: true,
        updatedAt: true,
      },
    });
  },

  getRecentMessages() {
    return prisma.message.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
    });
  },
};

module.exports = { DashboardRepository };
