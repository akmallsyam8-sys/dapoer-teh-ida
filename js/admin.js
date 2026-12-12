/* =========================================================
   admin.js — panel admin Dapoer Tradisional Teh Ida
   Isi file ini:
   1. Sambungan Supabase & alat bantu
   2. Berpindah tampilan (masuk / dashboard / dll)
   3. Login, buat akun admin, lupa kata sandi, keluar
   4. Cek apakah akun ini admin
   5. Pesanan: muat, ringkasan, filter, ubah status, hapus
   6. Menu & harga: muat, simpan, tambah
   Keamanan sebenarnya ada di database (RLS). Halaman ini hanya
   tampilan: akun bukan admin tetap tidak bisa membaca data apa pun.
   ========================================================= */

/* ---------- 1. SAMBUNGAN & ALAT BANTU ---------- */
// Berbeda dengan web utama, sesi login admin disimpan di browser
// supaya tidak perlu login ulang setiap membuka halaman.
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const ALAMAT_ADMIN = window.location.origin + window.location.pathname;
const STATUS = ['baru', 'diproses', 'selesai', 'batal'];

const $ = (id) => document.getElementById(id);

// Teks dari database selalu lewat textContent (aman dari XSS)
function buat(tag, kelas, teks) {
  const el = document.createElement(tag);
  if (kelas) el.className = kelas;
  if (teks !== undefined && teks !== null) el.textContent = teks;
  return el;
}

function tulisPesan(el, teks, ok) {
  el.textContent = teks;
  el.classList.toggle('ok', Boolean(ok));
}

// Terjemahkan pesan error Supabase ke bahasa yang mudah dimengerti
function artiError(error) {
  const m = (error && error.message) || '';
  if (/Invalid login credentials/i.test(m)) return 'Email atau kata sandi salah.';
  if (/Email not confirmed/i.test(m)) return 'Email belum dikonfirmasi. Buka email dari Supabase dan klik tautan konfirmasi.';
  if (/Database error saving new user|hanya untuk admin/i.test(m)) return 'Email ini tidak terdaftar sebagai admin.';
  if (/already registered/i.test(m)) return 'Email ini sudah punya akun. Silakan masuk.';
  if (/Password should be at least/i.test(m)) return 'Kata sandi minimal 8 karakter.';
  if (/rate limit|too many/i.test(m)) return 'Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi.';
  return 'Terjadi kesalahan: ' + m;
}

const formatWaktu = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
const formatTanggal = new Intl.DateTimeFormat('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });


/* ---------- 2. BERPINDAH TAMPILAN ---------- */
const PANEL = ['panelMemuat', 'panelMasuk', 'panelSandiBaru', 'panelBukanAdmin', 'panelDashboard'];

function tampilkan(nama) {
  PANEL.forEach((p) => { $(p).hidden = p !== nama; });
}

function tampilkanAkun(email) {
  $('infoAkun').hidden = !email;
  $('emailAkun').textContent = email || '';
}

// Tab Pesanan / Menu
document.querySelectorAll('.admin-tab__tombol').forEach((tombol) => {
  tombol.addEventListener('click', () => {
    document.querySelectorAll('.admin-tab__tombol').forEach((t) => {
      const aktif = t === tombol;
      t.classList.toggle('aktif', aktif);
      t.setAttribute('aria-selected', aktif);
      $(t.dataset.tab).hidden = !aktif;
    });
  });
});


/* ---------- 3. LOGIN, BUAT AKUN, LUPA SANDI, KELUAR ---------- */
$('formMasuk').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = $('emailMasuk').value.trim().toLowerCase();
  const password = $('sandiMasuk').value;
  if (!email || !password) return tulisPesan($('pesanMasuk'), 'Isi email dan kata sandi dulu.');

  tulisPesan($('pesanMasuk'), 'Memeriksa...', true);
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) return tulisPesan($('pesanMasuk'), artiError(error));
  tulisPesan($('pesanMasuk'), '');
  // Lanjutannya diurus onAuthStateChange (bagian 4)
});

$('formDaftar').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = $('emailDaftar').value.trim().toLowerCase();
  const sandi = $('sandiDaftar').value;
  if (!email) return tulisPesan($('pesanDaftar'), 'Isi email admin dulu.');
  if (sandi.length < 8) return tulisPesan($('pesanDaftar'), 'Kata sandi minimal 8 karakter.');
  if (sandi !== $('sandiDaftar2').value) return tulisPesan($('pesanDaftar'), 'Kedua kata sandi tidak sama.');

  tulisPesan($('pesanDaftar'), 'Membuat akun...', true);
  const { data, error } = await sb.auth.signUp({
    email,
    password: sandi,
    options: { emailRedirectTo: ALAMAT_ADMIN },
  });
  if (error) return tulisPesan($('pesanDaftar'), artiError(error));

  if (data.session) {
    tulisPesan($('pesanDaftar'), 'Akun dibuat.', true);
  } else {
    tulisPesan($('pesanDaftar'), 'Akun dibuat. Buka email ' + email + ', klik tautan konfirmasi dari Supabase, lalu kembali ke sini untuk masuk.', true);
    $('formDaftar').reset();
  }
});

$('tombolLupa').addEventListener('click', async () => {
  const email = $('emailMasuk').value.trim().toLowerCase();
  if (!email) return tulisPesan($('pesanMasuk'), 'Tulis email admin di kolom Email dulu, lalu tekan "Lupa kata sandi?" lagi.');
  const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: ALAMAT_ADMIN });
  if (error) return tulisPesan($('pesanMasuk'), artiError(error));
  tulisPesan($('pesanMasuk'), 'Jika email ini terdaftar, tautan atur ulang kata sandi sudah dikirim.', true);
});

$('formSandiBaru').addEventListener('submit', async (e) => {
  e.preventDefault();
  const sandi = $('sandiBaru').value;
  if (sandi.length < 8) return tulisPesan($('pesanSandiBaru'), 'Kata sandi minimal 8 karakter.');
  const { error } = await sb.auth.updateUser({ password: sandi });
  if (error) return tulisPesan($('pesanSandiBaru'), artiError(error));
  tulisPesan($('pesanSandiBaru'), 'Kata sandi tersimpan.', true);
  setTimeout(() => cekAdmin(), 800);
});

async function keluar() {
  await sb.auth.signOut();
}
$('tombolKeluar').addEventListener('click', keluar);
$('tombolKeluar2').addEventListener('click', keluar);


/* ---------- 4. CEK ADMIN ---------- */
let timerMuat = null;
let sedangMemulihkanSandi = false;

async function cekAdmin() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) {
    clearInterval(timerMuat);
    tampilkanAkun(null);
    return tampilkan('panelMasuk');
  }

  tampilkanAkun(session.user.email);

  // Fungsi di database: true hanya jika email ada di daftar admin & sudah dikonfirmasi
  const { data: admin, error } = await sb.rpc('dapoer_is_admin');
  if (error || !admin) return tampilkan('panelBukanAdmin');

  tampilkan('panelDashboard');
  muatPesanan();
  muatMenu();
  clearInterval(timerMuat);
  timerMuat = setInterval(muatPesanan, 30000); // segarkan pesanan tiap 30 detik
}

sb.auth.onAuthStateChange((event) => {
  // Dibuka dari tautan "lupa kata sandi" di email
  if (event === 'PASSWORD_RECOVERY') {
    sedangMemulihkanSandi = true;
    return tampilkan('panelSandiBaru');
  }
  if (sedangMemulihkanSandi && event !== 'SIGNED_OUT') return;
  if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'INITIAL_SESSION') {
    // setTimeout: jangan memanggil Supabase langsung di dalam callback ini
    setTimeout(cekAdmin, 0);
  }
});


/* ---------- 5. PESANAN ---------- */
let semuaPesanan = [];
let filterAktif = 'semua';

async function muatPesanan() {
  const { data, error } = await sb
    .from('dapoer_pesanan')
    .select('id, dibuat, nama, menu, jumlah, tanggal_ambil, catatan, status')
    .order('dibuat', { ascending: false })
    .limit(300);

  if (error) {
    $('waktuMuat').textContent = 'Gagal memuat pesanan: ' + error.message;
    return;
  }
  semuaPesanan = data;
  $('waktuMuat').textContent = 'Diperbarui ' + formatWaktu.format(new Date());
  gambarPesanan();
}

function gambarPesanan() {
  // Ringkasan jumlah per status
  $('jumlahSemua').textContent = semuaPesanan.length;
  STATUS.forEach((s) => {
    $('jumlah' + s[0].toUpperCase() + s.slice(1)).textContent = semuaPesanan.filter((p) => p.status === s).length;
  });

  const tampil = filterAktif === 'semua' ? semuaPesanan : semuaPesanan.filter((p) => p.status === filterAktif);
  const wadah = $('daftarPesanan');

  if (tampil.length === 0) {
    wadah.replaceChildren(buat('p', 'daftar-kosong', 'Belum ada pesanan di sini.'));
    return;
  }
  wadah.replaceChildren(...tampil.map(kartuPesanan));
}

function kartuPesanan(p) {
  const kartu = buat('article', 'pesanan');
  kartu.dataset.status = p.status;

  const atas = buat('div', 'pesanan__atas');
  atas.append(buat('h3', 'pesanan__nama', p.nama), buat('span', 'pesanan__waktu', formatWaktu.format(new Date(p.dibuat))));
  kartu.append(atas, buat('p', 'pesanan__menu', p.menu + ' · ' + p.jumlah));

  if (p.tanggal_ambil) {
    kartu.append(buat('p', 'pesanan__detail', 'Ambil: ' + formatTanggal.format(new Date(p.tanggal_ambil + 'T00:00:00'))));
  }
  if (p.catatan) kartu.append(buat('p', 'pesanan__detail', 'Catatan: ' + p.catatan));

  const bawah = buat('div', 'pesanan__bawah');

  // Pilihan status
  const pilih = buat('select', 'pesanan__status');
  pilih.setAttribute('aria-label', 'Status pesanan ' + p.nama);
  STATUS.forEach((s) => {
    const o = buat('option', null, s[0].toUpperCase() + s.slice(1));
    o.value = s;
    o.selected = s === p.status;
    pilih.append(o);
  });
  pilih.addEventListener('change', async () => {
    pilih.disabled = true;
    const { error } = await sb.from('dapoer_pesanan').update({ status: pilih.value }).eq('id', p.id);
    pilih.disabled = false;
    if (error) { alertKecil(kartu, 'Gagal menyimpan: ' + error.message); pilih.value = p.status; return; }
    p.status = pilih.value;
    gambarPesanan();
  });

  // Hapus dua langkah: klik pertama minta yakin, klik kedua menghapus
  const hapus = buat('button', 'tombol-hapus', 'Hapus');
  hapus.type = 'button';
  hapus.addEventListener('click', async () => {
    if (!hapus.classList.contains('yakin')) {
      hapus.classList.add('yakin');
      hapus.textContent = 'Yakin hapus?';
      setTimeout(() => { hapus.classList.remove('yakin'); hapus.textContent = 'Hapus'; }, 4000);
      return;
    }
    const { error } = await sb.from('dapoer_pesanan').delete().eq('id', p.id);
    if (error) return alertKecil(kartu, 'Gagal menghapus: ' + error.message);
    semuaPesanan = semuaPesanan.filter((x) => x.id !== p.id);
    gambarPesanan();
  });

  bawah.append(pilih, hapus);
  kartu.append(bawah);
  return kartu;
}

function alertKecil(kartu, teks) {
  const p = buat('p', 'admin-pesan', teks);
  kartu.append(p);
  setTimeout(() => p.remove(), 5000);
}

$('ringkasan').addEventListener('click', (e) => {
  const tombol = e.target.closest('.ringkasan__item');
  if (!tombol) return;
  filterAktif = tombol.dataset.filter;
  document.querySelectorAll('.ringkasan__item').forEach((t) => t.classList.toggle('aktif', t === tombol));
  gambarPesanan();
});

$('tombolMuatUlang').addEventListener('click', muatPesanan);


/* ---------- 6. MENU & HARGA ---------- */
async function muatMenu() {
  const { data, error } = await sb
    .from('dapoer_menu')
    .select('id, nama, kategori, harga, satuan, aktif, urutan')
    .order('urutan');
  if (error) {
    $('daftarMenu').replaceChildren(buat('p', 'admin-pesan', 'Gagal memuat menu: ' + error.message));
    return;
  }
  $('daftarMenu').replaceChildren(...data.map(barisMenu));
}

function barisMenu(m) {
  const baris = buat('div', 'menu-baris');

  const nama = buat('div', 'menu-baris__nama', m.nama);
  nama.append(buat('small', null, m.kategori));

  const harga = buat('input');
  harga.type = 'number';
  harga.min = '0';
  harga.step = '500';
  harga.placeholder = 'Harga (Rp)';
  harga.value = m.harga ?? '';
  harga.setAttribute('aria-label', 'Harga ' + m.nama);

  const satuan = buat('input');
  satuan.maxLength = 30;
  satuan.placeholder = 'Satuan';
  satuan.value = m.satuan ?? '';
  satuan.setAttribute('aria-label', 'Satuan ' + m.nama);

  const labelAktif = buat('label', 'aktif-cek');
  const aktif = buat('input');
  aktif.type = 'checkbox';
  aktif.checked = m.aktif;
  labelAktif.append(aktif, 'Tampil');

  const simpan = buat('button', 'btn btn--utama', 'Simpan');
  simpan.type = 'button';
  const info = buat('span', 'menu-baris__info');

  simpan.addEventListener('click', async () => {
    const nilaiHarga = harga.value === '' ? null : Math.max(0, Math.round(Number(harga.value)));
    simpan.disabled = true;
    const { error } = await sb.from('dapoer_menu')
      .update({ harga: nilaiHarga, satuan: satuan.value.trim() || null, aktif: aktif.checked })
      .eq('id', m.id);
    simpan.disabled = false;
    info.textContent = error ? 'Gagal' : 'Tersimpan';
    if (error) console.warn(error);
    setTimeout(() => { info.textContent = ''; }, 3000);
  });

  baris.append(nama, harga, satuan, labelAktif, simpan, info);
  return baris;
}

$('formTambahMenu').addEventListener('submit', async (e) => {
  e.preventDefault();
  const nama = $('menuNama').value.trim();
  if (!nama) return tulisPesan($('pesanTambahMenu'), 'Nama menu wajib diisi.');
  const harga = $('menuHarga').value;
  const { error } = await sb.from('dapoer_menu').insert({
    nama,
    kategori: $('menuKategori').value,
    harga: harga === '' ? null : Math.max(0, Math.round(Number(harga))),
    satuan: $('menuSatuan').value.trim() || null,
    deskripsi: $('menuDeskripsi').value.trim() || null,
    foto: $('menuFoto').value.trim() || null,
    urutan: 100,
  });
  if (error) return tulisPesan($('pesanTambahMenu'), 'Gagal: ' + error.message);
  tulisPesan($('pesanTambahMenu'), 'Menu ditambahkan.', true);
  $('formTambahMenu').reset();
  muatMenu();
});
