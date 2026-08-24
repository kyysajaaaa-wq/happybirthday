# Panduan Deploy ke Cloudflare Pages (galeri foto photobooth via D1)

Versi ini pakai **Cloudflare D1** (database SQL bawaan Cloudflare) untuk
menyimpan foto, bukan R2 — jadi **tidak perlu kartu debit/kredit sama sekali**
di paket gratisnya.

## 1. Buat database D1
1. Buka dashboard Cloudflare → menu **Storage & Databases** → **D1 SQL Database**.
2. Klik **Create Database**, beri nama misalnya `photobooth-db`.
3. Setelah database dibuat, buka tab **Console** di halaman database tersebut,
   lalu jalankan query berikut untuk membuat tabel penyimpanan foto:

```sql
CREATE TABLE photos (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  content_type TEXT NOT NULL,
  image BLOB NOT NULL
);
```

4. Klik **Run** / **Execute**. Tidak perlu langkah lain di database ini.

## 2. Deploy project ke Pages
1. Buka menu **Workers & Pages** → **Create** → **Pages**.
2. Upload seluruh folder ini (harus termasuk folder `functions/` di dalamnya) —
   bisa lewat drag-and-drop langsung atau hubungkan ke repo Git.
3. Tunggu sampai status **Deployment successful**.

## 3. Hubungkan database D1 ke project Pages
1. Buka project Pages yang baru dibuat → tab **Settings** → **Functions**.
2. Scroll ke **D1 database bindings** → **Add binding**.
3. Isi:
   - **Variable name**: `PHOTOBOOTH_DB`
   - **D1 database**: pilih `photobooth-db`
4. Simpan.

## 4. Set kode rahasia untuk galeri admin
1. Masih di tab **Settings** → **Environment variables**.
2. Tambahkan variable baru:
   - **Name**: `ADMIN_KEY`
   - **Value**: buat kode rahasia sendiri, contoh `birthday070909admin` (jangan
     dibagikan ke siapa pun)
3. Simpan, lalu **redeploy** project (biar binding & env variable aktif).

## 5. Selesai — cara pakai
- Website utama tetap di `namamu.pages.dev` (atau domain custom).
- Galeri foto khusus kamu ada di `namamu.pages.dev/admin.html` — masukkan
  `ADMIN_KEY` yang sudah kamu buat di langkah 4 untuk membuka galerinya.
- Setiap kali pengunjung ambil foto di photobooth, foto otomatis dikompres
  jadi JPEG di browser lalu tersimpan ke D1, dan langsung muncul di halaman
  admin.

## Kenapa pakai D1, bukan R2?
- **D1 tidak wajib kartu pembayaran** di paket gratis, sedangkan R2 mewajibkan
  metode pembayaran di-daftarkan (meski tetap Rp0 kalau masih di batas gratis).
- Trade-off: D1 punya batas **maksimal 2MB per baris data**, jadi setiap foto
  dikompres ke JPEG (~kualitas 90%) sebelum dikirim — dalam praktiknya ukuran
  foto photobooth jauh di bawah batas ini, jadi aman.
- Paket gratis D1 punya jatah **500MB storage total** — cukup untuk ratusan
  foto kenangan personal seperti ini. Kalau suatu saat mau upgrade ke R2
  (setelah kamu punya metode pembayaran), tinggal ganti isi 3 file di folder
  `functions/api/` — struktur endpoint (`/api/upload`, `/api/list`,
  `/api/photo`) tetap sama, jadi `admin.html` dan `script.js` tidak perlu
  diubah.

## Catatan keamanan
- `admin.html` tidak dilink dari mana pun di halaman utama, tapi tetap bisa
  diakses siapa saja yang tahu URL-nya + kode rahasia. Jaga baik-baik
  `ADMIN_KEY`-mu.
- Untuk website hadiah personal seperti ini, setup di atas sudah cukup aman.
  Kalau suatu saat mau proteksi lebih ketat, Cloudflare Access bisa ditambahkan
  di depan `/admin.html`.
