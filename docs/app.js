/* Kafe Senja - web cafe + pencatatan keuangan. Versi statis: HTML/CSS/JS biasa, data di localStorage. */
(function () {
    'use strict';

    var DATA = window.KF_DATA;
    var DEFAULT_CONFIG = DATA.DEFAULT_CONFIG;

    /* ---------------- format ---------------- */
    var nf = new Intl.NumberFormat('id-ID');
    function rp(n) { return 'Rp' + nf.format(Math.round(n || 0)); }
    function rpShort(n) {
        var abs = Math.abs(n || 0);
        if (abs >= 1000000000) return 'Rp' + (n / 1000000000).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' M';
        if (abs >= 1000000) return 'Rp' + (n / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' jt';
        if (abs >= 1000) return 'Rp' + (n / 1000).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' rb';
        return rp(n);
    }
    function pct(n, digits) { return ((n || 0) * 100).toLocaleString('id-ID', { maximumFractionDigits: digits === undefined ? 1 : digits }) + '%'; }
    function esc(text) {
        return String(text === undefined || text === null ? '' : text)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    var BULAN_SINGKAT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    var KATEGORI_BAHAN = 'Bahan baku';
    var TARGET_TAHUN = { omzet: 180000000, laba: 40000000 };

    function todayISO() {
        var now = new Date();
        var off = now.getTimezoneOffset();
        return new Date(now.getTime() - off * 60000).toISOString().slice(0, 10);
    }
    function currentMonth() { return todayISO().slice(0, 7); }
    function monthLabel(m) { var p = m.split('-'); return BULAN[Number(p[1]) - 1] + ' ' + p[0]; }
    function shiftMonth(m, delta) {
        var p = m.split('-').map(Number);
        var d = new Date(Date.UTC(p[0], p[1] - 1 + delta, 1));
        return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0');
    }
    function dayLabel(iso) { var p = iso.split('-'); return Number(p[2]) + ' ' + BULAN_SINGKAT[Number(p[1]) - 1]; }
    function num(value) { var digits = String(value || '').replace(/[^\d]/g, ''); return digits ? Number(digits) : 0; }
    function numText(value) { return value ? nf.format(value) : ''; }

    /* ---------------- hitungan ---------------- */
    function saleTotals(sale, targetHpp) {
        var kotor = sale.makan + sale.minum + sale.snack;
        var bersih = kotor - sale.diskon;
        var hpp = Math.round(bersih * targetHpp);
        var labaKotor = bersih - hpp;
        var bayar = sale.tunai + sale.qris + sale.kartu + sale.online;
        return { kotor: kotor, bersih: bersih, hpp: hpp, labaKotor: labaKotor, bayar: bayar, selisih: bayar - bersih };
    }

    function monthReport(data, conf) {
        var targetHpp = conf.targetHpp;
        var kotor = 0, diskon = 0, bersih = 0, hpp = 0, labaKotor = 0, trx = 0, bayar = 0, tunai = 0, qris = 0, kartu = 0, online = 0;
        data.s.forEach(function (s) {
            var t = saleTotals(s, targetHpp);
            kotor += t.kotor; diskon += s.diskon; bersih += t.bersih; hpp += t.hpp; labaKotor += t.labaKotor; bayar += t.bayar;
            trx += s.trx; tunai += s.tunai; qris += s.qris; kartu += s.kartu; online += s.online;
        });
        var bahanBaku = data.e.filter(function (e) { return e.cat === KATEGORI_BAHAN; }).reduce(function (a, e) { return a + e.amount; }, 0);
        var beban = data.e.filter(function (e) { return e.cat !== KATEGORI_BAHAN; }).reduce(function (a, e) { return a + e.amount; }, 0);
        var map = {};
        data.e.forEach(function (e) { if (e.cat !== KATEGORI_BAHAN) map[e.cat] = (map[e.cat] || 0) + e.amount; });
        if (conf.hppMode === 'riil' && bahanBaku > 0) { hpp = bahanBaku; labaKotor = bersih - hpp; }
        var labaBersih = labaKotor - beban;
        var perKategori = Object.keys(map).map(function (k) { return [k, map[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
        return {
            hari: data.s.length, trx: trx, kotor: kotor, diskon: diskon, bersih: bersih, hpp: hpp, labaKotor: labaKotor,
            bahanBaku: bahanBaku, beban: beban, kasKeluar: beban + bahanBaku, labaBersih: labaBersih,
            marginKotor: bersih ? labaKotor / bersih : 0, marginBersih: bersih ? labaBersih / bersih : 0,
            foodCost: bersih ? hpp / bersih : 0, rataTransaksi: trx ? bersih / trx : 0,
            bayar: bayar, tunai: tunai, qris: qris, kartu: kartu, online: online, perKategori: perKategori
        };
    }

    function contohMonth(m) {
        var sales = DATA.CONTOH_SALES.map(function (row) {
            return { d: m + '-' + String(row[0]).padStart(2, '0'), trx: row[1], makan: row[2], minum: row[3], snack: row[4], diskon: row[5], tunai: row[6], qris: row[7], kartu: row[8], online: row[9] };
        });
        var expenses = DATA.CONTOH_EXPENSES.map(function (row, i) {
            return { id: 'contoh-' + (i + 1), d: m + '-' + String(row[0]).padStart(2, '0'), cat: row[1], amount: row[2], note: row[3] };
        });
        return { s: sales, e: expenses };
    }

    function parseMenu(text) {
        return text.split('\n').map(function (line) { return line.split('|').map(function (p) { return p.trim(); }); })
            .filter(function (parts) { return parts[0]; })
            .map(function (parts) { return { nama: parts[0], harga: Number((parts[1] || '').replace(/[^\d]/g, '')) || 0, kat: parts[2] || 'Makanan' }; });
    }
    function menuText(menu) { return menu.map(function (m) { return m.nama + ' | ' + m.harga + ' | ' + m.kat; }).join('\n'); }

    function toCSV(data, targetHpp) {
        var rows = ['Tanggal,Transaksi,Omzet kotor,Diskon,Omzet bersih,HPP,Laba kotor,Tunai,QRIS,Kartu,Online,Total bayar,Selisih'];
        data.s.slice().sort(function (a, b) { return a.d.localeCompare(b.d); }).forEach(function (s) {
            var t = saleTotals(s, targetHpp);
            rows.push([s.d, s.trx, t.kotor, s.diskon, t.bersih, t.hpp, t.labaKotor, s.tunai, s.qris, s.kartu, s.online, t.bayar, t.selisih].join(','));
        });
        rows.push('');
        rows.push('Tanggal,Kategori,Jumlah,Keterangan');
        data.e.slice().sort(function (a, b) { return a.d.localeCompare(b.d); }).forEach(function (e) {
            rows.push([e.d, '"' + e.cat + '"', e.amount, '"' + String(e.note || '').replace(/"/g, "'") + '"'].join(','));
        });
        return rows.join('\n');
    }

    /* ---------------- penyimpanan ---------------- */
    var KEY = { cfg: 'kafesenja.cfg.v1', months: 'kafesenja.months.v1', month: function (m) { return 'kafesenja.m.' + m; } };
    var storageOK = true;
    function load(key, fallback) {
        try {
            var raw = window.localStorage.getItem(key);
            return raw === null ? fallback : JSON.parse(raw);
        } catch (err) { storageOK = false; return fallback; }
    }
    function save(key, value) {
        try { window.localStorage.setItem(key, JSON.stringify(value)); return true; }
        catch (err) { storageOK = false; return false; }
    }

    var cfg = Object.assign({}, DEFAULT_CONFIG, load(KEY.cfg, {}));
    if (!cfg.pin) cfg.pin = DEFAULT_CONFIG.pin || '1234';
    if (!cfg.kategori || !cfg.kategori.length) cfg.kategori = DEFAULT_CONFIG.kategori.slice();
    if (!cfg.menu || !cfg.menu.length) cfg.menu = DEFAULT_CONFIG.menu.slice();
    var months = load(KEY.months, []);
    var month = currentMonth();
    var route = '/';

    /* ---------------- sesi pemilik ---------------- */
    var SESI_KEY = 'kafesenja.sesi.v1';
    var SESI_MS = 12 * 60 * 60 * 1000;
    function sesiAktif() {
        var sesi = load(SESI_KEY, null);
        return !!(sesi && sesi.ts && (Date.now() - sesi.ts) < SESI_MS);
    }
    var masuk = sesiAktif();
    function mulaiSesi() { masuk = true; save(SESI_KEY, { ts: Date.now() }); }
    function akhiriSesi() { masuk = false; try { window.localStorage.removeItem(SESI_KEY); } catch (err) { } }

    function monthData(m) {
        var data = load(KEY.month(m), null);
        return data && data.s && data.e ? data : { s: [], e: [] };
    }
    function saveMonth(m, data) {
        var ok = save(KEY.month(m), data);
        if (months.indexOf(m) < 0) { months = months.concat([m]).sort(); save(KEY.months, months); }
        return ok;
    }
    function saveCfg() { save(KEY.cfg, cfg); }

    /* ---------------- potongan tampilan ---------------- */
    function kpi(label, value, note, utama) {
        return '<div class="kpi' + (utama ? ' kpi--utama' : '') + '"><span class="kpi-label">' + esc(label) + '</span><span class="kpi-value">' + esc(value) + '</span>' + (note ? '<span class="kpi-note">' + esc(note) + '</span>' : '') + '</div>';
    }
    function line(name, value, detail, strong) {
        return '<div class="line' + (strong ? ' line--strong' : '') + '"><span class="line-name">' + esc(name) + '</span><span class="line-value">' + esc(value) + '</span>' + (detail ? '<span class="line-detail">' + esc(detail) + '</span>' : '') + '</div>';
    }
    function moneyField(form, key, label, value, hint) {
        return '<label class="field"><span class="field-label">' + esc(label) + '</span><input class="input money" type="text" inputmode="numeric" data-form="' + form + '" data-k="' + key + '" value="' + esc(numText(value)) + '" placeholder="0" autocomplete="off">' + (hint ? '<span class="field-hint">' + esc(hint) + '</span>' : '') + '</label>';
    }
    function textField(form, key, label, value, opts) {
        opts = opts || {};
        return '<label class="field"><span class="field-label">' + esc(label) + '</span><input class="input" type="' + (opts.type || 'text') + '"' + (opts.inputmode ? ' inputmode="' + opts.inputmode + '"' : '') + ' data-form="' + form + '" data-k="' + key + '" value="' + esc(value) + '"' + (opts.placeholder ? ' placeholder="' + esc(opts.placeholder) + '"' : '') + ' autocomplete="off">' + (opts.hint ? '<span class="field-hint">' + esc(opts.hint) + '</span>' : '') + '</label>';
    }
    function monthPicker() {
        return '<div class="month"><button type="button" class="month-btn" data-act="prev-month" aria-label="Bulan sebelumnya">&lsaquo;</button><span class="month-label">' + esc(monthLabel(month)) + '</span><button type="button" class="month-btn" data-act="next-month" aria-label="Bulan berikutnya">&rsaquo;</button></div>';
    }
    function groupHead(label) { return '<h2 class="group-head">' + esc(label) + '</h2>'; }

    function dailyChart(points, average) {
        var n = points.length;
        if (!n) return '';
        var max = Math.max.apply(null, [1].concat(points.map(function (p) { return p.value; }), [average * 1.2]));
        var pts = points.map(function (p, i) {
            return ((i / Math.max(1, n - 1)) * 100).toFixed(2) + ',' + (100 - (p.value / max) * 100).toFixed(2);
        });
        var avgY = 100 - (average / max) * 100;
        var best = points[0];
        points.forEach(function (p) { if (p.value > best.value) best = p; });
        var bestIndex = points.indexOf(best);
        var xLabels = n === 1 ? [points[0].label] : n === 2 ? [points[0].label, points[1].label] : [points[0].label, points[Math.floor(n / 2)].label, points[n - 1].label];
        return '<figure class="chart">' +
            '<figcaption class="chart-head"><span class="chart-title">Omzet harian</span><span class="chart-sub">' + n + ' hari tercatat · puncak ' + esc(best.label) + ' ' + rpShort(best.value) + '</span></figcaption>' +
            '<div class="chart-plot"><div class="chart-axis" aria-hidden="true"><span>' + rpShort(max) + '</span><span>' + rpShort(max / 2) + '</span><span>0</span></div>' +
            '<div class="chart-canvas" role="img" aria-label="Grafik omzet harian, ' + n + ' hari, rata-rata ' + rp(average) + '">' +
            '<div class="chart-grid" aria-hidden="true"><i></i><i></i><i></i></div>' +
            '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
            '<polygon points="0,100 ' + pts.join(' ') + ' 100,100" class="chart-area"></polygon>' +
            '<polyline points="' + pts.join(' ') + '" class="chart-line" vector-effect="non-scaling-stroke"></polyline>' +
            (average > 0 ? '<line x1="0" y1="' + avgY + '" x2="100" y2="' + avgY + '" class="chart-avg" vector-effect="non-scaling-stroke"></line>' : '') +
            '</svg>' +
            (best.value > 0 ? '<span class="chart-dot" style="left:' + ((bestIndex / Math.max(1, n - 1)) * 100) + '%;top:' + (100 - (best.value / max) * 100) + '%" aria-hidden="true"></span>' : '') +
            '</div></div>' +
            '<div class="chart-x" aria-hidden="true">' + xLabels.map(function (l) { return '<span>' + esc(l) + '</span>'; }).join('') + '</div>' +
            '<div class="chart-legend"><span><i class="legend-line"></i>Omzet bersih per hari</span><span><i class="legend-dash"></i>Rata-rata ' + rpShort(average) + '</span></div>' +
            '</figure>';
    }

    function splitBar(parts) {
        var total = parts.reduce(function (a, p) { return a + p.value; }, 0);
        if (!total) return '<p class="muted">Belum ada pembayaran tercatat di bulan ini.</p>';
        var tints = ['t1', 't2', 't3', 't4'];
        return '<div class="split"><div class="split-bar" role="img" aria-label="' + parts.map(function (p) { return p.label + ' ' + Math.round((p.value / total) * 100) + '%'; }).join(', ') + '">' +
            parts.map(function (p, i) { return '<span class="' + tints[i % 4] + '" style="width:' + ((p.value / total) * 100) + '%"></span>'; }).join('') +
            '</div><ul class="split-legend">' +
            parts.map(function (p, i) {
                return '<li><i class="' + tints[i % 4] + '" aria-hidden="true"></i><span class="split-name">' + esc(p.label) + '</span><span class="split-value">' + Math.round((p.value / total) * 100) + '%</span><span class="split-note">' + rp(p.value) + '</span></li>';
            }).join('') + '</ul></div>';
    }

    function barRow(label, value, max, note) {
        var width = Math.max(2, Math.min(100, max ? (value / max) * 100 : 0));
        return '<div class="bar"><div class="bar-top"><span class="bar-label">' + esc(label) + '</span><span class="bar-value">' + rpShort(value) + '</span></div><div class="bar-track"><div class="bar-fill" style="width:' + width + '%"></div></div>' + (note ? '<span class="bar-note">' + esc(note) + '</span>' : '') + '</div>';
    }

    function meter(label, target, real) {
        var capaian = target ? real / target : 0;
        var width = Math.min(100, Math.max(0, capaian * 100));
        return '<div class="meter"><div class="meter-top"><span class="meter-label">' + esc(label) + '</span><span class="meter-value">' + rpShort(real) + '</span></div><div class="meter-track"><div class="meter-fill" style="width:' + width + '%"></div></div><div class="meter-note">Target ' + rpShort(target) + ' · capaian ' + Math.round(capaian * 100) + '%</div></div>';
    }

    function art(kind) {
        var labels = { hero: 'Ilustrasi cangkir kopi', kopi: 'Ilustrasi kopi seduh', roti: 'Ilustrasi roti dan dessert', meja: 'Ilustrasi meja kerja', ruang: 'Ilustrasi ruang utama' };
        var head = '<svg viewBox="0 0 120 120" role="img" aria-label="' + labels[kind] + '" class="art art--' + kind + '">';
        if (kind === 'hero') {
            return head + '<defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#2f7d6b" stop-opacity="0.22"></stop><stop offset="100%" stop-color="#2f7d6b" stop-opacity="0.04"></stop></linearGradient></defs>' +
                '<rect width="120" height="120" rx="18" fill="url(#g1)"></rect><circle cx="88" cy="26" r="16" fill="none" stroke="#2f7d6b" stroke-width="1.4" opacity="0.5"></circle>' +
                '<path d="M30 58h44v18a16 16 0 0 1-16 16H46a16 16 0 0 1-16-16z" fill="none" stroke="#2b2320" stroke-width="1.8"></path>' +
                '<path d="M74 62h7a8 8 0 0 1 0 16h-7" fill="none" stroke="#2b2320" stroke-width="1.8"></path>' +
                '<path d="M30 96h48" stroke="#2b2320" stroke-width="1.8" stroke-linecap="round"></path>' +
                '<path d="M44 46c0-5 6-5 6-10M56 44c0-6 6-6 6-11" fill="none" stroke="#2f7d6b" stroke-width="1.6" stroke-linecap="round"></path></svg>';
        }
        var inner = '';
        if (kind === 'kopi') inner = '<path d="M40 50h34v16a14 14 0 0 1-14 14h-6a14 14 0 0 1-14-14z" fill="none" stroke="#2b2320" stroke-width="1.8"></path><path d="M74 54h6a7 7 0 0 1 0 14h-6" fill="none" stroke="#2b2320" stroke-width="1.8"></path><path d="M40 88h40" stroke="#2b2320" stroke-width="1.8" stroke-linecap="round"></path><ellipse cx="60" cy="92" rx="26" ry="4" fill="#2b2320" opacity="0.07"></ellipse>';
        if (kind === 'roti') inner = '<path d="M32 74c0-16 12-26 28-26s28 10 28 26z" fill="none" stroke="#2b2320" stroke-width="1.8"></path><path d="M32 74h56" stroke="#2b2320" stroke-width="1.8" stroke-linecap="round"></path><path d="M48 58l6 10M60 54l6 12M72 58l-6 10" stroke="#2f7d6b" stroke-width="1.4" stroke-linecap="round"></path>';
        if (kind === 'meja') inner = '<path d="M26 58h68" stroke="#2b2320" stroke-width="1.8" stroke-linecap="round"></path><path d="M34 58v34M86 58v34" stroke="#2b2320" stroke-width="1.8" stroke-linecap="round"></path><rect x="50" y="40" width="22" height="18" rx="2" fill="none" stroke="#2f7d6b" stroke-width="1.6"></rect>';
        if (kind === 'ruang') inner = '<path d="M60 34v54" stroke="#2b2320" stroke-width="1.8" stroke-linecap="round"></path><path d="M60 62c-14 0-20-10-20-22 12 0 20 8 20 22z" fill="none" stroke="#2f7d6b" stroke-width="1.6"></path><path d="M60 62c14 0 20-10 20-22-12 0-20 8-20 22z" fill="none" stroke="#2f7d6b" stroke-width="1.6"></path><path d="M44 88h32" stroke="#2f7d6b" stroke-width="1.8" stroke-linecap="round"></path>';
        return head + '<rect width="120" height="120" rx="14" fill="#2f7d6b" opacity="0.08"></rect>' + inner + '</svg>';
    }

    /* ---------------- aset (data URI dari assets/foto.js + assets/video.js) ---------------- */
    var ASET = window.KF_ASET || {};

    /* ---------------- keadaan form ---------------- */
    var draft = { d: '', trx: 0, makan: 0, minum: 0, snack: 0, diskon: 0, tunai: 0, qris: 0, kartu: 0, online: 0 };
    var expDraft = { id: '', d: '', cat: '', amount: 0, note: '' };
    var notice = '';
    var noticeTone = '';
    var menuFilter = 'Semua';
    var menuShowAll = false;
    var kategoriText = '';

    function resetDraftDate() {
        draft.d = todayISO().slice(0, 7) === month ? todayISO() : month + '-01';
    }
    function resetExpDraft() {
        expDraft = { id: '', d: '', cat: cfg.kategori[0] || KATEGORI_BAHAN, amount: 0, note: '' };
    }
    function setNotice(text, tone) { notice = text || ''; noticeTone = tone || ''; }

    function jamShort() {
        var times = String(cfg.jam || '').match(/\d{1,2}[.:]\d{2}/g);
        if (times && times.length >= 2) return times[0] + '-' + times[1];
        return String(cfg.jam || '').replace('Setiap hari, ', '');
    }

    /* ---------------- beranda ---------------- */
    function viewBeranda() {
        var data = monthData(month);
        var r = monthReport(data, cfg);
        var kats = ['Semua'];
        cfg.menu.forEach(function (m) { if (kats.indexOf(m.kat) < 0) kats.push(m.kat); });
        var filtered = menuFilter === 'Semua' ? cfg.menu : cfg.menu.filter(function (m) { return m.kat === menuFilter; });
        var tampil = (menuShowAll || menuFilter !== 'Semua') ? filtered : filtered.slice(0, 6);
        var wa = 'https://wa.me/' + String(cfg.telp || '').replace(/[^\d]/g, '').replace(/^0/, '62');
        var maps = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Gustoo Coffee ' + (cfg.alamat || ''));
        var ig = 'https://instagram.com/' + String(cfg.ig || '').replace(/^@/, '');

        var hero = '<section class="hero2">' +
            '<video class="hero2-video" autoplay muted loop playsinline preload="metadata" poster="' + (ASET.hero || '') + '" aria-hidden="true" tabindex="-1">' +
            '<source src="' + (ASET.video || '') + '" type="video/mp4"></video>' +
            '<img class="hero2-foto-m" src="' + (ASET.heroM || ASET.hero || '') + '" width="759" height="1012" alt="Suasana ruang Gustoo Coffee" aria-hidden="true">' +
            '<div class="hero2-veil"></div>' +
            '<div class="hero2-inner">' +
            '<p class="hero2-eyebrow">Kuta, Bali \u00b7 ' + esc(cfg.jam) + '</p>' +
            '<h1 class="hero2-title">' + esc(cfg.nama) + '</h1>' +
            '<p class="hero2-tag hero2-tag--lead">' + esc(cfg.tagline) + '</p>' +
            '<p class="hero2-tag">Tempat menikmati kopi nikmat, makanan lezat, dan suasana yang nyaman di Kuta, Bali.</p>' +
            '<div class="hero2-actions"><button type="button" class="btn btn-light" data-act="scroll-menu">Lihat menu</button>' +
            (masuk ? '<a class="btn btn-ghost" href="#/catat">Catat penjualan</a>' : '<a class="btn btn-ghost" href="#/masuk">Masuk pemilik</a>') + '</div>' +
            '</div>' +
            '<dl class="hero2-facts"><div><dt>Buka</dt><dd>' + esc(cfg.jam) + '</dd></div>' +
            '<div><dt>Lokasi</dt><dd>' + esc(cfg.alamat) + '</dd></div>' +
            '<div><dt>Kontak</dt><dd>' + esc(cfg.telp) + '</dd></div></dl>' +
            '</section>';

        var fitur = '<section class="section fitur-section"><div class="fitur">' +
            [['Kopi Berkualitas', 'Biji kopi pilihan yang diracik dengan penuh keahlian untuk cita rasa terbaik di setiap cangkir.'],
             ['Makanan Lezat', 'Pilihan makanan dan camilan yang pas menemani waktu ngopi, dari sarapan sampai tengah malam.'],
             ['Tempat Nyaman', 'Ruang hangat untuk bersantai, bekerja, bertemu, atau sekadar menikmati waktu.'],
             ['WiFi Gratis', 'Tetap terhubung dengan WiFi gratis sambil menikmati kopi dan suasana.']].map(function (f, i) {
                return '<article class="fitur-card"><span class="fitur-num">0' + (i + 1) + '</span><h3 class="fitur-title">' + f[0] + '</h3><p class="fitur-text">' + f[1] + '</p></article>';
            }).join('') + '</div></section>';

        var menuHtml = '<section class="section" id="menu"><p class="eyebrow">Menu</p><h2 class="h2">Sesuatu yang Lezat untuk Setiap Suasana.</h2>' +
            '<p class="body">Mulai dari kopi yang diracik dengan penuh keahlian sampai makanan lezat dan minuman non-kopi yang menyegarkan, selalu ada pilihan untukmu di ' + esc(cfg.nama) + '.</p>' +
            '<div class="chips">' + kats.map(function (k) {
                return '<button type="button" class="chip' + (k === menuFilter ? ' chip--on' : '') + '" data-act="menu-filter" data-v="' + esc(k) + '">' + esc(k) + '</button>';
            }).join('') + '</div>' +
            '<div class="menu-list">' + tampil.map(function (m, i) {
                return '<div class="menu-item"><div class="menu-main"><span class="menu-name">' + esc(m.nama) + '</span><span class="menu-cat">' + esc(m.kat) + (i < 3 && menuFilter === 'Semua' ? ' \u00b7 favorit' : '') + '</span></div><span class="menu-price">' + rp(m.harga) + '</span></div>';
            }).join('') + '</div>' +
            (filtered.length > tampil.length ? '<div class="more"><button type="button" class="link-btn" data-act="menu-all">Tampilkan semua ' + filtered.length + ' menu</button></div>' : '') +
            '<p class="note">Daftar menu di halaman ini masih contoh. Menu dan harga asli menyusul dari cafe.</p>' +
            '<div class="menu-foto-blok">' +
            '<p class="menu-foto-cap">Foto suasana dan menu di ' + esc(cfg.nama) + '</p>' +
            '<div class="menu-foto">' +
            '<img src="' + (ASET.menu1 || '') + '" alt="Minuman matcha Gustoo Coffee" loading="lazy">' +
            '<img src="' + (ASET.menu2 || '') + '" alt="Minuman strawberry Gustoo Coffee" loading="lazy">' +
            '<img src="' + (ASET.menu3 || '') + '" alt="Makanan di Gustoo Coffee" loading="lazy">' +
            '<img src="' + (ASET.ig || '') + '" alt="Detail suasana di Gustoo Coffee" loading="lazy">' +
            '</div></div></section>';

        var band = '<section class="band"><img src="' + (ASET.band || '') + '" width="1400" height="600" alt="Suasana ruang Gustoo Coffee" loading="lazy" decoding="async">' +
            '<p class="band-cap">Kopi nikmat, makanan lezat, dibuat untuk dinikmati sesuai selera Anda.</p></section>';

        var tentang = '<section class="section" id="tentang"><div class="split2">' +
            '<figure class="split2-media"><img src="' + (ASET.tentang || '') + '" width="800" height="960" alt="Secangkir kopi di meja kayu" loading="lazy" decoding="async"></figure>' +
            '<div class="split2-body"><p class="eyebrow">Tentang ' + esc(cfg.nama) + '</p>' +
            '<h2 class="h2">Berakar pada Tradisi, Tergerak oleh Eksplorasi.</h2>' +
            '<p class="body">' + esc(cfg.tentang) + '</p>' +
            '<p class="about-quote">A Legacy of Coffee, Crafted for Today.</p>' +
            '<div class="facts"><div class="fact"><span class="fact-label">Berdiri</span><span class="fact-value">Kuta, Bali</span></div>' +
            '<div class="fact"><span class="fact-label">Buka</span><span class="fact-value">' + esc(cfg.jam) + '</span></div>' +
            '<div class="fact"><span class="fact-label">Instagram</span><span class="fact-value">' + esc(cfg.ig) + '</span></div></div>' +
            '</div></div></section>';

        var lokasi = '<section class="section" id="lokasi"><p class="eyebrow">Lokasi</p><h2 class="h2">Temukan Kami di Kuta, Bali.</h2>' +
            '<p class="body">Kopi nikmat, makanan lezat, dan suasana yang menyenangkan menanti Anda di jantung Kuta, Bali.</p>' +
            '<div class="mapa"><iframe src="https://maps.google.com/maps?q=' + encodeURIComponent('Gustoo Coffee Kuta Bali') + '&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Peta lokasi Gustoo Coffee di Kuta, Bali"></iframe></div>' +
            '<div class="lokasi-grid"><div class="card"><span class="card-label">Lokasi</span><span class="card-value card-value--big">' + esc(cfg.alamat) + '</span>' +
            '<a class="btn btn-small" href="' + esc(maps) + '" target="_blank" rel="noopener">Petunjuk arah</a></div>' +
            '<div class="card"><span class="card-label">Jam buka</span><span class="card-value card-value--big">' + esc(cfg.jam) + '</span>' +
            '<a class="btn btn-small" href="' + esc(wa) + '" target="_blank" rel="noopener">Chat WhatsApp</a></div></div></section>';

        var igStrip = '<section class="ig-strip"><p class="ig-handle">' + esc(cfg.ig) + '</p>' +
            '<p class="ig-tag">Good Coffee, Good Vibes, Good Day.</p>' +
            '<p class="ig-meta">' + esc(cfg.alamat) + ' \u00b7 ' + esc(cfg.jam) + ' \u00b7 ' + esc(cfg.telp) + '</p>' +
            '<a class="btn btn-small" href="' + esc(ig) + '" target="_blank" rel="noopener">Buka Instagram</a></section>';

        var owner = masuk
            ? '<section class="owner"><div><p class="eyebrow">Area pemilik</p><h2 class="h2 h2--tight">Catatan keuangan cafe</h2>' +
                '<p class="body">Penjualan harian dan pengeluaran diinput di halaman Catat. HPP, laba, dan kas dihitung otomatis di halaman Laporan.</p>' +
                '<p class="owner-sum">' + esc(monthLabel(month)) + ' \u00b7 omzet bersih ' + rpShort(r.bersih) + ' \u00b7 laba bersih ' + rpShort(r.labaBersih) + ' \u00b7 ' + r.hari + ' hari tercatat</p></div>' +
                '<div class="owner-actions"><a class="btn btn-primary" href="#/catat">Catat penjualan</a><a class="btn" href="#/laporan">Lihat laporan</a><a class="btn" href="#/pengaturan">Pengaturan</a></div></section>'
            : '<section class="owner"><div><p class="eyebrow">Area pemilik</p><h2 class="h2 h2--tight">Catatan keuangan cafe</h2>' +
                '<p class="body">Pencatatan penjualan harian, pengeluaran, dan laporan keuangan ada di balik PIN pemilik. Tamu cukup melihat profil dan menu di halaman ini.</p></div>' +
                '<div class="owner-actions"><a class="btn btn-primary" href="#/masuk">Masuk pemilik</a></div></section>';

        return hero + fitur + menuHtml + band + tentang + lokasi + igStrip + owner;
    }

    /* ---------------- login pemilik ---------------- */
    function viewLogin() {
        return '<section class="login"><div class="login-card">' +
            '<p class="eyebrow">Area pemilik</p>' +
            '<h1 class="h2">Masuk untuk membuka catatan keuangan</h1>' +
            '<p class="body">Halaman Catat, Laporan, dan Pengaturan hanya untuk pemilik cafe. Masukkan PIN pemilik.</p>' +
            '<div class="login-form">' +
            '<label class="field"><span class="field-label">PIN pemilik</span><input class="input" type="password" inputmode="numeric" data-form="login" data-k="pin" autocomplete="current-password" placeholder="PIN"></label>' +
            '<button type="button" class="btn btn-primary" data-act="masuk">Masuk</button>' +
            '</div>' +
            (notice ? '<p class="notice notice--' + esc(noticeTone || 'warn') + '" role="alert">' + esc(notice) + '</p>' : '') +
            '<p class="note">PIN awal <strong>1234</strong>. Ganti setelah masuk di halaman Pengaturan.</p>' +
            '<p class="note note--warn">Halaman ini hanya menghalangi tampilan, bukan mengamankan data. Situs ini statis: kode dan PIN tersimpan di browser, orang yang paham teknis bisa membukanya. Jangan taruh data yang benar-benar rahasia di sini.</p>' +
            '<p class="note"><a href="#/">Kembali ke beranda</a></p>' +
            '</div></section>';
    }

    /* ---------------- catat ---------------- */
    function viewCatat() {
        var data = monthData(month);
        var r = monthReport(data, cfg);
        var d = { d: draft.d || month + '-01', trx: draft.trx, makan: draft.makan, minum: draft.minum, snack: draft.snack, diskon: draft.diskon, tunai: draft.tunai, qris: draft.qris, kartu: draft.kartu, online: draft.online };
        var t = saleTotals(d, cfg.targetHpp);
        var exp = { d: expDraft.d || draft.d || month + '-01', cat: expDraft.cat || cfg.kategori[0] || KATEGORI_BAHAN, amount: expDraft.amount, note: expDraft.note };

        var head = groupHead('Pencatatan') + monthPicker();
        var kpis = '<div class="kpis">' + kpi('Omzet bersih bulan ini', rpShort(r.bersih), r.hari + ' hari tercatat', true) + kpi('Laba bersih', rpShort(r.labaBersih), 'Margin ' + pct(r.marginBersih), true) + kpi('Beban', rpShort(r.beban), data.e.length + ' catatan') + '</div>';
        var saved = '<p class="saved' + (storageOK ? '' : ' saved--warn') + '" role="status">' + (storageOK ? 'Tersimpan otomatis di browser ini.' : 'Tidak tersimpan: browser menolak penyimpanan. Data hanya bertahan selama halaman terbuka.') + '</p>';

        var formSale = '<div class="panel"><h3 class="panel-title">Penjualan harian</h3><div class="grid">' +
            '<label class="field"><span class="field-label">Tanggal</span><input class="input" type="date" data-form="sale" data-k="d" value="' + esc(d.d) + '"></label>' +
            textField('sale', 'trx', 'Jumlah transaksi', numText(d.trx), { inputmode: 'numeric', placeholder: '0' }) +
            moneyField('sale', 'makan', 'Omzet makanan', d.makan) + moneyField('sale', 'minum', 'Omzet minuman', d.minum) + moneyField('sale', 'snack', 'Omzet snack & dessert', d.snack) +
            moneyField('sale', 'diskon', 'Diskon & promo', d.diskon) + moneyField('sale', 'tunai', 'Bayar tunai', d.tunai) + moneyField('sale', 'qris', 'QRIS', d.qris) +
            moneyField('sale', 'kartu', 'Kartu debit/kredit', d.kartu) + moneyField('sale', 'online', 'Online (GoFood, Grab)', d.online) + '</div>' +
            '<div class="summary" id="sale-summary">' + summaryLines(d) + '</div>' +
            '<div id="sale-fill">' + (t.selisih !== 0 && t.bersih > 0 ? '<button type="button" class="link-btn" data-act="fill-tunai">Isi tunai otomatis supaya selisih 0</button>' : '') + '</div>' +
            '<div class="actions"><button type="button" class="btn btn-primary" data-act="save-sale">Simpan penjualan</button></div></div>';

        var formExp = '<div class="panel"><h3 class="panel-title">Pengeluaran</h3><div class="grid">' +
            '<label class="field"><span class="field-label">Tanggal</span><input class="input" type="date" data-form="exp" data-k="d" value="' + esc(exp.d) + '"></label>' +
            moneyField('exp', 'amount', 'Jumlah', exp.amount) +
            textField('exp', 'note', 'Keterangan', exp.note, { placeholder: 'misal belanja bahan minggu 1' }) + '</div>' +
            '<div class="field"><span class="field-label">Kategori</span><div class="chips" role="group" aria-label="Kategori">' +
            cfg.kategori.map(function (k) { return '<button type="button" class="chip' + (k === exp.cat ? ' chip--on' : '') + '" data-act="pick-cat" data-v="' + esc(k) + '">' + esc(k) + '</button>'; }).join('') +
            '</div></div><div class="actions"><button type="button" class="btn btn-primary" data-act="save-exp">Simpan pengeluaran</button></div></div>';

        var noticeHtml = notice ? '<p class="notice notice--' + esc(noticeTone || 'ok') + '" role="status">' + esc(notice) + '</p>' : '';

        var sales = data.s.slice().sort(function (a, b) { return b.d.localeCompare(a.d); });
        var exps = data.e.slice().sort(function (a, b) { return b.d.localeCompare(a.d); });
        var listSale = '<h3 class="panel-title">Penjualan tersimpan</h3>' + (sales.length === 0 ? '<p class="muted">Belum ada penjualan di bulan ini.</p>' :
            '<div class="list">' + sales.map(function (row) {
                var tt = saleTotals(row, cfg.targetHpp);
                return '<div class="row"><div class="row-main"><span class="row-title">' + dayLabel(row.d) + '</span><span class="row-detail">' + row.trx + ' transaksi · ' + rp(tt.bersih) + ' bersih</span></div><span class="row-value">' + rpShort(tt.labaKotor) + '</span><button type="button" class="row-del" data-act="del-sale" data-d="' + esc(row.d) + '" aria-label="Hapus penjualan ' + dayLabel(row.d) + '">Hapus</button></div>';
            }).join('') + '</div>');
        var listExp = '<h3 class="panel-title">Pengeluaran tersimpan</h3>' + (exps.length === 0 ? '<p class="muted">Belum ada pengeluaran di bulan ini.</p>' :
            '<div class="list">' + exps.map(function (row) {
                return '<div class="row"><div class="row-main"><span class="row-title">' + esc(row.cat) + '</span><span class="row-detail">' + dayLabel(row.d) + (row.note ? ' · ' + esc(row.note) : '') + '</span></div><span class="row-value">' + rp(row.amount) + '</span><button type="button" class="row-del" data-act="del-exp" data-id="' + esc(row.id) + '" aria-label="Hapus pengeluaran ' + esc(row.cat) + '">Hapus</button></div>';
            }).join('') + '</div>');

        return head + kpis + saved + formSale + formExp + noticeHtml + '<section class="section">' + groupHead('Catatan ' + monthLabel(month)) + listSale + listExp + '</section>';
    }

    function summaryLines(d) {
        var t = saleTotals(d, cfg.targetHpp);
        return line('Omzet kotor', rp(t.kotor)) + line('Omzet bersih', rp(t.bersih), '', true) +
            line('HPP perkiraan (' + pct(cfg.targetHpp, 0) + ' dari omzet bersih)', rp(t.hpp)) + line('Laba kotor', rp(t.labaKotor), '', true) +
            line('Total pembayaran', rp(t.bayar)) + line('Selisih kas', rp(t.selisih), t.selisih === 0 ? 'Cocok' : 'Tunai dan pembayaran lain belum sama dengan omzet bersih');
    }

    function updateSaleSummary() {
        var box = document.getElementById('sale-summary');
        var fill = document.getElementById('sale-fill');
        if (!box) return;
        var d = { makan: draft.makan, minum: draft.minum, snack: draft.snack, diskon: draft.diskon, tunai: draft.tunai, qris: draft.qris, kartu: draft.kartu, online: draft.online };
        var t = saleTotals(d, cfg.targetHpp);
        box.innerHTML = summaryLines(d);
        if (fill) fill.innerHTML = (t.selisih !== 0 && t.bersih > 0) ? '<button type="button" class="link-btn" data-act="fill-tunai">Isi tunai otomatis supaya selisih 0</button>' : '';
    }

    /* ---------------- laporan ---------------- */
    function viewLaporan() {
        var data = monthData(month);
        var r = monthReport(data, cfg);
        var head = groupHead('Laporan') + monthPicker();
        if (!data.s.length && !data.e.length) {
            return head + '<div class="callout"><strong>Belum ada data bulan ini.</strong><p>Buka halaman Catat untuk mengisi penjualan dan pengeluaran ' + esc(monthLabel(month)) + ', atau isi data contoh dari halaman Pengaturan.</p></div>';
        }
        var saldoAwal = cfg.saldoKas + cfg.saldoBank;
        var saldoAkhir = saldoAwal + r.bayar - r.kasKeluar;
        var points = data.s.slice().sort(function (a, b) { return a.d.localeCompare(b.d); }).map(function (s) { return { label: dayLabel(s.d), value: saleTotals(s, cfg.targetHpp).bersih }; });
        var maxBeban = Math.max.apply(null, [1].concat(r.perKategori.map(function (k) { return k[1]; })));

        var kpis = '<div class="kpis">' +
            kpi('Omzet bersih', rpShort(r.bersih), r.hari + ' hari · ' + r.trx + ' transaksi', true) +
            kpi('Laba kotor', rpShort(r.labaKotor), 'Margin ' + pct(r.marginKotor, 0) + ' · food cost ' + pct(r.foodCost, 0)) +
            kpi('Laba bersih', rpShort(r.labaBersih), 'Margin ' + pct(r.marginBersih), true) +
            kpi('Beban', rpShort(r.beban), data.e.length + ' catatan') +
            kpi('Rata-rata transaksi', rpShort(r.rataTransaksi), 'Omzet bersih dibagi transaksi') +
            kpi('Kas akhir', rpShort(saldoAkhir), 'Saldo awal + masuk - keluar') + '</div>';

        var labaRugi = '<div class="panel"><h3 class="panel-title">Laba rugi ' + esc(monthLabel(month)) + '</h3><div class="summary">' +
            line('Omzet kotor', rp(r.kotor), 'Makanan, minuman, snack') +
            line('Diskon & promo', r.diskon ? '-' + rp(r.diskon) : rp(0)) +
            line('Omzet bersih', rp(r.bersih), '', true) +
            line(cfg.hppMode === 'riil' ? 'HPP dari belanja bahan baku' : 'HPP (' + pct(cfg.targetHpp, 0) + ' dari omzet bersih)', r.hpp ? '-' + rp(r.hpp) : rp(0), pct(r.foodCost) + ' dari omzet bersih' + (cfg.hppMode === 'riil' ? ' · dari catatan pengeluaran bahan baku' : ' · perkiraan dari target')) +
            line('Laba kotor', rp(r.labaKotor), '', true) +
            line('Total beban', r.beban ? '-' + rp(r.beban) : rp(0), pct(r.bersih ? r.beban / r.bersih : 0) + ' dari omzet bersih') +
            line('Laba bersih', rp(r.labaBersih), 'Margin ' + pct(r.marginBersih), true) + '</div></div>';

        var kas = '<section class="section">' + groupHead('Kas') + '<div class="rows">' +
            line('Kas masuk dari penjualan', rp(r.bayar), 'Tunai, QRIS, kartu, online') +
            line('Kas keluar untuk pengeluaran', r.kasKeluar ? '-' + rp(r.kasKeluar) : rp(0), 'Termasuk belanja bahan baku ' + rp(r.bahanBaku)) +
            line('Saldo awal', rp(saldoAwal), 'Dari halaman Pengaturan') +
            line('Saldo akhir', rp(saldoAkhir), '', true) + '</div></section>';

        var bayar = '<section class="section">' + groupHead('Pembayaran') + splitBar([
            { label: 'Tunai', value: r.tunai }, { label: 'QRIS', value: r.qris }, { label: 'Kartu', value: r.kartu }, { label: 'Online', value: r.online }
        ]) + '</section>';

        var beban = '<section class="section">' + groupHead('Beban per pos') + (r.perKategori.length === 0 ? '<p class="muted">Belum ada pengeluaran di bulan ini.</p>' :
            r.perKategori.map(function (k) { return barRow(k[0], k[1], maxBeban, pct(r.beban ? k[1] / r.beban : 0, 0) + ' dari total beban'); }).join('')) + '</section>';

        var target = '<section class="section">' + groupHead('Target tahunan') + meter('Omzet setahun', TARGET_TAHUN.omzet, r.bersih) + meter('Laba bersih setahun', TARGET_TAHUN.laba, r.labaBersih) +
            '<p class="note">Angka capaian memakai realisasi bulan ini saja, dibandingkan target setahun.</p></section>';

        var ekspor = '<section class="section">' + groupHead('Ekspor &amp; cetak') +
            '<p class="body">Unduh catatan ' + esc(monthLabel(month)) + ' sebagai CSV untuk dibuka di Excel atau Google Sheets, atau cetak/simpan sebagai PDF lewat dialog cetak browser.</p>' +
            '<div class="actions"><button type="button" class="btn btn-primary" data-act="csv">Unduh CSV ' + esc(monthLabel(month)) + '</button><button type="button" class="btn" data-act="print">Cetak / simpan PDF</button></div>' +
            '<details class="details"><summary>Lihat isi CSV</summary><pre class="pre">' + esc(toCSV(data, cfg.targetHpp)) + '</pre></details></section>';

        return head + kpis + dailyChart(points, r.hari ? r.bersih / r.hari : 0) +
            '<p class="note">Omzet bersih per hari setelah diskon. Garis putus-putus adalah rata-rata harian bulan ini.</p>' +
            labaRugi + kas + bayar + beban + target + ekspor;
    }

    /* ---------------- pengaturan ---------------- */
    function viewPengaturan() {
        var data = monthData(month);
        if (kategoriText === '') kategoriText = cfg.kategori.join('\n');
        var identitas = '<section class="section">' + groupHead('Identitas cafe') + '<div class="grid">' +
            textField('cfg', 'nama', 'Nama cafe', cfg.nama) +
            textField('cfg', 'tagline', 'Tagline', cfg.tagline) +
            textField('cfg', 'alamat', 'Alamat', cfg.alamat) +
            textField('cfg', 'telp', 'Telepon / WhatsApp', cfg.telp) +
            textField('cfg', 'jam', 'Jam buka', cfg.jam) +
            textField('cfg', 'ig', 'Instagram', cfg.ig) + '</div>' +
            '<p class="saved' + (storageOK ? '' : ' saved--warn') + '">' + (storageOK ? 'Perubahan langsung tersimpan di browser ini.' : 'Tidak tersimpan: browser menolak penyimpanan.') + '</p></section>';

        var angka = '<section class="section">' + groupHead('Angka dasar') + '<div class="grid">' +
            textField('cfg', 'targetHpp', 'Target HPP (% dari omzet bersih)', String(Math.round(cfg.targetHpp * 1000) / 10), { inputmode: 'decimal', hint: 'Contoh: 35 artinya HPP 35% dari omzet bersih.' }) +
            '<div class="field"><span class="field-label">Cara hitung HPP</span><div class="chips">' +
            '<button type="button" class="chip' + (cfg.hppMode === 'persen' ? ' chip--on' : '') + '" data-act="hpp-mode" data-v="persen">Persen dari omzet (' + pct(cfg.targetHpp, 0) + ')</button>' +
            '<button type="button" class="chip' + (cfg.hppMode === 'riil' ? ' chip--on' : '') + '" data-act="hpp-mode" data-v="riil">Belanja bahan baku tercatat</button></div>' +
            '<span class="field-hint">Pengeluaran berkategori Bahan baku selalu masuk HPP, tidak dihitung dua kali sebagai beban.</span></div>' +
            moneyField('cfg', 'saldoKas', 'Saldo kas awal', cfg.saldoKas) +
            moneyField('cfg', 'saldoBank', 'Saldo bank awal', cfg.saldoBank) + '</div></section>';

        var tentang = '<section class="section">' + groupHead('Tentang cafe') +
            '<label class="field"><span class="field-label">Teks "Tentang" di beranda</span><textarea class="input textarea" rows="4" data-form="cfg" data-k="tentang">' + esc(cfg.tentang) + '</textarea></label></section>';

        var menu = '<section class="section">' + groupHead('Menu') +
            '<label class="field"><span class="field-label">Satu menu per baris: Nama | Harga | Kategori</span><textarea class="input textarea" rows="10" data-form="menu" data-k="menu">' + esc(menuText(cfg.menu)) + '</textarea>' +
            '<span class="field-hint">Tiga menu teratas tampil sebagai favorit di beranda. Kategori yang dipakai: Makanan, Minuman, Snack &amp; Dessert.</span></label>' +
            '<p class="muted" id="menu-count">' + cfg.menu.length + ' menu tersimpan.</p></section>';

        var kategori = '<section class="section">' + groupHead('Kategori pengeluaran') +
            '<label class="field"><span class="field-label">Satu kategori per baris</span><textarea class="input textarea" rows="8" data-form="kategori" data-k="kategori">' + esc(kategoriText) + '</textarea></label>' +
            '<div class="actions"><button type="button" class="btn" data-act="save-kategori">Simpan kategori</button></div></section>';

        var bulan = '<section class="section">' + groupHead('Data bulan') + monthPicker() +
            '<p class="muted">' + esc(monthLabel(month)) + ': ' + data.s.length + ' catatan penjualan, ' + data.e.length + ' pengeluaran. ' +
            (months.indexOf(month) >= 0 ? 'Sudah pernah disimpan di perangkat ini.' : 'Belum ada data tersimpan.') + '</p>' +
            '<div class="actions actions--wrap"><button type="button" class="btn" data-act="contoh">Isi data contoh bulan ini</button><button type="button" class="btn btn-ghost" data-act="kosongkan">Kosongkan bulan ini</button></div>' +
            '<div class="callout callout--warn"><strong>Hati-hati.</strong><p>Isi data contoh menimpa catatan bulan ini. Kosongkan bulan ini menghapus semua penjualan dan pengeluaran bulan itu dan tidak bisa dibatalkan.</p></div></section>';

        var akses = '<section class="section">' + groupHead('Akses pemilik') +
            '<div class="grid">' + textField('cfg', 'pin', 'PIN pemilik', cfg.pin, { inputmode: 'numeric', hint: 'Dipakai untuk membuka Catat, Laporan, dan Pengaturan. Ini penghalang tampilan, bukan pengaman data: kode dan PIN tersimpan di browser.' }) + '</div>' +
            '<div class="actions"><button type="button" class="btn btn-ghost" data-act="keluar">Keluar dari mode pemilik</button></div></section>';

        var cadangan = '<section class="section">' + groupHead('Cadangan data') +
            '<p class="body">Data tersimpan hanya di browser ini. Unduh cadangan supaya aman kalau cache browser dibersihkan atau kamu pindah perangkat.</p>' +
            '<div class="actions actions--wrap"><button type="button" class="btn" data-act="backup">Unduh cadangan (JSON)</button>' +
            '<label class="btn btn-file">Pulihkan dari file<input type="file" accept="application/json,.json" data-form="restore" hidden></label>' +
            '<button type="button" class="btn btn-ghost" data-act="hapus-semua">Hapus semua data</button></div>' +
            '<p class="muted" id="backup-note">Cadangan berisi pengaturan cafe dan semua catatan bulan yang tersimpan.</p></section>';

        return identitas + angka + tentang + menu + kategori + akses + bulan + cadangan;
    }

    /* ---------------- aksi ---------------- */
    function slug(text) {
        return String(text || 'cafe').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'cafe';
    }

    function download(filename, text, mime) {
        try {
            var blob = new Blob([text], { type: mime || 'text/plain;charset=utf-8' });
            var url = URL.createObjectURL(blob);
            var a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
        } catch (err) {
            setNotice('Unduhan gagal di browser ini. Salin isi CSV dari bagian "Lihat isi CSV".', 'warn');
            render();
        }
    }

    function saveSale() {
        var d = draft.d;
        if (!d) { setNotice('Isi tanggal dulu.', 'warn'); return render(); }
        if (!draft.makan && !draft.minum && !draft.snack) { setNotice('Isi minimal satu omzet kategori.', 'warn'); return render(); }
        var target = d.slice(0, 7);
        var data = monthData(target);
        var others = data.s.filter(function (row) { return row.d !== d; });
        var replaced = others.length !== data.s.length;
        var row = { d: d, trx: draft.trx, makan: draft.makan, minum: draft.minum, snack: draft.snack, diskon: draft.diskon, tunai: draft.tunai, qris: draft.qris, kartu: draft.kartu, online: draft.online };
        var next = { s: others.concat([row]).sort(function (a, b) { return a.d.localeCompare(b.d); }), e: data.e };
        if (saveMonth(target, next)) {
            setNotice((replaced ? 'Penjualan ' : 'Penjualan ') + dayLabel(d) + (replaced ? ' diperbarui.' : ' tersimpan.'), 'ok');
        } else {
            setNotice('Tidak tersimpan: browser menolak penyimpanan.', 'warn');
        }
        month = target;
        draft = { d: d, trx: 0, makan: 0, minum: 0, snack: 0, diskon: 0, tunai: 0, qris: 0, kartu: 0, online: 0 };
        expDraft.d = '';
        render();
    }

    function saveExpense() {
        if (!expDraft.amount) { setNotice('Isi jumlah pengeluaran dulu.', 'warn'); return render(); }
        var d = expDraft.d || draft.d || (month + '-01');
        var target = d.slice(0, 7);
        var data = monthData(target);
        var entry = { id: expDraft.id || ('e-' + Date.now()), d: d, cat: expDraft.cat || (cfg.kategori[0] || KATEGORI_BAHAN), amount: expDraft.amount, note: expDraft.note };
        var exists = data.e.some(function (row) { return row.id === entry.id; });
        var list = exists ? data.e.map(function (row) { return row.id === entry.id ? entry : row; }) : data.e.concat([entry]);
        var next = { s: data.s, e: list.sort(function (a, b) { return a.d.localeCompare(b.d); }) };
        if (saveMonth(target, next)) setNotice('Pengeluaran ' + rp(entry.amount) + ' tersimpan.', 'ok');
        else setNotice('Tidak tersimpan: browser menolak penyimpanan.', 'warn');
        month = target;
        var cat = entry.cat;
        resetExpDraft();
        expDraft.cat = cat;
        render();
    }

    function backupAll() {
        var payload = { app: 'kafe-senja-web', versi: 1, dibuat: new Date().toISOString(), cfg: cfg, bulan: {} };
        months.forEach(function (m) { payload.bulan[m] = monthData(m); });
        if (months.indexOf(month) < 0) payload.bulan[month] = monthData(month);
        download('cadangan-' + slug(cfg.nama) + '-' + todayISO() + '.json', JSON.stringify(payload, null, 2), 'application/json');
    }

    function restoreFile(file) {
        var reader = new FileReader();
        reader.onload = function () {
            try {
                var payload = JSON.parse(String(reader.result));
                if (!payload || !payload.cfg) throw new Error('format');
                cfg = Object.assign({}, DEFAULT_CONFIG, payload.cfg);
                saveCfg();
                var bulan = payload.bulan || {};
                Object.keys(bulan).forEach(function (m) {
                    if (bulan[m] && bulan[m].s && bulan[m].e) saveMonth(m, bulan[m]);
                });
                setNotice('Cadangan dipulihkan: ' + Object.keys(bulan).length + ' bulan.', 'ok');
            } catch (err) {
                setNotice('File cadangan tidak dikenali.', 'warn');
            }
            render();
        };
        reader.readAsText(file);
    }

    function onClick(event) {
        var btn = event.target.closest ? event.target.closest('[data-act]') : null;
        if (!btn) return;
        var act = btn.getAttribute('data-act');
        var v = btn.getAttribute('data-v');
        var data;

        if (act === 'prev-month' || act === 'next-month') {
            month = shiftMonth(month, act === 'prev-month' ? -1 : 1);
            resetDraftDate();
            notice = '';
            render();
            return;
        }
        if (act === 'scroll-menu') {
            var target = document.getElementById('menu');
            if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            return;
        }
        if (act === 'menu-filter') { menuFilter = v; menuShowAll = false; render(); return; }
        if (act === 'menu-all') { menuShowAll = true; render(); return; }
        if (act === 'save-sale') { saveSale(); return; }
        if (act === 'save-exp') { saveExpense(); return; }
        if (act === 'fill-tunai') {
            var t = saleTotals(draft, cfg.targetHpp);
            draft.tunai = Math.max(0, t.bersih - draft.qris - draft.kartu - draft.online);
            var input = document.querySelector('[data-form="sale"][data-k="tunai"]');
            if (input) input.value = numText(draft.tunai);
            updateSaleSummary();
            return;
        }
        if (act === 'pick-cat') { expDraft.cat = v; render(); return; }
        if (act === 'del-sale') {
            var d = btn.getAttribute('data-d');
            data = monthData(month);
            saveMonth(month, { s: data.s.filter(function (row) { return row.d !== d; }), e: data.e });
            setNotice('Penjualan ' + dayLabel(d) + ' dihapus.', 'ok');
            render();
            return;
        }
        if (act === 'del-exp') {
            var id = btn.getAttribute('data-id');
            data = monthData(month);
            saveMonth(month, { s: data.s, e: data.e.filter(function (row) { return row.id !== id; }) });
            setNotice('Pengeluaran dihapus.', 'ok');
            render();
            return;
        }
        if (act === 'hpp-mode') { cfg.hppMode = v; saveCfg(); render(); return; }
        if (act === 'save-kategori') {
            var list = kategoriText.split(/[\n,]/).map(function (item) { return item.trim(); }).filter(Boolean);
            if (list.length) { cfg.kategori = list; saveCfg(); setNotice('Kategori disimpan.', 'ok'); }
            render();
            return;
        }
        if (act === 'contoh') {
            if (!window.confirm('Isi data contoh untuk ' + monthLabel(month) + '? Catatan bulan ini akan ditimpa.')) return;
            saveMonth(month, contohMonth(month));
            setNotice('Data contoh ' + monthLabel(month) + ' dimuat.', 'ok');
            render();
            return;
        }
        if (act === 'kosongkan') {
            if (!window.confirm('Kosongkan semua catatan ' + monthLabel(month) + '? Tindakan ini tidak bisa dibatalkan.')) return;
            saveMonth(month, { s: [], e: [] });
            setNotice('Catatan ' + monthLabel(month) + ' dikosongkan.', 'ok');
            render();
            return;
        }
        if (act === 'hapus-semua') {
            if (!window.confirm('Hapus semua data di browser ini (pengaturan dan seluruh bulan)? Tindakan ini tidak bisa dibatalkan.')) return;
            try { window.localStorage.clear(); } catch (err) { /* abaikan */ }
            cfg = Object.assign({}, DEFAULT_CONFIG);
            months = [];
            month = currentMonth();
            resetDraftDate();
            resetExpDraft();
            setNotice('Semua data dihapus. Kembali ke pengaturan awal.', 'ok');
            render();
            return;
        }
        if (act === 'csv') {
            data = monthData(month);
            download('catatan-' + slug(cfg.nama) + '-' + month + '.csv', '\ufeff' + toCSV(data, cfg.targetHpp), 'text/csv;charset=utf-8');
            return;
        }
        if (act === 'login') { notice = ''; window.location.hash = '#/masuk'; return; }
        if (act === 'masuk') {
            var pinInput = document.querySelector('[data-form="login"][data-k="pin"]');
            var pin = pinInput ? pinInput.value : '';
            if (String(pin).trim() === String(cfg.pin || '1234')) {
                mulaiSesi();
                notice = '';
                noticeTone = '';
                window.location.hash = '#/laporan';
                render();
            } else {
                setNotice('PIN salah. Coba lagi.', 'warn');
                render();
            }
            return;
        }
        if (act === 'keluar') { akhiriSesi(); notice = ''; window.location.hash = '#/'; render(); return; }
        if (act === 'print') { window.print(); return; }
        if (act === 'backup') { backupAll(); return; }
    }

    var saveCfgTimer = null;
    function queueSaveCfg() {
        if (saveCfgTimer) clearTimeout(saveCfgTimer);
        saveCfgTimer = setTimeout(function () { saveCfg(); }, 400);
    }

    function onInput(event) {
        var el = event.target;
        var form = el.getAttribute ? el.getAttribute('data-form') : null;
        if (!form) return;
        var k = el.getAttribute('data-k');

        if (form === 'sale') {
            if (k === 'd') draft.d = el.value;
            else if (k === 'trx') draft.trx = num(el.value);
            else draft[k] = num(el.value);
            updateSaleSummary();
            return;
        }
        if (form === 'exp') {
            if (k === 'd') expDraft.d = el.value;
            else if (k === 'note') expDraft.note = el.value;
            else expDraft[k] = num(el.value);
            return;
        }
        if (form === 'cfg') {
            if (k === 'targetHpp') {
                var val = Number(String(el.value).replace(',', '.'));
                cfg.targetHpp = Math.min(0.9, Math.max(0, (isNaN(val) ? 0 : val) / 100));
            } else if (k === 'saldoKas' || k === 'saldoBank') {
                cfg[k] = num(el.value);
            } else {
                cfg[k] = el.value;
            }
            queueSaveCfg();
            if (k === 'nama') {
                document.getElementById('brand').textContent = cfg.nama;
                document.title = cfg.nama + ' - web cafe & catatan keuangan';
            }
            return;
        }
        if (form === 'menu') {
            cfg.menu = parseMenu(el.value);
            queueSaveCfg();
            var count = document.getElementById('menu-count');
            if (count) count.textContent = cfg.menu.length + ' menu tersimpan.';
            return;
        }
        if (form === 'kategori') { kategoriText = el.value; return; }
        if (form === 'restore') {
            if (el.files && el.files[0]) restoreFile(el.files[0]);
            return;
        }
    }

    function onFocusOut(event) {
        var el = event.target;
        if (!el.classList || !el.classList.contains('money')) return;
        var value = num(el.value);
        el.value = numText(value);
        var form = el.getAttribute('data-form');
        var k = el.getAttribute('data-k');
        if (form === 'sale') { draft[k] = value; updateSaleSummary(); }
        if (form === 'exp') { expDraft[k] = value; }
        if (form === 'cfg') { cfg[k] = value; queueSaveCfg(); }
    }

    /* ---------------- render & init ---------------- */
    function currentRoute() {
        var hash = String(window.location.hash || '').replace(/^#/, '');
        if (!hash || hash === '/') return '/';
        return hash.replace(/\/+$/, '');
    }

    function renderNav() {
        var nav = document.getElementById('nav');
        if (!nav) return;
        var items = [['/', 'Beranda']];
        if (masuk) items = items.concat([['/catat', 'Catat'], ['/laporan', 'Laporan'], ['/pengaturan', 'Pengaturan']]);
        var aktif = route === '/masuk' ? '/' : route;
        nav.innerHTML = items.map(function (it) {
            return '<a href="#' + it[0] + '" data-route="' + it[0] + '"' + (it[0] === aktif ? ' aria-current="page"' : '') + '>' + it[1] + '</a>';
        }).join('') + (masuk
            ? '<button type="button" class="nav-btn" data-act="keluar">Keluar</button>'
            : '<button type="button" class="nav-btn nav-btn--in" data-act="login">Masuk pemilik</button>');
    }

    function render() {
        route = currentRoute();
        var app = document.getElementById('app');
        var html;
        var privat = route === '/catat' || route === '/laporan' || route === '/pengaturan';
        if (route === '/masuk') {
            if (masuk) { route = '/laporan'; html = viewLaporan(); } else { html = viewLogin(); }
        } else if (privat && !masuk) {
            html = viewLogin();
        } else if (route === '/catat') html = viewCatat();
        else if (route === '/laporan') html = viewLaporan();
        else if (route === '/pengaturan') html = viewPengaturan();
        else { route = '/'; html = viewBeranda(); }

        app.innerHTML = html;

        document.getElementById('brand').textContent = cfg.nama;
        document.title = cfg.nama + ' - web cafe & catatan keuangan';
        renderNav();
        var footName = document.getElementById('foot-name');
        if (footName) footName.textContent = cfg.nama;
        var footLine = document.getElementById('foot-line');
        if (footLine) footLine.textContent = cfg.alamat + ' \u00b7 ' + cfg.jam;
    }

    function init() {
        try { window.localStorage.setItem('kafesenja.tes', '1'); window.localStorage.removeItem('kafesenja.tes'); }
        catch (err) { storageOK = false; }
        resetDraftDate();
        resetExpDraft();
        render();
        document.addEventListener('click', onClick);
        document.addEventListener('input', onInput);
        document.addEventListener('change', onInput);
        document.addEventListener('focusout', onFocusOut);
        window.addEventListener('hashchange', function () {
            notice = '';
            menuFilter = 'Semua';
            menuShowAll = false;
            render();
            window.scrollTo(0, 0);
        });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
