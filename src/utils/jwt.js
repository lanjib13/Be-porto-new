const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { env } = require('../config/env');

function signAccessToken(adminId, email) {
  return jwt.sign(
    { sub: adminId, email, type: 'access' },
    env.JWT_ACCESS_SECRET,
    { expiresIn: env.JWT_ACCESS_EXPIRES_IN }
  );
}

function verifyAccessToken(token) {
  const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);
  if (!decoded || decoded.type !== 'access') {
    throw new Error('Invalid token type');
  }
  return decoded;
}

function signRefreshToken(adminId, jti) {
  return jwt.sign(
    { sub: adminId, jti, type: 'refresh' },
    env.JWT_REFRESH_SECRET,
    { expiresIn: env.JWT_REFRESH_EXPIRES_IN }
  );
}

function verifyRefreshToken(token) {
  const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET);
  if (!decoded || decoded.type !== 'refresh') {
    throw new Error('Invalid token type');
  }
  return decoded;
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function generateCsrfToken() {
  return crypto.randomBytes(32).toString('hex');
}

function parseDurationMs(duration, fallbackMs) {
  const match = /^(\d+)([smhd])$/.exec(String(duration || '').trim());
  if (!match) return fallbackMs;
  const amount = Number(match[1]);
  const unit = match[2];
  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };
  return amount * (multipliers[unit] ?? 1000);
}

function getRefreshExpiryDate() {
  const ms = parseDurationMs(env.JWT_REFRESH_EXPIRES_IN, 7 * 24 * 60 * 60 * 1000);
  return new Date(Date.now() + ms);
}

function baseCookieOptions() {
  const isProd = env.NODE_ENV === 'production';
  const options = {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
  };
  if (env.COOKIE_DOMAIN) {
    options.domain = env.COOKIE_DOMAIN;
  }
  return options;
}

function setCsrfCookie(res, csrfToken) {
  const isProd = env.NODE_ENV === 'production';
  const options = {
    httpOnly: false,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
  if (env.COOKIE_DOMAIN) {
    options.domain = env.COOKIE_DOMAIN;
  }
  res.cookie(env.CSRF_COOKIE_NAME, csrfToken, options);
}

function setAuthCookies(res, accessToken, refreshToken, csrfToken) {
  const base = baseCookieOptions();
  const accessMs = parseDurationMs(env.JWT_ACCESS_EXPIRES_IN, 15 * 60 * 1000);
  const refreshMs = parseDurationMs(env.JWT_REFRESH_EXPIRES_IN, 7 * 24 * 60 * 60 * 1000);

  res.cookie(env.ACCESS_COOKIE_NAME, accessToken, {
    ...base,
    path: '/',
    maxAge: accessMs,
  });

  res.cookie(env.REFRESH_COOKIE_NAME, refreshToken, {
    ...base,
    path: '/api/v1/auth',
    maxAge: refreshMs,
  });

  setCsrfCookie(res, csrfToken);
}

function clearAuthCookies(res) {
  const base = baseCookieOptions();
  res.clearCookie(env.ACCESS_COOKIE_NAME, { ...base, path: '/' });
  res.clearCookie(env.REFRESH_COOKIE_NAME, { ...base, path: '/api/v1/auth' });
  res.clearCookie(env.CSRF_COOKIE_NAME, { ...base, httpOnly: false, path: '/' });
}

module.exports = {
  signAccessToken,
  verifyAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashToken,
  generateCsrfToken,
  getRefreshExpiryDate,
  setAuthCookies,
  setCsrfCookie,
  clearAuthCookies,
};
