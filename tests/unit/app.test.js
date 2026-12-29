const request = require('supertest');
const app = require('../../src/app');

describe('Express app HTTP contract', () => {
  it('GET /api/v1/health mengembalikan status 200', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
  });

  it('GET /api/docs.json mengembalikan spesifikasi OpenAPI 3.0', async () => {
    const res = await request(app).get('/api/docs.json');
    expect(res.status).toBe(200);
    expect(res.body.openapi).toBe('3.0.3');
    expect(res.body.paths).toHaveProperty('/projects');
    expect(res.body.paths).toHaveProperty('/gallery');
  });

  it('GET /api/v1/admin/projects tanpa cookie auth ditolak dengan 401', async () => {
    const res = await request(app).get('/api/v1/admin/projects');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/v1/admin/gallery tanpa cookie auth ditolak dengan 401', async () => {
    const res = await request(app).post('/api/v1/admin/gallery');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/v1/contact dengan body kosong mengembalikan 422 dan daftar errors', async () => {
    const res = await request(app).post('/api/v1/contact').send({});
    expect(res.status).toBe(422);
    expect(res.body.success).toBe(false);
    expect(Array.isArray(res.body.errors)).toBe(true);
  });

  it('POST /api/v1/contact dengan honeypot terisi mengembalikan 201 tanpa menyentuh DB', async () => {
    const res = await request(app).post('/api/v1/contact').send({
      name: 'Bot User',
      email: 'bot@example.com',
      subject: 'Spam offer',
      body: 'Buy cheap followers right now from our automated service.',
      website: 'https://spam.example.com',
    });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
  });

  it('POST /api/v1/auth/login dengan email tidak valid mengembalikan 422', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({
      email: 'bukan-email',
      password: '123',
    });
    expect(res.status).toBe(422);
    expect(res.body.success).toBe(false);
  });
});
