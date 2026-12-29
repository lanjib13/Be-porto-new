const { prisma } = require('../config/prisma');

const TechnologyRepository = {
  findAll() {
    return prisma.technology.findMany({
      orderBy: { name: 'asc' },
    });
  },

  findById(id) {
    return prisma.technology.findUnique({ where: { id } });
  },

  create(data) {
    return prisma.technology.create({ data });
  },

  update(id, data) {
    return prisma.technology.update({ where: { id }, data });
  },

  delete(id) {
    return prisma.technology.delete({ where: { id } });
  },
};

module.exports = { TechnologyRepository };
