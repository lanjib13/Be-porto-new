require('dotenv/config');
const { PrismaClient } = require('@prisma/client');
const { createClient } = require('@supabase/supabase-js');

const BUCKETS = [
  {
    name: 'profile',
    public: true,
    fileSizeLimit: 5 * 1024 * 1024,
    allowedMimeTypes: [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/avif',
      'image/x-icon',
      'image/vnd.microsoft.icon',
    ],
    purpose: 'Foto profil & favicon situs',
  },
  {
    name: 'documents',
    public: process.env.SUPABASE_CV_PRIVATE !== 'true',
    fileSizeLimit: 10 * 1024 * 1024,
    allowedMimeTypes: ['application/pdf'],
    purpose: 'Dokumen CV PDF',
  },
  {
    name: 'projects',
    public: true,
    fileSizeLimit: 5 * 1024 * 1024,
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    purpose: 'Thumbnail & galeri foto proyek',
  },
  {
    name: 'achievements',
    public: true,
    fileSizeLimit: 10 * 1024 * 1024,
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'application/pdf'],
    purpose: 'Sertifikat & foto prestasi',
  },
  {
    name: 'gallery',
    public: true,
    fileSizeLimit: 5 * 1024 * 1024,
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    purpose: 'Dokumentasi galeri (V2)',
  },
  {
    name: 'blog',
    public: true,
    fileSizeLimit: 5 * 1024 * 1024,
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    purpose: 'Thumbnail artikel blog (V2)',
  },
];

const TABLES = [
  'admins',
  'refresh_tokens',
  'profiles',
  'social_links',
  'skills',
  'projects',
  'project_images',
  'technologies',
  'project_technologies',
  'experiences',
  'educations',
  'achievements',
  'messages',
  'site_settings',
  'gallery_items',
  'blog_posts',
  'categories',
  'blog_categories',
];

async function setupStorage() {
  const supabaseUrl = process.env.SUPABASE_URL ? process.env.SUPABASE_URL.trim() : '';
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    ? process.env.SUPABASE_SERVICE_ROLE_KEY.trim()
    : '';

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error('SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib diisi di backend/.env');
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: existingBuckets, error: listError } = await supabase.storage.listBuckets();
  if (listError) {
    throw new Error(`Gagal membaca daftar bucket Supabase: ${listError.message}`);
  }

  const existingNames = new Set((existingBuckets ?? []).map((b) => b.name));

  for (const bucket of BUCKETS) {
    const options = {
      public: bucket.public,
      fileSizeLimit: bucket.fileSizeLimit,
      allowedMimeTypes: bucket.allowedMimeTypes,
    };

    if (existingNames.has(bucket.name)) {
      const { error } = await supabase.storage.updateBucket(bucket.name, options);
      if (error) {
        throw new Error(`Gagal memperbarui bucket "${bucket.name}": ${error.message}`);
      }
      console.log(`[Storage] Updated bucket: ${bucket.name} (public=${bucket.public}) -> ${bucket.purpose}`);
    } else {
      const { error } = await supabase.storage.createBucket(bucket.name, options);
      if (error) {
        throw new Error(`Gagal membuat bucket "${bucket.name}": ${error.message}`);
      }
      console.log(`[Storage] Created bucket: ${bucket.name} (public=${bucket.public}) -> ${bucket.purpose}`);
    }
  }

  const { data: verifiedBuckets, error: verifyError } = await supabase.storage.listBuckets();
  if (verifyError) {
    throw new Error(`Gagal memverifikasi bucket Supabase: ${verifyError.message}`);
  }

  const verifiedMap = new Map((verifiedBuckets ?? []).map((b) => [b.name, b]));
  for (const bucket of BUCKETS) {
    if (!verifiedMap.has(bucket.name)) {
      throw new Error(`Verifikasi gagal: bucket "${bucket.name}" tidak ditemukan setelah setup`);
    }
  }
  console.log(`[Storage] Terverifikasi ${BUCKETS.length} bucket siap digunakan.`);
}

async function setupRls() {
  const dbUrl =
    (process.env.DIRECT_URL && process.env.DIRECT_URL.trim()) ||
    (process.env.DATABASE_URL && process.env.DATABASE_URL.trim()) ||
    '';

  const prisma = new PrismaClient(
    dbUrl ? { datasources: { db: { url: dbUrl } } } : undefined
  );

  try {
    for (const table of TABLES) {
      await prisma.$executeRawUnsafe(`ALTER TABLE public."${table}" ENABLE ROW LEVEL SECURITY;`);
    }

    const rlsStatus = await prisma.$queryRawUnsafe(
      `SELECT relname, relrowsecurity
       FROM pg_class c
       JOIN pg_namespace n ON n.oid = c.relnamespace
       WHERE n.nspname = 'public'
         AND c.relkind = 'r'
         AND relname = ANY($1::text[])
       ORDER BY relname ASC;`,
      [...TABLES]
    );

    const disabled = rlsStatus.filter((row) => !row.relrowsecurity);
    if (rlsStatus.length !== TABLES.length || disabled.length > 0) {
      throw new Error(
        `Verifikasi RLS gagal. Terdaftar=${rlsStatus.length}/${TABLES.length}, Nonaktif=${disabled
          .map((d) => d.relname)
          .join(', ')}`
      );
    }

    console.log(`[RLS] Terverifikasi RLS aktif (true) pada ${rlsStatus.length} tabel public.`);
  } finally {
    await prisma.$disconnect();
  }
}

async function main() {
  await setupStorage();
  await setupRls();
  console.log('Setup Supabase Storage & RLS selesai.');
}

main().catch((err) => {
  console.error('Setup Supabase gagal:', err instanceof Error ? err.message : err);
  process.exit(1);
});
