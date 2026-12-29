const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { AuthRepository } = require('../repositories/auth.repository');
const { AppError } = require('../utils/api-response');
const {
  generateCsrfToken,
  getRefreshExpiryDate,
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} = require('../utils/jwt');

const GENERIC_LOGIN_ERROR = 'Email atau password salah';

const AuthService = {
  async login(email, password) {
    const admin = await AuthRepository.findAdminByEmail(email.toLowerCase());
    if (!admin || !admin.isActive) {
      throw new AppError(401, GENERIC_LOGIN_ERROR);
    }

    const passwordValid = await bcrypt.compare(password, admin.passwordHash);
    if (!passwordValid) {
      throw new AppError(401, GENERIC_LOGIN_ERROR);
    }

    const jti = crypto.randomUUID();
    const accessToken = signAccessToken(admin.id, admin.email);
    const refreshToken = signRefreshToken(admin.id, jti);
    const csrfToken = generateCsrfToken();

    await AuthRepository.createRefreshToken({
      id: jti,
      adminId: admin.id,
      tokenHash: hashToken(refreshToken),
      expiresAt: getRefreshExpiryDate(),
    });

    return {
      admin: { id: admin.id, email: admin.email, isActive: admin.isActive },
      accessToken,
      refreshToken,
      csrfToken,
    };
  },

  async refresh(rawRefreshToken) {
    if (!rawRefreshToken) {
      throw new AppError(401, 'Refresh token tidak ditemukan');
    }

    try {
      verifyRefreshToken(rawRefreshToken);
    } catch {
      throw new AppError(401, 'Refresh token tidak valid atau telah kedaluwarsa');
    }

    const tokenHash = hashToken(rawRefreshToken);
    const stored = await AuthRepository.findRefreshTokenByHash(tokenHash);

    if (!stored) {
      throw new AppError(401, 'Sesi refresh token tidak dikenali');
    }

    if (stored.revokedAt !== null) {
      await AuthRepository.revokeAllTokensForAdmin(stored.adminId);
      throw new AppError(401, 'Refresh token telah digunakan ulang. Silakan login kembali.');
    }

    if (stored.expiresAt <= new Date() || !stored.admin.isActive) {
      await AuthRepository.revokeRefreshTokenById(stored.id);
      throw new AppError(401, 'Sesi telah kedaluwarsa atau akun nonaktif');
    }

    const newJti = crypto.randomUUID();
    const newAccessToken = signAccessToken(stored.admin.id, stored.admin.email);
    const newRefreshToken = signRefreshToken(stored.admin.id, newJti);
    const csrfToken = generateCsrfToken();

    await AuthRepository.rotateRefreshToken(stored.id, {
      id: newJti,
      adminId: stored.admin.id,
      tokenHash: hashToken(newRefreshToken),
      expiresAt: getRefreshExpiryDate(),
    });

    return {
      admin: {
        id: stored.admin.id,
        email: stored.admin.email,
        isActive: stored.admin.isActive,
      },
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
      csrfToken,
    };
  },

  async logout(rawRefreshToken) {
    if (!rawRefreshToken) return;
    const tokenHash = hashToken(rawRefreshToken);
    const stored = await AuthRepository.findRefreshTokenByHash(tokenHash);
    if (stored && !stored.revokedAt) {
      await AuthRepository.revokeRefreshTokenById(stored.id);
    }
  },

  async me(adminId) {
    const admin = await AuthRepository.findAdminById(adminId);
    if (!admin || !admin.isActive) {
      throw new AppError(401, 'Akun tidak ditemukan atau nonaktif');
    }
    return admin;
  },
};

module.exports = { AuthService };
