# DAPOER Tradisional Teh Ida

Website jualan & pesanan kue tradisional khas Cimande: Dodol / Balapulang, Kue Cincin, Geplak,
Wajit Aneka Rasa Buah (Original, Sirsak, Tomat, Nanas, Durian, dll), dan Jamu Kunyit Asem.

**Alamat:** Patokan Saung Penca Silat Cimande · **WhatsApp:** 0895-3092-6670

## Cara kerja

| Bagian | Teknologi | Tugas |
|---|---|---|
| Tampilan | HTML + CSS (`index.html`, `css/style.css`) | Struktur halaman, warna, animasi, versi HP |
| Interaksi | JavaScript (`js/main.js`) | Slider, pilihan rasa wajit, pop-up QR WhatsApp, form |
| Database | Supabase (`js/config.js`, `js/vendor/supabase.js`) | Menu dibaca dari `dapoer_menu`, pesanan disimpan ke `dapoer_pesanan` |
| Hosting | Vercel | Setiap push ke `main` otomatis tayang |

## Mengubah menu & harga

Buka Supabase → Table Editor → `dapoer_menu`. Isi kolom `harga` (angka, mis. `15000`) dan `satuan`
(mis. `bungkus`). Ubah `aktif` jadi `false` untuk menyembunyikan menu. Web langsung ikut berubah.

## Panel admin (khusus admin)

Buka `/admin.html` (tidak ditautkan dari web publik, tidak diindeks Google).

- **Pesanan:** ringkasan per status, filter, ubah status (baru → diproses → selesai / batal), hapus.
  Otomatis diperbarui tiap 30 detik.
- **Menu & harga:** isi harga + satuan, sembunyikan/tampilkan menu, tambah menu baru.
- **Siapa yang boleh:** hanya email di tabel `dapoer_admin` yang sudah dikonfirmasi.
  Pendaftaran akun dari email lain ditolak oleh database.
- **Pertama kali:** buka `/admin.html` → "Pertama kali? Buat kata sandi admin" → konfirmasi lewat email
  → kembali dan masuk.
- **Tambah admin baru:** jalankan di Supabase SQL Editor:
  `insert into public.dapoer_admin (email) values ('email@contoh.com');`

## Keamanan

- `js/config.js` hanya berisi kunci **publishable** (memang boleh publik). Jangan pernah menaruh
  kunci `service_role` / secret di repo ini.
- Aturan RLS di `database/schema.sql`: publik hanya bisa membaca menu dan menambah pesanan;
  hanya admin yang bisa membaca, mengubah, dan menghapus pesanan serta mengubah menu.
