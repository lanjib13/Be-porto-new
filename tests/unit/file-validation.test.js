const { detectFileType, validateUploadedFile } = require('../../src/utils/file-validation');

function makeFile(buffer, mimetype = 'image/png', size) {
  return {
    fieldname: 'file',
    originalname: 'sample.png',
    encoding: '7bit',
    mimetype,
    buffer,
    size: size ?? buffer.length,
  };
}

describe('file-validation (magic bytes & limits)', () => {
  it('menerima file PNG asli melalui magic bytes', () => {
    const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
    const detected = validateUploadedFile(makeFile(pngHeader), 'image');
    expect(detected).toEqual({ mime: 'image/png', ext: 'png' });
  });

  it('menerima file JPEG dan PDF asli melalui magic bytes', () => {
    const jpegHeader = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
    expect(detectFileType(jpegHeader)).toEqual({ mime: 'image/jpeg', ext: 'jpg' });

    const pdfHeader = Buffer.from('%PDF-1.7\n...');
    expect(validateUploadedFile(makeFile(pdfHeader, 'application/pdf'), 'pdf')).toEqual({
      mime: 'application/pdf',
      ext: 'pdf',
    });
  });

  it('menolak file palsu (teks biasa dengan ekstensi/mimetype .png) dengan error 422', () => {
    const fakePng = Buffer.from('this is not actually an image');
    expect(() => validateUploadedFile(makeFile(fakePng, 'image/png'), 'image')).toThrowError(
      /tidak didukung/i
    );
  });

  it('menolak file gambar yang melebihi batas 5 MB', () => {
    const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const oversized = makeFile(pngHeader, 'image/png', 6 * 1024 * 1024);
    expect(() => validateUploadedFile(oversized, 'image')).toThrowError(/5 MB/i);
  });
});
