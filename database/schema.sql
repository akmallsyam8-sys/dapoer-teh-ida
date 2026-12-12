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

-- ================= ADMIN (khusus admin) =================
create table public.dapoer_admin (
  email   text primary key check (email = lower(btrim(email)) and email like '%@%'),
  dibuat  timestamptz not null default now()
);
alter table public.dapoer_admin enable row level security;   -- tanpa policy: tidak bisa dibaca lewat API
revoke all on public.dapoer_admin from anon, authenticated;

-- true hanya jika email akun yang login ada di daftar admin DAN sudah dikonfirmasi
create or replace function public.dapoer_is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from auth.users u join public.dapoer_admin a on a.email = lower(u.email)
                 where u.id = auth.uid() and u.email_confirmed_at is not null);
$$;

-- hanya email admin yang boleh membuat akun
create or replace function public.dapoer_tolak_bukan_admin() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.dapoer_admin a where a.email = lower(new.email)) then
    raise exception 'Pendaftaran hanya untuk admin Dapoer Teh Ida';
  end if;
  return new;
end; $$;
create trigger dapoer_hanya_admin_boleh_daftar before insert on auth.users
  for each row execute function public.dapoer_tolak_bukan_admin();

create policy "Admin melihat pesanan"   on public.dapoer_pesanan for select to authenticated using (public.dapoer_is_admin());
create policy "Admin mengubah pesanan"  on public.dapoer_pesanan for update to authenticated using (public.dapoer_is_admin()) with check (public.dapoer_is_admin());
create policy "Admin menghapus pesanan" on public.dapoer_pesanan for delete to authenticated using (public.dapoer_is_admin());
create policy "Admin melihat semua menu" on public.dapoer_menu for select to authenticated using (public.dapoer_is_admin());
create policy "Admin menambah menu"      on public.dapoer_menu for insert to authenticated with check (public.dapoer_is_admin());
create policy "Admin mengubah menu"      on public.dapoer_menu for update to authenticated using (public.dapoer_is_admin()) with check (public.dapoer_is_admin());
grant select, update, delete on public.dapoer_pesanan to authenticated;
grant insert, update on public.dapoer_menu to authenticated;
-- (isi daftar admin dilakukan langsung di database, tidak ditulis di repo publik)
