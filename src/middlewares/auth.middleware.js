const { env } = require('../config/env');
const { prisma } = require('../config/prisma');
const { AppError } = require('../utils/api-response');
const { verifyAccessToken } = require('../utils/jwt');

async function requireAuth(req, _res, next) {
  try {
    const token = req.cookies ? req.cookies[env.ACCESS_COOKIE_NAME] : undefined;
    if (!token) {
      throw new AppError(401, 'Autentikasi diperlukan');
    }

    const payload = verifyAccessToken(token);

    const admin = await prisma.admin.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, isActive: true },
    });

    if (!admin || !admin.isActive) {
      throw new AppError(401, 'Sesi tidak valid atau akun nonaktif');
    }

    req.admin = {
      id: admin.id,
      email: admin.email,
    };

    next();
  } catch (err) {
    if (err instanceof AppError) {
      next(err);
      return;
    }
    next(new AppError(401, 'Token tidak valid atau telah kedaluwarsa'));
  }
}

module.exports = { requireAuth };
