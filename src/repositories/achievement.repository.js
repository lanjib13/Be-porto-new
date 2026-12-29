const { prisma } = require('../config/prisma');

const AchievementRepository = {
  findAll() {
    return prisma.achievement.findMany({
      orderBy: [{ sortOrder: 'asc' }, { achievementDate: 'desc' }],
    });
  },

  findById(id) {
    return prisma.achievement.findUnique({ where: { id } });
  },

  create(data) {
    return prisma.achievement.create({ data });
  },

  update(id, data) {
    return prisma.achievement.update({ where: { id }, data });
  },

  updateImage(id, imageUrl, imagePath) {
    return prisma.achievement.update({
      where: { id },
      data: { imageUrl, imagePath },
    });
  },

  delete(id) {
    return prisma.achievement.delete({ where: { id } });
  },

  reorder(items) {
    return prisma.$transaction(
      items.map((item) =>
        prisma.achievement.update({
          where: { id: item.id },
          data: { sortOrder: item.sortOrder },
        })
      )
    );
  },
};

module.exports = { AchievementRepository };
