const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const rp = n => 'Rp' + n.toLocaleString('id-ID');
const pad = n => String(n).padStart(2, '0');

const PRICE = 149000;
const WA = '6281234567890';
const STOCK = 50;
const T = { wait: 15 * 60e3, form: 10 * 60e3 };

const CITIES = [
  'Malang', 'Batu', 'Surabaya', 'Sidoarjo', 'Jakarta', 'Bogor', 'Depok',
  'Tangerang', 'Bekasi', 'Bandung', 'Semarang', 'Yogyakarta', 'Solo',
  'Denpasar', 'Medan', 'Palembang', 'Pekanbaru', 'Padang', 'Batam',
  'Pontianak', 'Balikpapan', 'Samarinda', 'Banjarmasin', 'Makassar',
  'Manado', 'Mataram', 'Kupang', 'Jayapura'
];

const M = [
  {
    name: 'Sunrise Lotus',
    sub: 'Nuansa Teratai Pagi Hari',
    model: 'assets/model-1.jpg',
    img: 'assets/motif-1.webp',
    flat: 'assets/bloom-1.jpg',
    sold: 0,
    held: 0,
    story: 'Terinspirasi dari ketenangan bunga teratai yang mekar saat matahari terbit di atas permukaan air. Memberikan kesan lembut, tenang, dan anggun.'
  },
  {
    name: 'Wild Garden',
    sub: 'Nuansa Taman Bunga Botanikal',
    model: 'assets/model-2.jpg',
    img: 'assets/motif-2.webp',
    flat: 'assets/bloom-2.jpg',
    sold: 0,
    held: 0,
    story: 'Perpaduan warna hijau dedaunan dengan kelopak bunga oranye dan merah muda yang segar. Cocok untuk memberikan aksen cerah pada penampilan.'
  },
  {
    name: 'Lily Blush',
    sub: 'Nuansa Bunga Lily & Mauve',
    model: 'assets/model-3.jpg',
    img: 'assets/motif-3.webp',
    flat: 'assets/bloom-3.jpg',
    sold: 0,
    held: 0,
    story: 'Bunga lily putih di atas latar warna mauve dengan detail aksen renda halus di bagian tepi. Dirancang untuk tampilan elegan yang tetap ringan dipakai.'
  }
];

/* DATA INTERAKTIF ABOUT US */
const ABOUT_SLIDES = [
  { src: 'assets/model-2.jpg', alt: 'Tampilan pashmina viscose Wild Garden' },
  { src: 'assets/model-1.jpg', alt: 'Tampilan pashmina viscose Sunrise Lotus' },
  { src: 'assets/model-3.jpg', alt: 'Tampilan pashmina viscose Lily Blush' }
];

const PILLARS = [
  {
    title: 'Edisi Terbatas 01–50 Tanpa Cetak Ulang',
    desc: 'Setiap lembar pashmina dilengkapi nomor seri autentik dan tidak akan diproduksi ulang setelah seluruh edisi pada musim tersebut habis terjual.'
  },
  {
    title: 'Eksposur & Royalti Langsung untuk Seniman Lokal',
    desc: 'Setiap helai membawa kartu cerita seniman ber-QR code agar karya pelukis lokal dikenal lebih luas, disertai royalti Rp7.500 per penjualan.'
  },
  {
    title: 'Kemasan Ramah Lingkungan dari Kain Perca',
    desc: 'Setiap paket dikemas menggunakan pouch multifungsi berbahan kain perca pilihan serta dilengkapi kartu panduan perawatan kain viscose.'
  }
];

let cur = 0, view = 0, qty = 1, cart = {}, timer = null, toastTimer = null;
let aboutSlideIdx = 0, aboutAutoTimer = null;

const left = m => Math.max(0, STOCK - m.sold - m.held);
const mmss = ms => {
  ms = Math.max(0, ms);
  return pad(Math.floor(ms / 6e4)) + ':' + pad(Math.floor((ms % 6e4) / 1e3));
};

/* TOAST NOTIFICATION */
function showToast(text) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = text;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 2800);
}

/* ABOUT US INTERACTIVE SLIDER & TABS */
function setAboutSlide(idx) {
  aboutSlideIdx = idx;
  const img = $('#aboutSlideImg');
  if (img) {
    img.style.opacity = '0.35';
    setTimeout(() => {
      img.src = ABOUT_SLIDES[idx].src;
      img.alt = ABOUT_SLIDES[idx].alt;
      img.style.opacity = '1';
    }, 180);
  }
  $$('#aboutDots .dot').forEach((d, i) => d.classList.toggle('on', i === idx));
}

function initAboutInteractive() {
  $$('#aboutDots .dot').forEach(btn => {
    btn.addEventListener('click', () => {
      setAboutSlide(+btn.dataset.slide);
      clearInterval(aboutAutoTimer);
    });
  });

  aboutAutoTimer = setInterval(() => {
    setAboutSlide((aboutSlideIdx + 1) % ABOUT_SLIDES.length);
  }, 4500);

  $$('.ptab').forEach(tab => {
    tab.addEventListener('click', () => {
      const idx = +tab.dataset.pillar;
      $$('.ptab').forEach((t, i) => t.classList.toggle('on', i === idx));
      const panel = $('#pillarPanel');
      if (panel) {
        panel.style.opacity = '0.4';
        setTimeout(() => {
          panel.innerHTML = `<h4>${PILLARS[idx].title}</h4><p>${PILLARS[idx].desc}</p>`;
          panel.style.opacity = '1';
        }, 140);
      }
    });
  });
}

/* SCROLL REVEAL, ACTIVE NAV SPY & HERO PARALLAX */
function initScrollEffects() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
      }
    });
  }, { threshold: 0.12 });

  $$('.reveal').forEach(el => observer.observe(el));

  const sectionIds = ['about', 'koleksi', 'seniman', 'coming-soon'];
  window.addEventListener('scroll', () => {
    const scrollPos = window.scrollY + 180;
    sectionIds.forEach(id => {
      const sec = document.getElementById(id);
      const link = document.querySelector(`#navLinks a[data-nav="${id}"]`);
      if (sec && link) {
        const top = sec.offsetTop;
        const height = sec.offsetHeight;
        link.classList.toggle('active', scrollPos >= top && scrollPos < top + height);
      }
    });

    const parallax = $('#heroParallax');
    if (parallax && window.innerWidth > 860 && window.scrollY < 700) {
      parallax.style.transform = `translateY(${window.scrollY * 0.04}px)`;
    }
  }, { passive: true });
}

/* VALIDASI INPUT FORM PEMESANAN */
const NAME_RE = /^[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ .'’-]{2,59}$/;
const CITY_RE = /^[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ .'’-]{2,39}$/;

const RULES = {
  nama: v => {
    const t = v.trim();
    if (!t) return 'Nama penerima wajib diisi.';
    if (t.length < 3) return 'Nama minimal terdiri dari 3 huruf.';
    if (!NAME_RE.test(t)) return 'Gunakan huruf alfabet saja tanpa angka atau simbol khusus.';
    return '';
  },
  wa: v => {
    const t = v.trim();
    if (!t) return 'Nomor WhatsApp wajib diisi.';
    if (!/^(08|628)\d{8,11}$/.test(t)) return 'Format nomor harus diawali 08 atau 628 (10–13 digit angka).';
    return '';
  },
  kota: v => (!v ? 'Silakan pilih kota tujuan pengiriman.' : ''),
  kota2: v => {
    const t = v.trim();
    if (!t) return 'Nama kota wajib diisi.';
    if (!CITY_RE.test(t)) return 'Nama kota hanya boleh berisi huruf (minimal 3 karakter).';
    return '';
  },
  pos: v => (!/^\d{5}$/.test(v.trim()) ? 'Kode pos harus terdiri dari tepat 5 digit angka.' : ''),
  alamat: v => {
    const t = v.trim();
    if (!t) return 'Alamat lengkap wajib diisi.';
    if (t.length < 10) return 'Mohon isi alamat lebih lengkap (minimal 10 karakter).';
    if (!/[A-Za-z]/.test(t)) return 'Alamat harus mencantumkan nama jalan atau wilayah.';
    return '';
  }
};

const CLEAN = {
  nama: v => v.replace(/[^A-Za-zÀ-ÿ .'’-]/g, ''),
  wa: v => v.replace(/\D/g, ''),
  pos: v => v.replace(/\D/g, ''),
  kota2: v => v.replace(/[^A-Za-zÀ-ÿ .'’-]/g, '')
};

function check(el) {
  const r = RULES[el.name];
  if (!r) return true;
  const err = r(el.value);
  const msgEl = el.parentElement.querySelector('.err-msg');
  el.classList.toggle('bad', !!err);
  el.setAttribute('aria-invalid', String(!!err));
  if (msgEl) msgEl.textContent = err;
  return !err;
}

function wire(form) {
  form.querySelectorAll('input, textarea, select').forEach(el => {
    el.addEventListener('input', () => {
      if (CLEAN[el.name]) {
        const cleaned = CLEAN[el.name](el.value);
        if (cleaned !== el.value) el.value = cleaned;
      }
      if (el.classList.contains('bad')) check(el);
    });
    el.addEventListener('blur', () => check(el));
    el.addEventListener('change', () => check(el));
  });
}

function validAll(form) {
  let firstInvalid = null;
  form.querySelectorAll('input, textarea, select').forEach(el => {
    if (el.offsetParent !== null && !check(el) && !firstInvalid) {
      firstInvalid = el;
    }
  });
  if (firstInvalid) firstInvalid.focus();
  return !firstInvalid;
}

/* RENDER PRODUK & GALERI + LIGHTBOX */
function render() {
  const m = M[cur];
  const l = left(m);
  const views = [m.model, m.img, m.flat];
  const viewLabels = ['Foto pemakaian model', 'Tampilan kain pashmina', 'Motif lukisan asli'];

  if (qty > l && l > 0) qty = l;
  if (l === 0) qty = 1;

  $('#prod').innerHTML = `
    <div class="stage">
      <span class="zoom-hint">Klik foto untuk memperbesar</span>
      <div class="thumbs">
        ${views.map((src, idx) => `
          <button type="button" class="${view === idx ? 'on' : ''}" data-v="${idx}" aria-label="${viewLabels[idx]}">
            <img src="${src}" alt="${viewLabels[idx]}">
          </button>
        `).join('')}
      </div>
      <img class="main" id="mainProdImg" src="${views[view]}" alt="Pashmina ${m.name} — ${viewLabels[view]}">
    </div>
    <div class="info">
      <h3>${m.name}</h3>
      <p class="sub">${m.sub} · Season 1 Bloom</p>
      <div class="price">${rp(PRICE)}</div>
      <p class="story">${m.story}</p>
      <a class="more" href="#panduan">Lihat detail bahan, ukuran &amp; panduan perawatan →</a>

      <div class="colors">
        <span>Pilihan motif:</span>
        ${M.map((x, i) => `
          <button type="button" class="motif-pill ${i === cur ? 'on' : ''}" data-m="${i}">
            <i style="background-image:url(${x.flat})"></i>
            <span>${x.name}</span>
          </button>
        `).join('')}
      </div>

      <div class="stock">
        ${l > 0
          ? `Tersedia <strong>${l}</strong> dari ${STOCK} lembar`
          : '<strong>Stok habis.</strong> Seluruh edisi motif ini telah terjual'}
        ${m.held > 0 && l > 0 ? ` <small>(${m.held} lembar sedang dalam proses checkout)</small>` : ''}
        <div class="bar"><i style="width:${(l / STOCK) * 100}%"></i></div>
      </div>

      <div class="buy">
        <div class="qty">
          <button type="button" data-q="-1" aria-label="Kurangi jumlah" ${l === 0 ? 'disabled' : ''}>−</button>
          <span>${qty}</span>
          <button type="button" data-q="1" aria-label="Tambah jumlah" ${l === 0 ? 'disabled' : ''}>+</button>
        </div>
        <button type="button" class="btn primary" id="add" ${l === 0 ? 'disabled' : ''}>
          ${l === 0 ? 'Stok Habis' : 'Tambah ke Keranjang'}
        </button>
      </div>
    </div>
  `;

  $('#cartN').textContent = Object.values(cart).reduce((a, b) => a + b, 0);
  renderCart();
}

$('#prod').onclick = e => {
  if (e.target.id === 'mainProdImg') {
    $('#lbImg').src = e.target.src;
    $('#lbCaption').textContent = e.target.alt;
    $('#lightbox').hidden = false;
    return;
  }

  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  const d = b.dataset;
  const maxAvail = left(M[cur]);

  if (d.v !== undefined) view = +d.v;
  if (d.m !== undefined) {
    cur = +d.m;
    view = 0;
    qty = 1;
  }
  if (d.q) {
    qty = Math.max(1, Math.min(Math.max(1, maxAvail), qty + +d.q));
  }
  if (b.id === 'add' && maxAvail > 0) {
    const addedQty = qty;
    cart[cur] = Math.min(maxAvail, (cart[cur] || 0) + addedQty);
    qty = 1;
    showToast(`${M[cur].name} (${addedQty} lembar) ditambahkan ke keranjang`);
    openCart();
  }
  render();
};

$('#lbClose').onclick = () => { $('#lightbox').hidden = true; };
$('#lightbox').onclick = e => { if (e.target.id === 'lightbox') $('#lightbox').hidden = true; };

/* KERANJANG BELANJA + TOMBOL TUTUP / KEMBALI */
function openCart() {
  $('#cart').classList.add('open');
  $('#cart').setAttribute('aria-hidden', 'false');
  $('#cartOverlay').hidden = false;
}

function closeCart() {
  $('#cart').classList.remove('open');
  $('#cart').setAttribute('aria-hidden', 'true');
  $('#cartOverlay').hidden = true;
}

function renderCart() {
  const ids = Object.keys(cart).filter(i => cart[i] > 0);
  const tot = ids.reduce((a, i) => a + cart[i] * PRICE, 0);

  $('#cartBody').innerHTML = ids.length
    ? ids.map(i => `
        <div class="ci">
          <img src="${M[i].model}" alt="${M[i].name}">
          <div>
            <strong>${M[i].name}</strong>
            <small>${rp(PRICE)} × ${cart[i]} lembar</small>
            <button type="button" class="rm" data-r="${i}">Hapus item</button>
          </div>
          <strong>${rp(cart[i] * PRICE)}</strong>
        </div>
      `).join('') + `
        <p style="display:flex;justify-content:space-between;padding-top:1rem;font-size:1rem">
          <strong>Subtotal</strong>
          <strong>${rp(tot)}</strong>
        </p>
        <div style="display:grid;gap:0.6rem;margin-top:0.8rem">
          <button type="button" class="btn primary" id="co" style="width:100%">Lanjut Checkout</button>
          <button type="button" class="btn ghost" id="keepShopping" style="width:100%">← Kembali Pilih Motif</button>
        </div>
        <p style="font-size:0.84rem;color:var(--mute);margin-top:0.9rem">
          Stok akan dikunci selama 10 menit saat Anda mengisi data pengiriman. Ongkos kirim dikonfirmasi oleh admin melalui WhatsApp.
        </p>
      `
    : `
      <div style="padding:2rem 0;text-align:center">
        <p style="color:var(--mute);margin-bottom:1.2rem">Keranjang belanja Anda masih kosong.</p>
        <button type="button" class="btn ghost" id="keepShopping">← Kembali ke Koleksi</button>
      </div>
    `;
}

$('#cartBody').onclick = e => {
  if (e.target.dataset.r) {
    delete cart[e.target.dataset.r];
    render();
  }
  if (e.target.id === 'keepShopping') closeCart();
  if (e.target.id === 'co') checkout();
};

$('#cartBtn').onclick = openCart;
$('#cartX').onclick = closeCart;
$('#cartOverlay').onclick = closeCart;
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (!$('#lightbox').hidden) $('#lightbox').hidden = true;
    if ($('#cart').classList.contains('open')) closeCart();
  }
});

/* ALUR CHECKOUT & ANTREAN */
function modal(html) {
  $('#modal').innerHTML = `<div class="box">${html}</div>`;
  $('#modal').hidden = false;
}

function closeM() {
  clearInterval(timer);
  $('#modal').hidden = true;
}

const ready = ids => ids.every(i => left(M[i]) >= cart[i]);

function checkout() {
  const ids = Object.keys(cart).filter(i => cart[i] > 0);
  if (!ids.length) return;
  closeCart();
  ready(ids) ? reserve(ids) : queue(ids);
}

function reserve(ids) {
  ids.forEach(i => (M[i].held += cart[i]));
  render();
  form(ids);
}

function queue(ids) {
  const end = Date.now() + T.wait;
  modal(`
    <div class="box-head">
      <h3>Dalam Antrean Stok</h3>
      <button type="button" class="close-btn" id="qxTop" aria-label="Tutup">×</button>
    </div>
    <p>Stok motif pilihan Anda sedang dalam proses checkout pembeli lain. Jika transaksi tersebut dibatalkan, pesanan Anda akan otomatis dilanjutkan (maksimal waktu tunggu ${mmss(T.wait)}).</p>
    <div class="timer" id="qt">${mmss(T.wait)}</div>
    <div class="row">
      <button type="button" class="btn ghost" id="qx">Batalkan Antrean</button>
    </div>
  `);
  $('#qx').onclick = closeM;
  $('#qxTop').onclick = closeM;

  timer = setInterval(() => {
    if (ready(ids)) {
      clearInterval(timer);
      reserve(ids);
      return;
    }
    const r = end - Date.now();
    if (r <= 0) {
      clearInterval(timer);
      soldout(ids);
      return;
    }
    $('#qt').textContent = mmss(r);
  }, 500);
}

function soldout(ids) {
  const names = ids.filter(i => left(M[i]) < cart[i]).map(i => M[i].name);
  ids.forEach(i => {
    if (left(M[i]) < cart[i]) delete cart[i];
  });
  render();
  modal(`
    <h3>Stok Telah Terjual</h3>
    <p>Mohon maaf, stok untuk motif <strong>${names.join(', ')}</strong> baru saja habis terjual. Nantikan koleksi terbaru kami pada Season 2.</p>
    <div class="row"><button type="button" class="btn primary" id="ok">Tutup</button></div>
  `);
  $('#ok').onclick = closeM;
}

function form(ids) {
  const end = Date.now() + T.form;
  const rel = () => {
    ids.forEach(i => {
      M[i].held = Math.max(0, M[i].held - (cart[i] || 0));
    });
    render();
  };

  modal(`
    <div class="box-head">
      <h3>Data Pengiriman</h3>
      <button type="button" class="close-btn" id="cxTop" aria-label="Batal">×</button>
    </div>
    <p style="font-size:0.9rem;color:var(--mute);margin:0">
      Stok Anda dikunci sementara. Selesaikan pengisian dalam <strong id="ft" style="color:var(--rose)">${mmss(T.form)}</strong>.
    </p>
    <p style="font-size:0.88rem;background:var(--blush);padding:0.6rem 0.9rem;border-radius:12px;border:1px solid var(--line)">
      <strong>Ringkasan:</strong> ${ids.map(i => `${M[i].name} (${cart[i]} pcs)`).join(', ')}
    </p>
    <form id="f" novalidate autocomplete="off">
      <div>
        <label for="fn">Nama Lengkap Penerima *</label>
        <input id="fn" name="nama" maxlength="60" placeholder="Contoh: Aulia Rahma">
        <small class="err-msg"></small>
      </div>
      <div>
        <label for="fw">Nomor WhatsApp Aktif *</label>
        <input id="fw" name="wa" inputmode="numeric" maxlength="13" placeholder="Contoh: 081234567890">
        <small class="err-msg"></small>
      </div>
      <div>
        <label for="fk">Kota / Kabupaten Tujuan *</label>
        <select id="fk" name="kota">
          <option value="" selected>-- Pilih Kota Tujuan --</option>
          ${CITIES.map(c => `<option value="${c}">${c}</option>`).join('')}
          <option value="__lain">Kota / Kabupaten Lainnya...</option>
        </select>
        <small class="err-msg"></small>
      </div>
      <div id="k2" hidden>
        <label for="fk2">Nama Kota / Kabupaten *</label>
        <input id="fk2" name="kota2" maxlength="40" placeholder="Masukkan nama kota tujuan">
        <small class="err-msg"></small>
      </div>
      <div>
        <label for="fp">Kode Pos (5 Digit) *</label>
        <input id="fp" name="pos" inputmode="numeric" maxlength="5" placeholder="Contoh: 65145">
        <small class="err-msg"></small>
      </div>
      <div>
        <label for="fa">Alamat Lengkap *</label>
        <textarea id="fa" name="alamat" rows="3" maxlength="200" placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan, kecamatan"></textarea>
        <small class="err-msg"></small>
      </div>
      <button type="submit" class="btn primary" style="margin-top:0.3rem">Konfirmasi Pesanan</button>
    </form>
    <div class="row">
      <button type="button" class="btn ghost" id="cx" style="width:100%">Batalkan Pesanan</button>
    </div>
  `);

  const f = $('#f');
  f.reset();
  wire(f);

  f.kota.addEventListener('change', () => {
    const isOther = f.kota.value === '__lain';
    $('#k2').hidden = !isOther;
    if (!isOther) {
      f.kota2.value = '';
      f.kota2.classList.remove('bad');
      const s = f.kota2.parentElement.querySelector('.err-msg');
      if (s) s.textContent = '';
    }
  });

  const cancelOrder = () => {
    clearInterval(timer);
    rel();
    $('#modal').hidden = true;
  };

  $('#cx').onclick = cancelOrder;
  $('#cxTop').onclick = cancelOrder;

  timer = setInterval(() => {
    const r = end - Date.now();
    if (r <= 0) {
      clearInterval(timer);
      rel();
      modal(`
        <h3>Waktu Pengisian Habis</h3>
        <p>Batas waktu pengisian formulir telah berakhir sehingga stok dilepas kembali. Silakan ulangi proses checkout apabila stok masih tersedia.</p>
        <div class="row"><button type="button" class="btn primary" id="ok">Tutup</button></div>
      `);
      $('#ok').onclick = closeM;
    } else {
      $('#ft').textContent = mmss(r);
    }
  }, 500);

  f.onsubmit = e => {
    e.preventDefault();
    if (!validAll(f)) return;

    clearInterval(timer);
    const d = Object.fromEntries(new FormData(f));
    const kota = d.kota === '__lain' ? d.kota2.trim() : d.kota;
    let tot = 0;

    const lines = ids.map(i => {
      const m = M[i];
      const q = cart[i];
      const startNo = m.sold + 1;
      m.held = Math.max(0, m.held - q);
      m.sold += q;
      tot += q * PRICE;
      return `- ${m.name} × ${q} lembar (Seri No. ${pad(startNo)}${q > 1 ? '–' + pad(startNo + q - 1) : ''} dari 50)`;
    });

    const orderId = 'MUS-' + Date.now().toString(36).toUpperCase().slice(-5);
    const msg =
      `Halo Admin MUSEA, saya ingin mengonfirmasi pesanan berikut:\n` +
      `Kode Pesanan: ${orderId}\n` +
      `${lines.join('\n')}\n` +
      `Subtotal: ${rp(tot)} (belum termasuk ongkos kirim)\n\n` +
      `Data Penerima:\n` +
      `Nama: ${d.nama.trim()}\n` +
      `WhatsApp: ${d.wa.trim()}\n` +
      `Alamat: ${d.alamat.trim()}, ${kota} ${d.pos.trim()}`;

    try {
      const existing = JSON.parse(localStorage.getItem('musea_orders') || '[]');
      existing.push({ id: orderId, lines, tot, d });
      localStorage.setItem('musea_orders', JSON.stringify(existing));
    } catch (_) {}

    cart = {};
    render();

    modal(`
      <h3>Pesanan Berhasil Dicatat</h3>
      <p>Kode pesanan Anda adalah <strong>${orderId}</strong>. Silakan lanjutkan konfirmasi ke WhatsApp admin untuk pengecekan ongkos kirim dan instruksi pembayaran (QRIS / Transfer Bank).</p>
      <div class="row">
        <a class="btn primary" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent(msg)}">Konfirmasi via WhatsApp</a>
        <button type="button" class="btn ghost" id="ok">Selesai</button>
      </div>
    `);
    $('#ok').onclick = closeM;
  };
}

/* SIMULASI ANTREAN STOK */
$('#sim').onclick = () => {
  T.wait = 20e3;
  T.form = 60e3;
  M[2].held = 50;
  cur = 2;
  view = 0;
  render();

  setTimeout(() => {
    M[2].held = 30;
    render();
  }, 8000);

  modal(`
    <h3>Simulasi Antrean Stok</h3>
    <p>Motif <strong>Lily Blush</strong> disimulasikan sedang dikunci oleh pembeli lain (50 lembar). Silakan tambahkan ke keranjang lalu klik Checkout. Dalam 8 detik, 20 lembar stok akan dilepas kembali untuk menguji fitur antrean otomatis.</p>
    <div class="row"><button type="button" class="btn primary" id="ok">Mulai Simulasi</button></div>
  `);
  $('#ok').onclick = closeM;
  $('#koleksi').scrollIntoView();
};

$('#waLink').href = 'https://wa.me/' + WA;

function route() {
  const isDetail = location.hash === '#panduan';
  $('#home').hidden = isDetail;
  $('#panduan').hidden = !isDetail;
  if (isDetail) {
    scrollTo(0, 0);
  } else if (location.hash.length > 1) {
    const el = document.getElementById(location.hash.slice(1));
    if (el) setTimeout(() => el.scrollIntoView(), 30);
  }
}

addEventListener('hashchange', route);
route();
render();
initAboutInteractive();
initScrollEffects();