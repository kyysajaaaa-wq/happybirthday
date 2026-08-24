/* =================================================================
   GET /api/photo?key=ADMIN_KEY&id=<photoId>
   Menyajikan byte gambar dari database D1 untuk ditampilkan/diunduh
   di galeri admin.
================================================================= */
export async function onRequestGet({ request, env }) {
  try {
    const url = new URL(request.url);
    const key = url.searchParams.get('key');
    const id = url.searchParams.get('id');

    if (!env.ADMIN_KEY || !key || key !== env.ADMIN_KEY) {
      return new Response('Unauthorized', { status: 401 });
    }
    if (!id) {
      return new Response('Missing id', { status: 400 });
    }
    if (!env.PHOTOBOOTH_DB) {
      return new Response('Database D1 belum terhubung', { status: 500 });
    }

    const row = await env.PHOTOBOOTH_DB
      .prepare('SELECT image, content_type FROM photos WHERE id = ?')
      .bind(id)
      .first();

    if (!row) {
      return new Response('Not found', { status: 404 });
    }

    return new Response(row.image, {
      headers: {
        'Content-Type': row.content_type || 'image/jpeg',
        'Cache-Control': 'private, max-age=3600'
      }
    });
  } catch (err) {
    return new Response('Gagal memuat foto', { status: 500 });
  }
}
