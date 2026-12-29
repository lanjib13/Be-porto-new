const { env } = require('./env');

const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Personal Portfolio & CMS API',
    version: '1.1.0',
    description:
      'REST API untuk Personal Portfolio Website + Admin CMS (Express.js JavaScript, Prisma ORM, Supabase PostgreSQL & Storage).',
  },
  servers: [
    {
      url: `http://localhost:${env.PORT}/api/v1`,
      description: 'Local Development Server',
    },
  ],
  components: {
    securitySchemes: {
      cookieAuth: {
        type: 'apiKey',
        in: 'cookie',
        name: env.ACCESS_COOKIE_NAME,
      },
      csrfHeader: {
        type: 'apiKey',
        in: 'header',
        name: 'X-CSRF-Token',
      },
    },
    schemas: {
      SuccessResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          message: { type: 'string', example: 'Berhasil' },
          data: { nullable: true },
        },
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string', example: 'Validasi gagal' },
          errors: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                field: { type: 'string' },
                message: { type: 'string' },
              },
            },
          },
        },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'Cek kesehatan server',
        responses: { '200': { description: 'Server aktif' } },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login admin & set HTTP-only cookies',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Login berhasil' },
          '401': { description: 'Email atau password salah' },
        },
      },
    },
    '/auth/refresh': {
      post: {
        tags: ['Auth'],
        summary: 'Rotasi refresh token & perbarui access token',
        responses: { '200': { description: 'Token diperbarui' }, '401': { description: 'Token tidak valid' } },
      },
    },
    '/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Logout & cabut refresh token',
        security: [{ cookieAuth: [], csrfHeader: [] }],
        responses: { '200': { description: 'Logout berhasil' } },
      },
    },
    '/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Profil admin terautentikasi',
        security: [{ cookieAuth: [] }],
        responses: { '200': { description: 'OK' }, '401': { description: 'Unauthorized' } },
      },
    },
    '/profile': {
      get: { tags: ['Profile'], summary: 'Ambil profil publik', responses: { '200': { description: 'OK' } } },
    },
    '/admin/profile': {
      put: {
        tags: ['Profile (Admin)'],
        summary: 'Perbarui profil',
        security: [{ cookieAuth: [], csrfHeader: [] }],
        responses: { '200': { description: 'OK' } },
      },
    },
    '/admin/profile/photo': {
      post: {
        tags: ['Profile (Admin)'],
        summary: 'Upload foto profil ke Supabase Storage (bucket: profile)',
        security: [{ cookieAuth: [], csrfHeader: [] }],
        responses: { '200': { description: 'OK' } },
      },
    },
    '/admin/profile/cv': {
      post: {
        tags: ['Profile (Admin)'],
        summary: 'Upload CV PDF ke Supabase Storage (bucket: documents)',
        security: [{ cookieAuth: [], csrfHeader: [] }],
        responses: { '200': { description: 'OK' } },
      },
    },
    '/projects': {
      get: {
        tags: ['Projects'],
        summary: 'Daftar proyek PUBLISHED (pagination, search, technology slug)',
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 9 } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'technology', in: 'query', schema: { type: 'string' } },
          { name: 'category', in: 'query', schema: { type: 'string' } },
        ],
        responses: { '200': { description: 'OK' } },
      },
    },
    '/projects/featured': {
      get: { tags: ['Projects'], summary: 'Daftar proyek unggulan PUBLISHED', responses: { '200': { description: 'OK' } } },
    },
    '/projects/{slug}': {
      get: {
        tags: ['Projects'],
        summary: 'Detail proyek PUBLISHED berdasarkan slug',
        parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'OK' }, '404': { description: 'Tidak ditemukan' } },
      },
    },
    '/admin/projects': {
      get: { tags: ['Projects (Admin)'], summary: 'Daftar semua proyek', security: [{ cookieAuth: [] }], responses: { '200': { description: 'OK' } } },
      post: { tags: ['Projects (Admin)'], summary: 'Buat proyek baru', security: [{ cookieAuth: [], csrfHeader: [] }], responses: { '201': { description: 'Created' } } },
    },
    '/admin/projects/{id}': {
      get: { tags: ['Projects (Admin)'], summary: 'Detail proyek by ID', security: [{ cookieAuth: [] }], responses: { '200': { description: 'OK' } } },
      put: { tags: ['Projects (Admin)'], summary: 'Update proyek', security: [{ cookieAuth: [], csrfHeader: [] }], responses: { '200': { description: 'OK' } } },
      delete: { tags: ['Projects (Admin)'], summary: 'Hapus proyek + file di Supabase Storage', security: [{ cookieAuth: [], csrfHeader: [] }], responses: { '200': { description: 'OK' } } },
    },
    '/admin/projects/{id}/thumbnail': {
      post: { tags: ['Projects (Admin)'], summary: 'Upload thumbnail proyek (bucket: projects)', security: [{ cookieAuth: [], csrfHeader: [] }], responses: { '200': { description: 'OK' } } },
    },
    '/admin/projects/{id}/images': {
      post: { tags: ['Projects (Admin)'], summary: 'Upload galeri proyek (bucket: projects)', security: [{ cookieAuth: [], csrfHeader: [] }], responses: { '201': { description: 'Created' } } },
    },
    '/skills': { get: { tags: ['Skills'], summary: 'Daftar skills publik', responses: { '200': { description: 'OK' } } } },
    '/technologies': { get: { tags: ['Technologies'], summary: 'Daftar teknologi publik', responses: { '200': { description: 'OK' } } } },
    '/social-links': { get: { tags: ['Social Links'], summary: 'Daftar social links publik', responses: { '200': { description: 'OK' } } } },
    '/experiences': { get: { tags: ['Experience'], summary: 'Daftar pengalaman publik', responses: { '200': { description: 'OK' } } } },
    '/educations': { get: { tags: ['Education'], summary: 'Daftar pendidikan publik', responses: { '200': { description: 'OK' } } } },
    '/achievements': { get: { tags: ['Achievements'], summary: 'Daftar prestasi publik', responses: { '200': { description: 'OK' } } } },
    '/gallery': { get: { tags: ['Gallery'], summary: 'Daftar foto galeri publik', responses: { '200': { description: 'OK' } } } },
    '/admin/gallery': {
      post: {
        tags: ['Gallery (Admin)'],
        summary: 'Tambah foto galeri baru (multipart/form-data ke bucket: gallery)',
        security: [{ cookieAuth: [], csrfHeader: [] }],
        responses: { '201': { description: 'Created' } },
      },
    },
    '/admin/gallery/{id}': {
      put: {
        tags: ['Gallery (Admin)'],
        summary: 'Perbarui judul & deskripsi item galeri',
        security: [{ cookieAuth: [], csrfHeader: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'OK' } },
      },
      delete: {
        tags: ['Gallery (Admin)'],
        summary: 'Hapus item galeri + file di Supabase Storage (bucket: gallery)',
        security: [{ cookieAuth: [], csrfHeader: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'OK' } },
      },
    },
    '/admin/gallery/{id}/image': {
      post: {
        tags: ['Gallery (Admin)'],
        summary: 'Ganti foto item galeri (bucket: gallery)',
        security: [{ cookieAuth: [], csrfHeader: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: { '200': { description: 'OK' } },
      },
    },
    '/contact': {
      post: {
        tags: ['Contact'],
        summary: 'Kirim pesan pengunjung (rate-limited + honeypot)',
        responses: { '201': { description: 'Pesan diterima' }, '422': { description: 'Validasi gagal' }, '429': { description: 'Rate limit' } },
      },
    },
    '/admin/messages': {
      get: { tags: ['Messages (Admin)'], summary: 'Daftar pesan masuk', security: [{ cookieAuth: [] }], responses: { '200': { description: 'OK' } } },
    },
    '/settings': { get: { tags: ['Settings'], summary: 'Ambil pengaturan publik', responses: { '200': { description: 'OK' } } } },
    '/admin/settings': {
      put: { tags: ['Settings (Admin)'], summary: 'Perbarui pengaturan situs', security: [{ cookieAuth: [], csrfHeader: [] }], responses: { '200': { description: 'OK' } } },
    },
    '/admin/dashboard/stats': {
      get: { tags: ['Dashboard (Admin)'], summary: 'Statistik ringkasan CMS', security: [{ cookieAuth: [] }], responses: { '200': { description: 'OK' } } },
    },
  },
};

module.exports = { swaggerSpec };
