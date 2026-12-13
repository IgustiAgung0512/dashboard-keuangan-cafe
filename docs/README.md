# Kafe Senja - web cafe statis (GitHub Pages)

Versi statis dari web cafe: HTML, CSS, dan JavaScript biasa tanpa build step, tanpa library, dan tanpa komponen platform. Bisa dibuka langsung di browser atau di-hosting di GitHub Pages.

## Isi folder

- `index.html` - kerangka halaman dan navigasi (publik: Beranda dan Masuk pemilik; setelah login bertambah Catat, Laporan, Pengaturan, Keluar).
- `style.css` - semua gaya tampilan, termasuk tampilan cetak.
- `app.js` - logika aplikasi: form, hitungan HPP/laba/kas, grafik, ekspor CSV.
- `data.js` - data bawaan: identitas cafe contoh, 21 menu, dan data contoh satu bulan.
- `assets/` - foto dan video contoh untuk halaman profil (lihat bagian di bawah).

## Publik dan area pemilik

- Beranda (company profile) terbuka untuk siapa saja.
- Catat, Laporan, dan Pengaturan ada di balik PIN pemilik. PIN awal `1234`, ganti di halaman Pengaturan. Sesi login disimpan 12 jam, ada tombol Keluar.
- Ini **penghalang tampilan, bukan pengaman data**. Situs statis: PIN dan logika cek ada di `app.js` di browser, orang yang paham teknis bisa membukanya, dan data catatan memang tersimpan di localStorage perangkat itu. Untuk keamanan sungguhan perlu backend atau layanan login.

## Foto dan video contoh

Halaman profil memakai satu video latar dan beberapa foto. Semuanya **contoh (dummy)**, bukan foto asli Gustoo Coffee. Sumber: foto interior dari WordPress Photo Directory (lisensi CC0, bebas dipakai termasuk komersial) dan foto kopi/makanan dari Lorem Picsum (foto Unsplash). Video dibuat sendiri dari tiga foto interior itu. Tidak ada aset yang diambil dari situs, Google Maps, atau Instagram Gustoo Coffee.

Karena halaman unggah berkas biner GitHub tidak bisa dipakai dari sesi ini, aset disimpan sebagai **data URI di dalam berkas JS**, bukan berkas JPG/MP4 terpisah:

| Berkas | Isi |
| --- | --- |
| `assets/fonts.js` | font Playfair Display dan DM Sans (SIL OFL), disuntik sebagai data URI |
| `assets/foto1.js` | foto hero (1100x620) |
| `assets/foto2a.js` | foto tentang (720x864) dan pita suasana (1200x520) |
| `assets/foto2b.js` | foto galeri ruang dan kopi |
| `assets/foto3.js` | foto galeri latte dan dessert |
| `assets/video.js` | video suasana 960x540, 9 detik, tanpa suara |

Semua mengisi `window.KF_ASET`, dan `app.js` memakainya. Gaya khusus halaman profil ada di blok `<style>` dalam `index.html`.

### Cara mengganti dengan foto dan video kafe asli

1. Siapkan foto asli, kompres: JPG kualitas ~62-72, sisi terpanjang 1100-1200 px, target di bawah 100 KB per foto.
2. Buat data URI: `python3 -c "import base64,sys;print('data:image/jpeg;base64,'+base64.b64encode(open(sys.argv[1],'rb').read()).decode())" foto.jpg`
3. Tempel ke berkas `assets/foto*.js` pada kunci yang sesuai (`hero`, `tentang`, `band`, `ruang`, `kopi`, `latte`, `dessert`).
4. Video: rekam 8-12 detik tanpa suara, jadikan MP4 H.264 960x540 di bawah 200 KB (`ffmpeg -i video-asli.mov -vf scale=-2:540 -c:v libx264 -crf 34 -preset slow -an -movflags +faststart suasana.mp4`), lalu jadikan data URI dan ganti isi `assets/video.js`.
5. Unggah ulang berkas yang berubah. Kalau nanti halaman unggah berkas GitHub sudah bisa dipakai, aset bisa dipindah kembali ke berkas JPG/MP4 biasa dan `app.js` diarahkan ke `assets/...`.

## Cara pakai

Buka `index.html`. Data yang diinput tersimpan di localStorage browser perangkat itu, tidak dikirim ke server mana pun. Halaman Pengaturan punya tombol unduh cadangan (JSON) dan pulihkan dari file.

## Hosting

GitHub Pages memakai branch `main`, folder `/docs`. URL: https://igustiagung0512.github.io/dashboard-keuangan-cafe/

## Catatan

- Angka dan identitas di `data.js` adalah data contoh dari spreadsheet template SAK EMKM, bukan catatan kafe sungguhan.
- HPP dihitung dari persen target omzet bersih, atau dari belanja bahan baku yang tercatat (pilih di Pengaturan). Pengeluaran kategori "Bahan baku" tidak dihitung dua kali.
