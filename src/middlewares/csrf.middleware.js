const { env } = require('../config/env');
const { AppError } = require('../utils/api-response');

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

function isAllowedOrigin(req) {
  const originHeader = req.get('origin');
  const refererHeader = req.get('referer');

  if (!originHeader && !refererHeader) {
    return true;
  }

  const allowedOrigin = new URL(env.FRONTEND_URL).origin;
  if (originHeader) {
    try {
      return new URL(originHeader).origin === allowedOrigin;
    } catch {
      return false;
    }
  }

  if (refererHeader) {
    try {
      return new URL(refererHeader).origin === allowedOrigin;
    } catch {
      return false;
    }
  }

  return false;
}

function verifyCsrf(req, _res, next) {
  if (SAFE_METHODS.has(req.method.toUpperCase())) {
    next();
    return;
  }

  if (!isAllowedOrigin(req)) {
    next(new AppError(403, 'Origin request tidak diizinkan'));
    return;
  }

  const csrfCookie = req.cookies ? req.cookies[env.CSRF_COOKIE_NAME] : undefined;
  const csrfHeader = req.get('x-csrf-token');

  if (!csrfCookie || !csrfHeader || csrfCookie !== csrfHeader) {
    next(new AppError(403, 'CSRF token tidak valid atau tidak ditemukan'));
    return;
  }

  next();
}

module.exports = { verifyCsrf };
