/* =========================================================
   config.js — alamat database Supabase
   Kunci "publishable" ini MEMANG boleh terlihat di browser.
   Yang menjaga data adalah aturan RLS di database:
   - dapoer_menu    : publik hanya boleh MEMBACA menu yang aktif
   - dapoer_pesanan : publik hanya boleh MENAMBAH pesanan (tidak bisa membaca/mengubah/menghapus)
   JANGAN pernah menaruh kunci "service_role" / "secret" di file ini.
   ========================================================= */
const SUPABASE_URL = 'https://xbnrblcgztovkagjypji.supabase.co';
const SUPABASE_KEY = 'sb_publishable_Ey-YC5kp9Q5ns_xc6FOLgg_3qXRGC5D';
