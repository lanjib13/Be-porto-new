const { Prisma } = require('@prisma/client');
const { errorMiddleware } = require('../../src/middlewares/error.middleware');
const { AppError } = require('../../src/utils/api-response');

function mockResponse() {
  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  };
  return res;
}

describe('errorMiddleware', () => {
  const req = {};
  const next = vi.fn();

  it('memetakan Prisma P2002 ke HTTP 409', () => {
    const res = mockResponse();
    const err = new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
      code: 'P2002',
      clientVersion: '6.6.0',
      meta: { target: ['slug'] },
    });

    errorMiddleware(err, req, res, next);
    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ success: false, message: expect.stringContaining('slug') })
    );
  });

  it('memetakan Prisma P2025 ke HTTP 404', () => {
    const res = mockResponse();
    const err = new Prisma.PrismaClientKnownRequestError('Record not found', {
      code: 'P2025',
      clientVersion: '6.6.0',
    });

    errorMiddleware(err, req, res, next);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  it('memetakan Prisma P2003 ke HTTP 400', () => {
    const res = mockResponse();
    const err = new Prisma.PrismaClientKnownRequestError('Foreign key failed', {
      code: 'P2003',
      clientVersion: '6.6.0',
    });

    errorMiddleware(err, req, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('memetakan Prisma P2028 ke HTTP 503', () => {
    const res = mockResponse();
    const err = new Prisma.PrismaClientKnownRequestError('Transaction already closed', {
      code: 'P2028',
      clientVersion: '6.19.3',
    });

    errorMiddleware(err, req, res, next);
    expect(res.status).toHaveBeenCalledWith(503);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        message: 'Koneksi database sedang sibuk, silakan coba lagi.',
      })
    );
  });

  it('memetakan AppError dengan status dan field errors', () => {
    const res = mockResponse();
    const err = new AppError(422, 'Validasi gagal', [{ field: 'title', message: 'Wajib diisi' }]);

    errorMiddleware(err, req, res, next);
    expect(res.status).toHaveBeenCalledWith(422);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: 'Validasi gagal',
      errors: [{ field: 'title', message: 'Wajib diisi' }],
    });
  });
});
