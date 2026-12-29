const { prisma } = require('../config/prisma');

const ProfileRepository = {
  getFirst() {
    return prisma.profile.findFirst({
      orderBy: { createdAt: 'asc' },
    });
  },

  async upsert(data) {
    const existing = await prisma.profile.findFirst({ orderBy: { createdAt: 'asc' } });
    if (!existing) {
      return prisma.profile.create({ data });
    }
    return prisma.profile.update({
      where: { id: existing.id },
      data,
    });
  },

  updatePhoto(id, photoUrl, photoPath) {
    return prisma.profile.update({
      where: { id },
      data: { photoUrl, photoPath },
    });
  },

  updateCv(id, cvUrl, cvPath) {
    return prisma.profile.update({
      where: { id },
      data: { cvUrl, cvPath },
    });
  },
};

module.exports = { ProfileRepository };
