const { prisma } = require('../config/prisma');

const SkillRepository = {
  findAll() {
    return prisma.skill.findMany({
      orderBy: [{ category: 'asc' }, { sortOrder: 'asc' }, { name: 'asc' }],
    });
  },

  findById(id) {
    return prisma.skill.findUnique({ where: { id } });
  },

  create(data) {
    return prisma.skill.create({ data });
  },

  update(id, data) {
    return prisma.skill.update({ where: { id }, data });
  },

  delete(id) {
    return prisma.skill.delete({ where: { id } });
  },

  reorder(items) {
    return prisma.$transaction(
      items.map((item) =>
        prisma.skill.update({
          where: { id: item.id },
          data: { sortOrder: item.sortOrder },
        })
      )
    );
  },
};

module.exports = { SkillRepository };
