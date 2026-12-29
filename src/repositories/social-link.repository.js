const { prisma } = require('../config/prisma');

const SocialLinkRepository = {
  findAll() {
    return prisma.socialLink.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
  },

  findById(id) {
    return prisma.socialLink.findUnique({ where: { id } });
  },

  create(data) {
    return prisma.socialLink.create({ data });
  },

  update(id, data) {
    return prisma.socialLink.update({ where: { id }, data });
  },

  delete(id) {
    return prisma.socialLink.delete({ where: { id } });
  },

  reorder(items) {
    return prisma.$transaction(
      items.map((item) =>
        prisma.socialLink.update({
          where: { id: item.id },
          data: { sortOrder: item.sortOrder },
        })
      )
    );
  },
};

module.exports = { SocialLinkRepository };
