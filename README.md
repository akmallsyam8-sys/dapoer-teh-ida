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

## Melihat pesanan

Supabase → Table Editor → `dapoer_pesanan` (urutkan kolom `dibuat`). Ubah `status` jadi
`diproses` / `selesai` / `batal`. Pengunjung web tidak bisa membaca tabel ini.

## Keamanan

- `js/config.js` hanya berisi kunci **publishable** (memang boleh publik). Jangan pernah menaruh
  kunci `service_role` / secret di repo ini.
- Aturan RLS di `database/schema.sql`: publik hanya bisa membaca menu dan menambah pesanan.
