require('dotenv/config');
const { z } = require('zod');

const isTestEnv = process.env.NODE_ENV === 'test';
const isProdEnv = process.env.NODE_ENV === 'production';

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(5000),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  FRONTEND_URL: z.string().url().default('http://localhost:3000'),
  COOKIE_DOMAIN: z.string().optional().default(''),
  DATABASE_URL: isProdEnv
    ? z.string().min(1, 'DATABASE_URL wajib diisi di production')
    : z.string().default('postgresql://postgres:postgres@localhost:5432/portfolio'),
  DIRECT_URL: z.string().optional().default(''),
  SUPABASE_URL: z.string().optional().default(''),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional().default(''),
  SUPABASE_CV_PRIVATE: z
    .enum(['true', 'false'])
    .optional()
    .default('false')
    .transform((v) => v === 'true'),
  JWT_ACCESS_SECRET: isProdEnv
    ? z.string().min(32, 'JWT_ACCESS_SECRET minimal 32 karakter')
    : z.string().min(8).default(isTestEnv ? 'test-access-secret-key-min-32-chars!!' : 'dev-access-secret-key-change-me-32chars'),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_SECRET: isProdEnv
    ? z.string().min(32, 'JWT_REFRESH_SECRET minimal 32 karakter')
    : z.string().min(8).default(isTestEnv ? 'test-refresh-secret-key-min-32-chars!' : 'dev-refresh-secret-key-change-me-32chars'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  ACCESS_COOKIE_NAME: z.string().min(1).default('portfolio_access_token'),
  REFRESH_COOKIE_NAME: z.string().min(1).default('portfolio_refresh_token'),
  CSRF_COOKIE_NAME: z.string().min(1).default('portfolio_csrf_token'),
  SEED_ADMIN_EMAIL: z.string().optional().default('admin@example.com'),
  SEED_ADMIN_PASSWORD: z.string().optional().default('ChangeMeStrong123!'),
  REVALIDATE_SECRET: z.string().optional().default(''),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Konfigurasi environment tidak valid:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

module.exports = { env: parsed.data };
