# Web cafe + pencatatan keuangan

Aplikasi web satu halaman untuk kafe: halaman profil untuk tamu, plus pembukuan harian yang menghitung HPP, laba, dan kas sendiri.

Halaman terbit: https://files.instinct.com/y0471ot3ebva-kafe-senja-web-cafe-catatan-keuangan

Folder ini terpisah dari dashboard contoh di akar repo. Keduanya tidak saling bergantung.

## Halaman

- **Beranda**: landing cafe (nama, tagline, jam buka, alamat, telepon, Instagram) dan pintasan ke pencatatan.
- **Catat**: form penjualan harian (tanggal, jumlah transaksi, omzet makanan/minuman/snack, diskon, tunai/QRIS/kartu/online) dengan HPP, laba kotor, dan selisih kas yang dihitung sambil mengetik; form pengeluaran per kategori; daftar catatan bulan itu yang bisa dihapus.
- **Laporan**: KPI bulan, grafik omzet harian, laba rugi, kas masuk/keluar/saldo, komposisi metode bayar, beban per pos, capaian target, dan ekspor CSV.
- **Pengaturan**: identitas cafe, target HPP, saldo awal kas/bank, kategori pengeluaran, cara hitung HPP, isi data contoh, kosongkan bulan.

## Struktur

```
src/
  App.tsx     shell, navigasi, pemilihan bulan
  pages.tsx   Beranda, Catat, Laporan, Pengaturan
  ui.tsx      komponen kecil: kartu angka, input, bar, meter, grafik omzet
  data.ts     tipe data, hitungan laporan, format Rupiah, data contoh, ekspor CSV
  style.css   gaya halaman
  main.tsx    entry point React
```

## Cara hitung

- Omzet bersih = omzet makanan + minuman + snack − diskon.
- HPP: pilih di Pengaturan, pakai persen target (bawaan 35% dari omzet bersih) atau pakai total pengeluaran berkategori "Bahan baku" yang benar-benar dicatat.
- Pengeluaran berkategori "Bahan baku" selalu masuk HPP, tidak dihitung lagi sebagai beban, supaya tidak dobel.
- Laba kotor = omzet bersih − HPP. Laba bersih = laba kotor − beban operasional.
- Kas akhir = saldo awal + semua pembayaran penjualan − semua pengeluaran.

## Penyimpanan

Catatan disimpan di penyimpanan File lewat `useLocalState` dari `@instinct/files`: per perangkat, per akun yang login, dan hanya aktif saat File dibuka oleh pemiliknya. Di preview atau bagi pengunjung lain halaman berjalan tanpa menyimpan, dan halaman menampilkan peringatan soal itu.

Kunci penyimpanan: `cfg.v1` (pengaturan), `months.v1` (daftar bulan), `p.<YYYY-MM>` (penjualan dan pengeluaran satu bulan). Satu bulan satu kunci, batasnya sekitar 30 bulan per File.

## Catatan teknis

Dibangun dengan komponen `@instinct/files` (design system Instinct) dan React. Grafik, bar, dan meter dibuat sendiri dengan SVG dan CSS memakai variabel warna `--ds-*`, tanpa library chart. Repo ini tidak menyertakan `package.json`: komponen, dependensi, dan konfigurasi compiler disediakan platform yang membangun halamannya. Untuk menjalankan di mesin sendiri, ganti komponen kit dengan elemen HTML biasa.

Cetak dan unduh file dibatasi oleh viewer, jadi ekspor memakai tombol salin CSV.
