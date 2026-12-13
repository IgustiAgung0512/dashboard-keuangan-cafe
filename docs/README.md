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

Halaman profil memakai satu video latar dan enam foto. Semuanya **contoh (dummy)**, bukan foto Kafe Senja sungguhan. Asal: layanan placeholder [Lorem Picsum](https://picsum.photos/) yang menyajikan foto dari [Unsplash](https://unsplash.com/); lisensi Unsplash bebas dipakai termasuk komersial, tanpa wajib atribusi (<https://unsplash.com/license>). Video dibuat sendiri dari tiga foto itu (zoom halus + transisi).

Karena halaman unggah berkas biner GitHub tidak bisa dipakai dari sesi ini, aset disimpan sebagai **data URI di dalam berkas JS**, bukan berkas JPG/MP4 terpisah:

| Berkas | Isi | Ukuran |
| --- | --- | --- |
| `assets/foto1.js` | foto hero (1200x675), tentang (800x960), pita suasana (1400x600) | 241 KB |
| `assets/foto2a.js` | galeri ruang + kopi (800x800) | 155 KB |
| `assets/foto2b.js` | galeri latte + dessert (800x800) | 160 KB |
| `assets/video.js` | video suasana 960x540, 9 detik, tanpa suara | 247 KB |

Berkas-berkas itu mengisi `window.KF_ASET`, dan `app.js` memakainya untuk poster, video, foto tentang, pita suasana, dan galeri. Gaya khusus halaman profil (hero, galeri foto) ada di blok `<style>` dalam `index.html`, karena berkas `style.css` tidak bisa diperbarui lewat editor GitHub pada sesi ini.

### Cara mengganti dengan foto dan video kafe asli

1. Siapkan foto asli, kompres: JPG kualitas ~70-80, sisi terpanjang 1200 px, target di bawah 120 KB per foto.
2. Buat data URI: `python3 -c "import base64,sys;print('data:image/jpeg;base64,'+base64.b64encode(open(sys.argv[1],'rb').read()).decode())" foto.jpg`
3. Tempel ke `assets/foto1.js` / `foto2a.js` / `foto2b.js` pada kunci yang sesuai (`hero`, `tentang`, `band`, `ruang`, `kopi`, `latte`, `dessert`).
4. Video: rekam 8-12 detik tanpa suara, jadikan MP4 H.264 960x540 di bawah 300 KB (`ffmpeg -i video-asli.mov -vf scale=-2:540 -c:v libx264 -crf 32 -preset slow -an -movflags +faststart suasana.mp4`), lalu jadikan data URI dan ganti isi `assets/video.js`.
5. Unggah ulang berkas yang berubah. Kalau nanti halaman unggah berkas GitHub sudah bisa dipakai, aset bisa dipindah kembali ke berkas JPG/MP4 biasa dan `app.js` diarahkan ke `assets/...`.

## Cara pakai

Buka `index.html`. Data yang diinput tersimpan di localStorage browser perangkat itu, tidak dikirim ke server mana pun. Halaman Pengaturan punya tombol unduh cadangan (JSON) dan pulihkan dari file.

## Hosting

GitHub Pages memakai branch `main`, folder `/docs`. URL: https://igustiagung0512.github.io/dashboard-keuangan-cafe/

## Catatan

- Angka dan identitas di `data.js` adalah data contoh dari spreadsheet template SAK EMKM, bukan catatan kafe sungguhan.
- HPP dihitung dari persen target omzet bersih, atau dari belanja bahan baku yang tercatat (pilih di Pengaturan). Pengeluaran kategori "Bahan baku" tidak dihitung dua kali.
