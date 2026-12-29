const { prisma } = require('../config/prisma');

const EducationRepository = {
  findAll() {
    return prisma.education.findMany({
      orderBy: [{ isCurrent: 'desc' }, { startDate: 'desc' }],
    });
  },

  findById(id) {
    return prisma.education.findUnique({ where: { id } });
  },

  create(data) {
    return prisma.education.create({ data });
  },

  update(id, data) {
    return prisma.education.update({ where: { id }, data });
  },

  delete(id) {
    return prisma.education.delete({ where: { id } });
  },
};

module.exports = { EducationRepository };
