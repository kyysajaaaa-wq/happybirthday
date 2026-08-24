/* =================================================================
   GET /api/list?key=ADMIN_KEY
   Mengembalikan daftar semua foto (hanya metadata) dari database D1.
   Dilindungi kode rahasia (env.ADMIN_KEY, diset di Cloudflare Pages).
================================================================= */
export async function onRequestGet({ request, env }) {
  try {
    const url = new URL(request.url);
    const key = url.searchParams.get('key');

    if (!env.ADMIN_KEY || !key || key !== env.ADMIN_KEY) {
      return json({ ok: false, error: 'Kode rahasia salah' }, 401);
    }
    if (!env.PHOTOBOOTH_DB) {
      return json({ ok: false, error: 'Database D1 belum terhubung ke project ini' }, 500);
    }

    const { results } = await env.PHOTOBOOTH_DB
      .prepare('SELECT id, created_at, length(image) AS size FROM photos ORDER BY created_at DESC')
      .all();

    return json({ ok: true, photos: results || [] });
  } catch (err) {
    return json({ ok: false, error: 'Gagal memuat daftar foto' }, 500);
  }
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}
