const { env } = require('../config/env');

async function triggerRevalidate(tags) {
  if (!env.REVALIDATE_SECRET || env.NODE_ENV === 'test' || !tags || tags.length === 0) {
    return;
  }

  const url = `${env.FRONTEND_URL.replace(/\/+$/, '')}/api/revalidate`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-revalidate-secret': env.REVALIDATE_SECRET,
      },
      body: JSON.stringify({ tags }),
      signal: AbortSignal.timeout(3000),
    });

    if (!response.ok) {
      console.warn(`[Revalidate] Frontend merespons status ${response.status} untuk tags:`, tags);
    }
  } catch (err) {
    console.warn('[Revalidate] Gagal memicu on-demand revalidation:', err.message);
  }
}

module.exports = { triggerRevalidate };
