-- ============================================================================
-- Supabase Row Level Security (RLS) & Storage Bucket Setup
-- Jalankan script ini di Supabase SQL Editor setelah migrasi Prisma selesai.
-- ============================================================================

-- 1. Aktifkan RLS pada semua 18 tabel tanpa policy publik (anon/authenticated)
--    Semua akses data dilakukan eksklusif melalui backend Express + Prisma.
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.refresh_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.technologies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_technologies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.educations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_categories ENABLE ROW LEVEL SECURITY;

-- 2. Buat 6 Supabase Storage buckets
--    Catatan: bucket 'documents' dapat diubah public=false jika CV ingin dibatasi via Signed URL.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('profile', 'profile', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/x-icon', 'image/vnd.microsoft.icon']),
  ('documents', 'documents', true, 10485760, ARRAY['application/pdf']),
  ('projects', 'projects', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('achievements', 'achievements', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'application/pdf']),
  ('gallery', 'gallery', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('blog', 'blog', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 3. Policy baca publik (SELECT) khusus bucket publik; INSERT/UPDATE/DELETE hanya via Service Role Key di backend
DROP POLICY IF EXISTS "Public read access for portfolio media" ON storage.objects;
CREATE POLICY "Public read access for portfolio media"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id IN ('profile', 'documents', 'projects', 'achievements', 'gallery', 'blog'));
