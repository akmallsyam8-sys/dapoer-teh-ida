-- Skema database Dapoer Tradisional Teh Ida (Supabase / PostgreSQL)
-- Sudah dijalankan di proyek Supabase. File ini untuk dokumentasi & belajar.

-- MENU: publik hanya boleh membaca menu yang aktif
create table public.dapoer_menu (
  id         bigint generated always as identity primary key,
  nama       text not null check (char_length(nama) between 1 and 80),
  kategori   text not null check (kategori in ('kue', 'wajit', 'minuman')),
  deskripsi  text check (deskripsi is null or char_length(deskripsi) <= 300),
  harga      integer check (harga is null or harga >= 0),   -- kosong = "tanya harga"
  satuan     text check (satuan is null or char_length(satuan) <= 30),
  foto       text,                                          -- contoh: img/kue-cincin.jpg
  urutan     integer not null default 0,
  aktif      boolean not null default true,                 -- false = disembunyikan
  dibuat     timestamptz not null default now()
);
alter table public.dapoer_menu enable row level security;
create policy "Publik melihat menu aktif" on public.dapoer_menu
  for select to anon, authenticated using (aktif = true);
grant select on public.dapoer_menu to anon, authenticated;

-- PESANAN: publik hanya boleh MENAMBAH (tidak bisa membaca/mengubah/menghapus)
create table public.dapoer_pesanan (
  id             bigint generated always as identity primary key,
  dibuat         timestamptz not null default now(),
  nama           text not null check (char_length(btrim(nama)) between 1 and 80),
  menu           text not null check (char_length(menu) between 1 and 80),
  jumlah         text not null check (char_length(btrim(jumlah)) between 1 and 60),
  tanggal_ambil  date,
  catatan        text check (catatan is null or char_length(catatan) <= 500),
  status         text not null default 'baru' check (status in ('baru', 'diproses', 'selesai', 'batal'))
);
create index dapoer_pesanan_dibuat_idx on public.dapoer_pesanan (dibuat desc);
alter table public.dapoer_pesanan enable row level security;
create policy "Publik mengirim pesanan baru" on public.dapoer_pesanan
  for insert to anon, authenticated
  with check (status = 'baru' and (tanggal_ambil is null or tanggal_ambil >= current_date - 1));
grant insert on public.dapoer_pesanan to anon, authenticated;
