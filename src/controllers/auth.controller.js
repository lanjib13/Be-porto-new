const { env } = require('../config/env');
const { AuthService } = require('../services/auth.service');
const { sendSuccess } = require('../utils/api-response');
const {
  clearAuthCookies,
  generateCsrfToken,
  setAuthCookies,
  setCsrfCookie,
} = require('../utils/jwt');

const AuthController = {
  async login(req, res) {
    const { email, password } = req.body;
    const result = await AuthService.login(email, password);

    setAuthCookies(res, result.accessToken, result.refreshToken, result.csrfToken);

    return sendSuccess(res, { admin: result.admin }, 'Login berhasil');
  },

  async refresh(req, res) {
    const rawRefresh = req.cookies ? req.cookies[env.REFRESH_COOKIE_NAME] : undefined;
    const result = await AuthService.refresh(rawRefresh);

    setAuthCookies(res, result.accessToken, result.refreshToken, result.csrfToken);

    return sendSuccess(res, { admin: result.admin }, 'Token berhasil diperbarui');
  },

  async logout(req, res) {
    const rawRefresh = req.cookies ? req.cookies[env.REFRESH_COOKIE_NAME] : undefined;
    await AuthService.logout(rawRefresh);
    clearAuthCookies(res);

    return sendSuccess(res, null, 'Logout berhasil');
  },

  async me(req, res) {
    const admin = await AuthService.me(req.admin.id);
    return sendSuccess(res, admin, 'Data admin ditemukan');
  },

  async csrfToken(_req, res) {
    const token = generateCsrfToken();
    setCsrfCookie(res, token);
    return sendSuccess(res, { csrfToken: token }, 'CSRF token dibuat');
  },
};

module.exports = { AuthController };
