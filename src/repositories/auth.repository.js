const { prisma } = require('../config/prisma');

const AuthRepository = {
  findAdminByEmail(email) {
    return prisma.admin.findUnique({ where: { email } });
  },

  findAdminById(id) {
    return prisma.admin.findUnique({
      where: { id },
      select: { id: true, email: true, isActive: true, createdAt: true },
    });
  },

  createRefreshToken(data) {
    return prisma.refreshToken.create({ data });
  },

  findRefreshTokenByHash(tokenHash) {
    return prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { admin: true },
    });
  },

  revokeRefreshTokenById(id) {
    return prisma.refreshToken.update({
      where: { id },
      data: { revokedAt: new Date() },
    });
  },

  revokeAllTokensForAdmin(adminId) {
    return prisma.refreshToken.updateMany({
      where: { adminId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  },

  async rotateRefreshToken(oldTokenId, newToken) {
    const [, created] = await prisma.$transaction([
      prisma.refreshToken.update({
        where: { id: oldTokenId },
        data: { revokedAt: new Date() },
      }),
      prisma.refreshToken.create({ data: newToken }),
    ]);
    return created;
  },
};

module.exports = { AuthRepository };
