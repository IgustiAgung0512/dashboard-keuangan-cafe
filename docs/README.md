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

Halaman profil memakai satu video latar dan enam foto. Semuanya **contoh (dummy)**, bukan foto Kafe Senja sungguhan:

| Berkas | Dipakai di | Ukuran piksel |
| --- | --- | --- |
| `assets/suasana.mp4` | video latar hero | 1280x720, 9 detik, 435 KB, tanpa suara |
| `assets/hero-poster.jpg` | gambar pengganti video (poster) + latar hero | 1600x900 |
| `assets/tentang.jpg` | bagian Tentang | 1000x1200 |
| `assets/suasana-band.jpg` | pita lebar di antara Menu dan Galeri | 1600x700 |
| `assets/galeri-ruang.jpg` | Galeri 1 | 900x900 |
| `assets/galeri-kopi.jpg` | Galeri 2 | 900x900 |
| `assets/galeri-latte.jpg` | Galeri 3 | 900x900 |
| `assets/galeri-dessert.jpg` | Galeri 4 | 900x900 |

Asal dan lisensi: foto diambil dari layanan placeholder [Lorem Picsum](https://picsum.photos/), yang menyajikan foto dari [Unsplash](https://unsplash.com/). Lisensi Unsplash: gratis dipakai, termasuk untuk keperluan komersial, tanpa wajib atribusi (<https://unsplash.com/license>). Yang tidak boleh: menjual foto apa adanya, atau mengumpulkan foto Unsplash untuk meniru layanan serupa. Video `suasana.mp4` dibuat sendiri dari tiga foto di atas (zoom halus + transisi), jadi lisensinya ikut foto aslinya.

Video disetel `autoplay muted loop playsinline` dengan poster, jadi tidak berat dibuka di HP, dan otomatis tidak dimuat kalau perangkat meminta gerakan dikurangi (prefers-reduced-motion).

### Cara mengganti dengan foto dan video kafe asli

1. Siapkan foto asli, lalu timpa berkas di `assets/` dengan **nama berkas yang sama**. Ukuran piksel di tabel di atas cukup diikuti; kalau beda, gambar tetap dipotong rapi (object-fit: cover).
2. Kompres supaya ringan: JPG kualitas ~80, sisi terpanjang maksimal 1600 px, target di bawah 250 KB per foto.
3. Video: rekam 8-12 detik, tanpa suara, lalu jadikan MP4 H.264 1280x720 di bawah 3 MB. Contoh dengan ffmpeg:
   `ffmpeg -i video-asli.mov -vf "scale=-2:720" -c:v libx264 -crf 28 -preset slow -an -movflags +faststart suasana.mp4`
   Ambil satu frame untuk poster: `ffmpeg -i suasana.mp4 -vframes 1 hero-poster.jpg`
4. Unggah ulang ke folder `docs/assets/` di repo GitHub. Tidak ada kode yang perlu diubah selama nama berkasnya sama. Kalau nama berkas berubah, sesuaikan di `app.js` pada fungsi `viewBeranda`.

## Cara pakai

Buka `index.html`. Data yang diinput tersimpan di localStorage browser perangkat itu, tidak dikirim ke server mana pun. Halaman Pengaturan punya tombol unduh cadangan (JSON) dan pulihkan dari file.

## Hosting

GitHub Pages memakai branch `main`, folder `/docs`. URL: https://igustiagung0512.github.io/dashboard-keuangan-cafe/

## Catatan

- Angka dan identitas di `data.js` adalah data contoh dari spreadsheet template SAK EMKM, bukan catatan kafe sungguhan.
- HPP dihitung dari persen target omzet bersih, atau dari belanja bahan baku yang tercatat (pilih di Pengaturan). Pengeluaran kategori "Bahan baku" tidak dihitung dua kali.
