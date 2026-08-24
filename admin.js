document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('adminKeyForm');
  const keyInput = document.getElementById('adminKeyInput');
  const statusMsg = document.getElementById('adminStatusMsg');
  const gallerySection = document.getElementById('adminGallerySection');
  const grid = document.getElementById('adminGrid');
  const emptyMsg = document.getElementById('adminEmpty');
  const countEl = document.getElementById('adminPhotoCount');
  const refreshBtn = document.getElementById('adminRefreshBtn');

  const STORAGE_KEY = 'pb_admin_key';
  let currentKey = '';

  // Reuse a previously entered key on this device, if any (session only)
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) {
      keyInput.value = saved;
      loadGallery(saved);
    }
  } catch (e) { /* storage unavailable, ignore */ }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const key = keyInput.value.trim();
    if (!key) return;
    loadGallery(key);
  });

  refreshBtn.addEventListener('click', () => {
    if (currentKey) loadGallery(currentKey);
  });

  async function loadGallery(key) {
    setStatus('Memuat galeri…', false);
    try {
      const res = await fetch(`/api/list?key=${encodeURIComponent(key)}`);
      const data = await res.json().catch(() => null);

      if (!res.ok || !data || !data.ok) {
        setStatus(data && data.error ? data.error : 'Kode rahasia salah atau terjadi kesalahan.', true);
        gallerySection.classList.add('pb-hidden');
        return;
      }

      currentKey = key;
      try { sessionStorage.setItem(STORAGE_KEY, key); } catch (e) { /* ignore */ }

      setStatus('', false);
      renderGallery(data.photos, key);
    } catch (err) {
      setStatus('Gagal terhubung ke server. Coba lagi.', true);
    }
  }

  function renderGallery(photos, key) {
    gallerySection.classList.remove('pb-hidden');
    grid.innerHTML = '';
    countEl.textContent = `(${photos.length})`;

    if (!photos.length) {
      emptyMsg.classList.remove('pb-hidden');
      return;
    }
    emptyMsg.classList.add('pb-hidden');

    photos.forEach(photo => {
      const url = `/api/photo?key=${encodeURIComponent(key)}&id=${encodeURIComponent(photo.id)}`;
      const card = document.createElement('div');
      card.className = 'admin-photo-card';

      const img = document.createElement('img');
      img.className = 'admin-photo';
      img.src = url;
      img.loading = 'lazy';
      img.alt = 'Foto photobooth';

      const meta = document.createElement('p');
      meta.className = 'admin-meta';
      meta.textContent = formatDate(photo.created_at);

      const download = document.createElement('a');
      download.className = 'admin-download';
      download.href = url;
      download.download = `photobooth-${photo.id}.jpg`;
      download.textContent = 'Unduh 💾';

      card.appendChild(img);
      card.appendChild(meta);
      card.appendChild(download);
      grid.appendChild(card);
    });
  }

  function formatDate(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
    } catch (e) {
      return iso || '';
    }
  }

  function setStatus(text, isError) {
    statusMsg.textContent = text;
    statusMsg.classList.toggle('is-error', !!isError);
  }
});
