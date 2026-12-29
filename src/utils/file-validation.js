const crypto = require('crypto');
const { FILE_LIMITS } = require('../constants/storage');
const { AppError } = require('./api-response');

const ALLOWED_MIMES = {
  image: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
  pdf: ['application/pdf'],
  'image-or-pdf': ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'application/pdf'],
  favicon: ['image/png', 'image/webp', 'image/avif', 'image/x-icon'],
};

/**
 * Deteksi tipe file sebenarnya melalui magic bytes buffer (bukan header MIME client).
 */
function detectFileType(buffer) {
  if (!buffer || buffer.length < 4) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mime: 'image/jpeg', ext: 'jpg' };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { mime: 'image/png', ext: 'png' };
  }

  // WebP: RIFF....WEBP
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { mime: 'image/webp', ext: 'webp' };
  }

  // AVIF: ....ftypavif / ....ftypavis
  if (buffer.length >= 12 && buffer.subarray(4, 8).toString('ascii') === 'ftyp') {
    const brand = buffer.subarray(8, 12).toString('ascii');
    if (brand === 'avif' || brand === 'avis') {
      return { mime: 'image/avif', ext: 'avif' };
    }
  }

  // ICO: 00 00 01 00
  if (buffer[0] === 0x00 && buffer[1] === 0x00 && buffer[2] === 0x01 && buffer[3] === 0x00) {
    return { mime: 'image/x-icon', ext: 'ico' };
  }

  // PDF: %PDF-
  if (buffer.length >= 5 && buffer.subarray(0, 5).toString('ascii') === '%PDF-') {
    return { mime: 'application/pdf', ext: 'pdf' };
  }

  return null;
}

function validateUploadedFile(file, kind) {
  if (!file || !file.buffer || file.buffer.length === 0) {
    throw new AppError(422, 'File wajib diunggah dan tidak boleh kosong');
  }

  const detected = detectFileType(file.buffer);
  if (!detected || !ALLOWED_MIMES[kind].includes(detected.mime)) {
    throw new AppError(422, 'Format file tidak didukung atau isi file tidak valid', [
      { field: 'file', message: `Tipe yang diizinkan: ${ALLOWED_MIMES[kind].join(', ')}` },
    ]);
  }

  const maxBytes =
    detected.mime === 'application/pdf' ? FILE_LIMITS.PDF_MAX_BYTES : FILE_LIMITS.IMAGE_MAX_BYTES;

  if (file.size > maxBytes || file.buffer.length > maxBytes) {
    const maxMb = Math.round(maxBytes / (1024 * 1024));
    throw new AppError(422, `Ukuran file melebihi batas maksimal ${maxMb} MB`, [
      { field: 'file', message: `Ukuran maksimal ${maxMb} MB` },
    ]);
  }

  return detected;
}

function buildStoragePath(folder, ext) {
  const cleanFolder = folder.replace(/^\/+|\/+$/g, '');
  return `${cleanFolder}/${crypto.randomUUID()}.${ext}`;
}

module.exports = {
  detectFileType,
  validateUploadedFile,
  buildStoragePath,
};
