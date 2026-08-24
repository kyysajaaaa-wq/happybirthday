/* =================================================================
   POST /api/upload
   Menerima 1 file foto (form-data, field "photo") dan menyimpannya
   sebagai BLOB langsung ke database D1 yang di-bind sebagai
   env.PHOTOBOOTH_DB. Foto dikompres jadi JPEG di sisi browser supaya
   aman di bawah batas 2MB per baris yang berlaku di D1.
================================================================= */
export async function onRequestPost({ request, env }) {
  try {
    if (!env.PHOTOBOOTH_DB) {
      return json({ ok: false, error: 'Database D1 belum terhubung ke project ini' }, 500);
    }

    const formData = await request.formData();
    const file = formData.get('photo');

    if (!file || typeof file === 'string') {
      return json({ ok: false, error: 'File foto tidak ditemukan' }, 400);
    }

    // D1 max row size is 2MB — reject oversized uploads with a clear error
    // instead of letting the INSERT fail silently.
    const MAX_BYTES = 1_900_000;
    if (file.size > MAX_BYTES) {
      return json({ ok: false, error: 'Ukuran foto terlalu besar untuk disimpan' }, 413);
    }

    const buffer = await file.arrayBuffer();
    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();
    const contentType = file.type || 'image/jpeg';

    await env.PHOTOBOOTH_DB
      .prepare('INSERT INTO photos (id, created_at, content_type, image) VALUES (?, ?, ?, ?)')
      .bind(id, createdAt, contentType, buffer)
      .run();

    return json({ ok: true, id });
  } catch (err) {
    return json({ ok: false, error: 'Upload gagal, coba lagi' }, 500);
  }
}

export async function onRequestOptions() {
  return new Response(null, { status: 204 });
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}
