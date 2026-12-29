# Portfolio Backend API & CMS

REST API berbasis **Node.js + Express.js (CommonJS)** dengan **Prisma ORM**, **Supabase PostgreSQL**, dan **Supabase Storage** untuk mengelola konten website portofolio personal beserta panel Admin CMS.

## Tech Stack

- **Runtime & Framework:** Node.js, Express.js (CommonJS)
- **Database & ORM:** PostgreSQL (Supabase) + Prisma ORM v6
- **File Storage:** Supabase Storage (`profile`, `documents`, `projects`, `achievements`, `gallery`, `blog`)
- **Validasi:** Zod
- **Keamanan & Auth:** JWT (HTTP-only cookies), `bcryptjs`, CSRF double-submit token, Helmet, CORS, Express Rate Limit
- **Dokumentasi API:** Swagger UI (`/api/docs`)
- **Testing:** Vitest & Supertest

## Struktur Folder

```text
backend/
├── prisma/
│   ├── migrations/          # Riwayat migrasi database Prisma
│   ├── schema.prisma        # Skema model database PostgreSQL
│   ├── setup-supabase.js    # Setup bucket Storage & konfigurasi Supabase
│   └── supabase-rls.sql     # Kebijakan Row Level Security (RLS)
├── src/
│   ├── config/              # Konfigurasi env, CORS, Prisma, Supabase, Swagger
│   ├── constants/           # Konstanta bucket & batas ukuran file
│   ├── controllers/         # Handler HTTP request/response
│   ├── middlewares/         # Auth, CSRF, error handler, rate limit, upload, validasi
│   ├── repositories/        # Query layer ke database Prisma
│   ├── routes/              # Definisi route publik & admin (/api/v1/*)
│   ├── services/            # Logika bisnis & integrasi Supabase Storage
│   ├── utils/               # Helper respons API, validasi file, JWT, slug, revalidate
│   ├── validators/          # Skema validasi Zod
│   ├── app.js               # Inisialisasi Express app
│   └── server.js            # Entry point server
└── tests/
    └── unit/                # Unit & contract tests (Vitest + Supertest)
```

## Endpoint Utama

### Publik (`/api/v1`)
- `GET /health` — Status layanan backend & koneksi database
- `GET /profile` — Data profil pemilik portofolio
- `GET /social-links` — Tautan media sosial
- `GET /skills` — Daftar keahlian & teknologi
- `GET /technologies` — Master teknologi proyek
- `GET /projects` — Daftar proyek `PUBLISHED` (mendukung `githubFrontendUrl`, `githubBackendUrl`, `extraLinks`)
- `GET /projects/featured` — Daftar proyek unggulan
- `GET /projects/:slug` — Detail proyek berdasarkan slug
- `GET /experiences` — Riwayat pengalaman kerja & organisasi
- `GET /educations` — Riwayat pendidikan
- `GET /achievements` — Daftar prestasi & sertifikat
- `GET /gallery` — Daftar dokumentasi galeri
- `GET /hero-slides` — Slide Hero aktif
- `GET /settings` — Pengaturan situs publik (`site_name`, SEO, aksen, dll.)
- `POST /contact` — Mengirim pesan kontak (dilindungi validasi & rate limit)

### Admin CMS (`/api/v1/auth` & `/api/v1/admin`)
- Auth: `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me`, `GET /auth/csrf`
- CRUD & upload media terproteksi (JWT cookie + header CSRF):
  - `/admin/dashboard`
  - `/admin/profile` (upload foto profil & CV PDF)
  - `/admin/hero-slides` (multi-slide Hero: upload, edit, ganti foto, hapus)
  - `/admin/social-links`
  - `/admin/skills`
  - `/admin/technologies`
  - `/admin/projects` (thumbnail, galeri proyek, status, teknologi, GitHub FE/BE, tautan tambahan)
  - `/admin/experiences`
  - `/admin/educations`
  - `/admin/achievements` (upload sertifikat gambar/PDF)
  - `/admin/gallery` (upload, edit, ganti foto, hapus)
  - `/admin/messages` (baca, tandai dibaca/dibalas, hapus)
  - `/admin/settings` (pengaturan situs, favicon, background Hero)

Dokumentasi interaktif tersedia di `http://localhost:5000/api/docs` saat server berjalan.

## Setup & Menjalankan Secara Lokal

### 1. Install Dependencies
```bash
npm install
```

### 2. Konfigurasi Environment Variable
Buat file `.env` di root folder `backend/` dengan variabel berikut:

```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
COOKIE_DOMAIN=

# Supabase PostgreSQL (Pooler untuk aplikasi, Direct untuk migrasi Prisma)
DATABASE_URL=postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres?pgbouncer=true
DIRECT_URL=postgresql://postgres:[password]@db.[project-ref].supabase.co:5432/postgres

# Supabase Storage
SUPABASE_URL=https://[project-ref].supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SUPABASE_CV_PRIVATE=false

# JWT & Cookies
JWT_ACCESS_SECRET=change-this-access-secret-minimum-32-chars
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_SECRET=change-this-refresh-secret-minimum-32-chars
JWT_REFRESH_EXPIRES_IN=7d
ACCESS_COOKIE_NAME=portfolio_access_token
REFRESH_COOKIE_NAME=portfolio_refresh_token
CSRF_COOKIE_NAME=portfolio_csrf_token

# Next.js On-Demand Revalidation
REVALIDATE_SECRET=change-this-revalidate-secret
```

> **Catatan keamanan:** File `.env`, `.env.*`, dan skrip seeder lokal (`prisma/seed*.js`, `prisma/assets/`) tidak disimpan di repository Git.

### 3. Generate & Migrasi Database
```bash
npm run prisma:generate
npm run prisma:deploy
```

### 4. Jalankan Server Development
```bash
npm run dev
```

Server berjalan di `http://localhost:5000`.

## Script Tersedia

| Script | Keterangan |
| :--- | :--- |
| `npm run dev` | Menjalankan server dengan `node --watch src/server.js` |
| `npm start` | Menjalankan server produksi (`node src/server.js`) |
| `npm run check` | Pengecekan sintaks `src/server.js` |
| `npm run test` | Menjalankan unit & contract tests dengan Vitest |
| `npm run prisma:validate` | Memvalidasi `prisma/schema.prisma` |
| `npm run prisma:generate` | Generate Prisma Client |
| `npm run prisma:deploy` | Menjalankan migrasi database yang sudah tersedia |
| `npm run supabase:setup` | Menyiapkan bucket Supabase Storage |
