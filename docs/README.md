# Kafe Senja - web cafe statis (GitHub Pages)

Versi statis dari web cafe: HTML, CSS, dan JavaScript biasa tanpa build step, tanpa library, dan tanpa komponen platform. Bisa dibuka langsung di browser atau di-hosting di GitHub Pages.

## Isi folder

- `index.html` - kerangka halaman dan navigasi (Beranda, Catat, Laporan, Pengaturan).
- `style.css` - semua gaya tampilan, termasuk tampilan cetak.
- `app.js` - logika aplikasi: form, hitungan HPP/laba/kas, grafik, ekspor CSV.
- `data.js` - data bawaan: identitas cafe contoh, 21 menu, dan data contoh satu bulan.

## Publik dan area pemilik

- Beranda (company profile) terbuka untuk siapa saja.
- Catat, Laporan, dan Pengaturan ada di balik PIN pemilik. PIN awal `1234`, ganti di halaman Pengaturan. Sesi login disimpan 12 jam, ada tombol Keluar.
- Ini **penghalang tampilan, bukan pengaman data**. Situs statis: PIN dan logika cek ada di `app.js` di browser, orang yang paham teknis bisa membukanya, dan data catatan memang tersimpan di localStorage perangkat itu. Untuk keamanan sungguhan perlu backend atau layanan login.

## Cara pakai

Buka `index.html`. Data yang diinput tersimpan di localStorage browser perangkat itu, tidak dikirim ke server mana pun. Halaman Pengaturan punya tombol unduh cadangan (JSON) dan pulihkan dari file.

## Hosting

GitHub Pages memakai branch `main`, folder `/docs`. URL: https://igustiagung0512.github.io/dashboard-keuangan-cafe/

## Catatan

- Angka dan identitas di `data.js` adalah data contoh dari spreadsheet template SAK EMKM, bukan catatan kafe sungguhan.
- HPP dihitung dari persen target omzet bersih, atau dari belanja bahan baku yang tercatat (pilih di Pengaturan). Pengeluaran kategori "Bahan baku" tidak dihitung dua kali.
