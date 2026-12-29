const { prisma } = require('../config/prisma');

const MessageRepository = {
  create(data) {
    return prisma.message.create({ data });
  },

  async findPaginated(params) {
    const where = {};
    if (params.status) {
      where.status = params.status;
    }

    const skip = (params.page - 1) * params.limit;
    const [items, total] = await Promise.all([
      prisma.message.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: params.limit,
      }),
      prisma.message.count({ where }),
    ]);

    return { items, total };
  },

  findById(id) {
    return prisma.message.findUnique({ where: { id } });
  },

  updateStatus(id, status) {
    return prisma.message.update({
      where: { id },
      data: { status },
    });
  },

  delete(id) {
    return prisma.message.delete({ where: { id } });
  },
};

module.exports = { MessageRepository };
