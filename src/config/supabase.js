const { createClient } = require('@supabase/supabase-js');
const { env } = require('./env');
const { AppError } = require('../utils/api-response');

let supabaseInstance = null;

function getSupabaseAdmin() {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new AppError(
      503,
      'Supabase Storage belum dikonfigurasi (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY kosong).'
    );
  }

  if (!supabaseInstance) {
    supabaseInstance = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }

  return supabaseInstance;
}

const StorageService = {
  async uploadBuffer(bucket, objectPath, buffer, contentType) {
    const supabase = getSupabaseAdmin();

    const { error } = await supabase.storage.from(bucket).upload(objectPath, buffer, {
      contentType,
      upsert: false,
    });

    if (error) {
      throw new AppError(502, `Gagal mengunggah file ke Supabase Storage: ${error.message}`);
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(objectPath);

    return {
      path: objectPath,
      url: data.publicUrl,
    };
  },

  async removeFiles(bucket, paths) {
    const validPaths = (paths || []).filter((p) => typeof p === 'string' && p.length > 0);
    if (validPaths.length === 0) return;

    try {
      const supabase = getSupabaseAdmin();
      const { error } = await supabase.storage.from(bucket).remove(validPaths);
      if (error) {
        console.warn(`[StorageCleanup] Gagal menghapus file di bucket "${bucket}":`, error.message);
      }
    } catch (err) {
      console.warn(`[StorageCleanup] Error saat menghapus file di bucket "${bucket}":`, err);
    }
  },

  async createSignedUrl(bucket, objectPath, expiresInSeconds = 60) {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUrl(objectPath, expiresInSeconds);

    if (error || !data || !data.signedUrl) {
      throw new AppError(
        502,
        `Gagal membuat signed URL: ${error ? error.message : 'Unknown error'}`
      );
    }

    return data.signedUrl;
  },
};

module.exports = { StorageService };
