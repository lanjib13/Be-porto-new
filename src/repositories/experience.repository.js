const { prisma } = require('../config/prisma');

const ExperienceRepository = {
  findAll() {
    return prisma.experience.findMany({
      orderBy: [{ isCurrent: 'desc' }, { startDate: 'desc' }],
    });
  },

  findById(id) {
    return prisma.experience.findUnique({ where: { id } });
  },

  create(data) {
    return prisma.experience.create({ data });
  },

  update(id, data) {
    return prisma.experience.update({ where: { id }, data });
  },

  delete(id) {
    return prisma.experience.delete({ where: { id } });
  },
};

module.exports = { ExperienceRepository };
