/* =========================================================
   DAPOER Tradisional Teh Ida — main.js
   Isi file ini:
   1.  Pengaturan (nomor & pesan WhatsApp) + sambungan Supabase
   2.  Menu HP (garis tiga)
   3.  Header berbayang saat discroll
   4.  Slider produk di hero
   5.  Pilihan rasa wajit
   6.  Animasi muncul saat discroll
   7.  Tombol "Pesan ini" mengisi form otomatis
   8.  Ambil menu dari database Supabase
   9.  Form pesanan -> simpan ke Supabase -> WhatsApp
   10. Pop-up QR WhatsApp (tombol "Pesan")
   ========================================================= */

/* ---------- 1. PENGATURAN ---------- */
// Nomor WhatsApp Teh Ida, format 62 tanpa 0 di depan (0895-3092-6670).
const NOMOR_WA = '6289530926670';
const JEDA_SLIDE = 4500; // hero berganti tiap 4,5 detik
// Pesan yang otomatis tertulis saat pembeli membuka WhatsApp (tombol & QR sama)
const PESAN_WA = 'Halo, saya mau order, masih ada?';

// Sambungan ke Supabase. SUPABASE_URL & SUPABASE_KEY ada di js/config.js,
// library-nya di js/vendor/supabase.js. Kalau salah satunya gagal dimuat,
// db = null dan web tetap jalan memakai isi HTML bawaan.
const db = (window.supabase && typeof SUPABASE_URL !== 'undefined')
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } })
  : null;


/* ---------- 2. MENU HP ---------- */
const navToggle = document.getElementById('navToggle');
const nav = document.getElementById('nav');

navToggle.addEventListener('click', () => {
  const terbuka = nav.classList.toggle('terbuka');
  navToggle.setAttribute('aria-expanded', terbuka);
  navToggle.setAttribute('aria-label', terbuka ? 'Tutup menu' : 'Buka menu');
});

// Tutup menu setelah salah satu link diklik
nav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    nav.classList.remove('terbuka');
    navToggle.setAttribute('aria-expanded', false);
  });
});


/* ---------- 3. HEADER BERBAYANG ---------- */
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  header.classList.toggle('tergulir', window.scrollY > 10);
});


/* ---------- 4. SLIDER PRODUK DI HERO ---------- */
const hero = document.getElementById('beranda');
const thumbs = document.querySelectorAll('.thumb');
const fotoSlide = document.querySelectorAll('.tampah__foto');
const teksSlide = document.querySelectorAll('.slide-teks__item');
const nomorSlide = document.getElementById('nomorSlide');
const namaSlide = document.getElementById('namaSlide');

let slideAktif = 0;
let timerSlide = null;

function tampilkanSlide(nomor) {
  slideAktif = nomor;

  // Pindahkan class "aktif" ke foto, teks, dan thumbnail yang dipilih
  fotoSlide.forEach((el) => el.classList.toggle('aktif', Number(el.dataset.slide) === nomor));
  teksSlide.forEach((el) => el.classList.toggle('aktif', Number(el.dataset.slide) === nomor));
  thumbs.forEach((el) => {
    const cocok = Number(el.dataset.slide) === nomor;
    el.classList.toggle('aktif', cocok);
    el.setAttribute('aria-pressed', cocok);
  });

  // Ganti warna lingkaran di belakang foto
  hero.style.setProperty('--warna-slide', thumbs[nomor].dataset.warna);

  // Ganti tulisan "01 / 04 Nama produk"
  nomorSlide.textContent = String(nomor + 1).padStart(2, '0');
  namaSlide.textContent = teksSlide[nomor].querySelector('h2').textContent;
}

function mulaiOtomatis() {
  clearInterval(timerSlide);
  timerSlide = setInterval(() => {
    tampilkanSlide((slideAktif + 1) % thumbs.length);
  }, JEDA_SLIDE);
}

thumbs.forEach((thumb) => {
  thumb.addEventListener('click', () => {
    tampilkanSlide(Number(thumb.dataset.slide));
    mulaiOtomatis(); // hitung ulang dari awal setelah diklik
  });
});

mulaiOtomatis();


/* ---------- 5. PILIHAN RASA WAJIT ---------- */
// Pakai "event delegation": satu pendengar di <ul>, jadi tombol rasa yang
// nanti dibuat ulang dari database tetap bisa diklik.
const daftarRasa = document.getElementById('daftarRasa');
const fotoWajit = document.getElementById('fotoWajit');
const labelWajit = document.getElementById('labelWajit');

daftarRasa.addEventListener('click', (event) => {
  const tombol = event.target.closest('button.rasa');
  if (!tombol) return;

  daftarRasa.querySelectorAll('button.rasa').forEach((t) => {
    t.classList.toggle('aktif', t === tombol);
    t.setAttribute('aria-pressed', t === tombol);
  });

  // Foto memudar dulu, lalu diganti, lalu muncul lagi
  fotoWajit.classList.add('ganti');
  setTimeout(() => {
    fotoWajit.src = tombol.dataset.foto;
    fotoWajit.alt = tombol.dataset.alt;
    labelWajit.textContent = tombol.textContent.trim();
    fotoWajit.classList.remove('ganti');
  }, 300);
});


/* ---------- 6. ANIMASI MUNCUL SAAT DISCROLL ---------- */
const elemenMuncul = document.querySelectorAll('.muncul');

if ('IntersectionObserver' in window) {
  const pengamat = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('terlihat');
        pengamat.unobserve(entry.target); // cukup sekali saja
      }
    });
  }, { threshold: 0.15 });

  elemenMuncul.forEach((el) => pengamat.observe(el));
} else {
  // Browser lama: langsung tampilkan semuanya
  elemenMuncul.forEach((el) => el.classList.add('terlihat'));
}


/* ---------- 7. "PESAN INI" MENGISI FORM OTOMATIS ---------- */
const pilihanMenu = document.getElementById('menuPilih');

// Delegation juga, karena kartu menu bisa dibuat ulang dari database
document.addEventListener('click', (event) => {
  const link = event.target.closest('[data-pilih]');
  if (!link) return;
  const opsi = Array.from(pilihanMenu.options).find((o) => o.text === link.dataset.pilih);
  if (opsi) pilihanMenu.value = opsi.value;
});


/* ---------- 8. AMBIL MENU DARI DATABASE SUPABASE ---------- */
const daftarKue = document.getElementById('daftarKue');

// Membuat elemen HTML dengan aman: teks dari database selalu lewat
// textContent, bukan innerHTML, supaya tidak bisa disusupi kode (XSS).
function buat(tag, kelas, teks) {
  const el = document.createElement(tag);
  if (kelas) el.className = kelas;
  if (teks) el.textContent = teks;
  return el;
}

function formatHarga(item) {
  if (item.harga === null || item.harga === undefined) return '';
  const rupiah = 'Rp ' + item.harga.toLocaleString('id-ID');
  return item.satuan ? rupiah + ' / ' + item.satuan : rupiah;
}

function kartuKue(item) {
  const kartu = buat('article', 'kartu muncul terlihat');

  let foto;
  if (item.foto) {
    foto = buat('div', 'kartu__foto');
    const img = buat('img');
    img.src = item.foto;
    img.alt = item.nama;
    img.loading = 'lazy';
    foto.appendChild(img);
  } else {
    foto = buat('div', 'kartu__foto kartu__foto--kosong');
    foto.appendChild(buat('span', null, 'Foto ' + item.nama.split(' /')[0].toLowerCase() + ' menyusul'));
  }

  const isi = buat('div', 'kartu__isi');
  const judul = buat('h3');
  const centang = buat('span', 'centang');
  centang.setAttribute('aria-hidden', 'true');
  judul.append(centang, item.nama);
  isi.appendChild(judul);
  if (item.deskripsi) isi.appendChild(buat('p', null, item.deskripsi));
  const harga = formatHarga(item);
  if (harga) isi.appendChild(buat('p', 'kartu__harga', harga));

  const link = buat('a', 'kartu__link', 'Pesan ini');
  link.href = '#pesan';
  link.dataset.pilih = item.nama;
  isi.appendChild(link);

  kartu.append(foto, isi);
  return kartu;
}

function tombolRasa(item, aktif) {
  const li = buat('li');
  const tombol = buat('button', aktif ? 'rasa aktif' : 'rasa');
  tombol.type = 'button';
  tombol.dataset.foto = item.foto || 'img/wajit-aneka-rasa.jpg';
  tombol.dataset.alt = item.nama;
  tombol.setAttribute('aria-pressed', aktif);
  const centang = buat('span', 'centang');
  centang.setAttribute('aria-hidden', 'true');
  tombol.append(centang, item.nama.replace(/^Wajit\s+/i, ''));
  li.appendChild(tombol);
  return li;
}

async function muatMenu() {
  if (!db) return; // tanpa database: pakai isi HTML bawaan

  const { data, error } = await db
    .from('dapoer_menu')
    .select('nama, kategori, deskripsi, harga, satuan, foto, urutan')
    .order('urutan');

  if (error || !data || data.length === 0) {
    console.warn('Menu dari database tidak dimuat, memakai isi bawaan.', error);
    return;
  }

  // a) Kartu "Menjual" (kategori kue)
  const kue = data.filter((m) => m.kategori === 'kue');
  if (kue.length) daftarKue.replaceChildren(...kue.map(kartuKue));

  // b) Daftar rasa wajit + "Dll, tanya dulu"
  const wajit = data.filter((m) => m.kategori === 'wajit');
  if (wajit.length) {
    const lain = daftarRasa.querySelector('.rasa--lain').closest('li');
    daftarRasa.replaceChildren(...wajit.map((w, i) => tombolRasa(w, i === 0)), lain);
    fotoWajit.src = wajit[0].foto || 'img/wajit-aneka-rasa.jpg';
    fotoWajit.alt = wajit[0].nama;
    labelWajit.textContent = wajit[0].nama.replace(/^Wajit\s+/i, '');
  }

  // c) Pilihan menu di form
  const pertama = pilihanMenu.options[0];
  const opsi = data.map((m) => {
    const o = buat('option', null, m.nama);
    o.value = m.nama;
    return o;
  });
  opsi.splice(data.filter((m) => m.kategori !== 'minuman').length, 0, buat('option', null, 'Wajit rasa lain'));
  pilihanMenu.replaceChildren(pertama, ...opsi);
}

muatMenu();


/* ---------- 9. FORM PESANAN -> SUPABASE -> WHATSAPP ---------- */
const formPesan = document.getElementById('formPesan');
const pesanForm = document.getElementById('pesanForm');
const tombolKirim = formPesan.querySelector('button[type="submit"]');

// Batasi waktu tunggu database supaya pembeli tidak menunggu lama
function batasWaktu(janji, ms) {
  return Promise.race([
    janji,
    new Promise((resolve) => setTimeout(() => resolve({ error: new Error('waktu habis') }), ms)),
  ]);
}

formPesan.addEventListener('submit', async (event) => {
  event.preventDefault(); // jangan reload halaman

  // Cek kolom wajib
  const wajib = formPesan.querySelectorAll('[required]');
  let adaKosong = false;
  wajib.forEach((kolom) => {
    const kosong = kolom.value.trim() === '';
    kolom.classList.toggle('salah', kosong);
    if (kosong) adaKosong = true;
  });

  if (adaKosong) {
    pesanForm.className = 'form__pesan';
    pesanForm.textContent = 'Nama, menu, dan jumlah wajib diisi dulu ya.';
    return;
  }

  const data = new FormData(formPesan);
  const pesanan = {
    nama: data.get('nama').trim().slice(0, 80),
    menu: data.get('menu'),
    jumlah: data.get('jumlah').trim().slice(0, 60),
    tanggal_ambil: data.get('tanggal') || null,
    catatan: data.get('catatan').trim().slice(0, 500) || null,
  };

  // Susun isi pesan WhatsApp
  const baris = [PESAN_WA, '', 'Nama: ' + pesanan.nama, 'Menu: ' + pesanan.menu, 'Jumlah: ' + pesanan.jumlah];
  if (pesanan.tanggal_ambil) baris.push('Tanggal ambil: ' + pesanan.tanggal_ambil);
  if (pesanan.catatan) baris.push('Catatan: ' + pesanan.catatan);
  const url = 'https://wa.me/' + NOMOR_WA + '?text=' + encodeURIComponent(baris.join('\n'));

  // Buka tab dulu SEKARANG (saat masih dalam klik), supaya tidak diblokir
  // browser sebagai pop-up. Alamatnya diisi setelah pesanan tersimpan.
  const jendelaWa = window.open('', '_blank');

  tombolKirim.disabled = true;
  pesanForm.className = 'form__pesan form__pesan--proses';
  pesanForm.textContent = 'Menyimpan pesanan...';

  let tersimpan = false;
  if (db) {
    const { error } = await batasWaktu(db.from('dapoer_pesanan').insert(pesanan), 8000);
    tersimpan = !error;
    if (error) console.warn('Pesanan tidak tersimpan di database:', error);
  }

  // Apa pun hasilnya, pembeli tetap diarahkan ke WhatsApp
  if (jendelaWa) {
    jendelaWa.location.href = url;
  } else {
    window.location.href = url;
  }

  tombolKirim.disabled = false;
  pesanForm.className = 'form__pesan form__pesan--ok';
  pesanForm.textContent = tersimpan
    ? 'Pesanan tercatat. Lanjutkan chat dengan Teh Ida di WhatsApp ya.'
    : 'Silakan lanjutkan pesanan lewat WhatsApp.';
  if (tersimpan) formPesan.reset();
});


/* ---------- 10. POP-UP QR WHATSAPP ---------- */
const modalWa = document.getElementById('modalWa');
const linkWa = document.getElementById('linkWa');
const qrModalWa = document.getElementById('qrModalWa');
const menuModalWa = document.getElementById('menuModalWa');
const pesanModalWa = document.getElementById('pesanModalWa');
const QR_UMUM = 'img/qr-whatsapp.png';

// menu = nama menu dari data-pilih (boleh kosong)
// qr   = file QR khusus menu itu dari data-qr (boleh kosong)
function bukaModalWa(menu, qr) {
  const teks = menu
    ? 'Halo, saya mau pesan ' + menu + ', masih ada?'
    : PESAN_WA;

  // Tombol "Buka WhatsApp" dan QR membawa pesan yang sama
  linkWa.href = 'https://wa.me/' + NOMOR_WA + '?text=' + encodeURIComponent(teks);
  qrModalWa.src = qr || QR_UMUM;
  menuModalWa.textContent = menu ? 'Menu: ' + menu : '';
  pesanModalWa.textContent = teks;

  modalWa.showModal();
}

// Browser yang belum mendukung <dialog> tetap diarahkan ke form (#pesan)
if (typeof modalWa.showModal === 'function') {
  document.querySelectorAll('.buka-wa').forEach((tombol) => {
    tombol.addEventListener('click', (event) => {
      event.preventDefault(); // jangan lompat ke #pesan
      event.stopPropagation(); // jangan ikut mengisi form (bagian 7)
      bukaModalWa(tombol.dataset.pilih, tombol.dataset.qr);
    });
  });

  document.getElementById('tutupModalWa').addEventListener('click', () => modalWa.close());

  // Klik area gelap di luar kotak = tutup
  modalWa.addEventListener('click', (event) => {
    if (event.target === modalWa) modalWa.close();
  });

  // "atau isi form pesanan dulu": tutup pop-up, lalu link lompat ke form
  document.getElementById('keFormPesan').addEventListener('click', () => modalWa.close());
}


/* Tahun otomatis di footer */
document.getElementById('tahun').textContent = new Date().getFullYear();
