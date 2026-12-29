const { Prisma } = require('@prisma/client');
const { MulterError } = require('multer');
const { ZodError } = require('zod');
const { env } = require('../config/env');
const { AppError } = require('../utils/api-response');

function errorMiddleware(err, _req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors ? { errors: err.errors } : {}),
    });
  }

  if (err instanceof ZodError) {
    return res.status(422).json({
      success: false,
      message: 'Validasi gagal',
      errors: err.issues.map((issue) => ({
        field: issue.path.join('.') || 'body',
        message: issue.message,
      })),
    });
  }

  if (err instanceof MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Ukuran file melebihi batas maksimal yang diizinkan'
        : `Upload gagal: ${err.message}`;
    return res.status(422).json({
      success: false,
      message,
      errors: [{ field: 'file', message }],
    });
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      const target = Array.isArray(err.meta?.target) ? err.meta.target.join(', ') : 'field';
      return res.status(409).json({
        success: false,
        message: `Data sudah ada atau duplikat pada ${target}`,
      });
    }
    if (err.code === 'P2025') {
      return res.status(404).json({
        success: false,
        message: 'Data tidak ditemukan',
      });
    }
    if (err.code === 'P2003') {
      return res.status(400).json({
        success: false,
        message: 'Referensi data relasi tidak valid',
      });
    }
    if (err.code === 'P2028') {
      return res.status(503).json({
        success: false,
        message: 'Koneksi database sedang sibuk, silakan coba lagi.',
      });
    }
  }

  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Format JSON pada request body tidak valid',
    });
  }

  if (env.NODE_ENV !== 'test') {
    console.error('[UnhandledError]', err);
  }

  return res.status(500).json({
    success: false,
    message: 'Terjadi kesalahan internal pada server',
  });
}

module.exports = { errorMiddleware };
