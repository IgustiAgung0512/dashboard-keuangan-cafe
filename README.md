# Dashboard Keuangan Cafe (SAK EMKM)

Dashboard web satu halaman untuk laporan keuangan cafe. Angkanya dibaca dari spreadsheet template laporan keuangan SAK EMKM, periode Desember 2026 (data contoh).

Halaman terbit: https://files.instinct.com/6m9az6qxvk60-dashboard-keuangan-kafe-senja-contoh

## Isi halaman

- Kartu angka kunci: omzet bersih, laba kotor, laba bersih, total beban, transaksi, rata-rata per transaksi
- Grafik omzet harian 31 hari dengan garis rata-rata
- Komposisi omzet per kategori dan metode pembayaran
- Sepuluh menu dengan omzet terbesar
- Laba rugi ringkas dan beban per pos
- Anggaran setahun vs realisasi
- Neraca dan arus kas
- Catatan: data contoh, PPh final UMKM belum dibebankan

## Struktur

```
src/
  App.tsx     susunan halaman dan komponen kecil (KPI, bar, meter, grafik omzet)
  data.ts     semua angka, satu sumber
  style.css   gaya tambahan untuk kartu angka dan grafik
  main.tsx    entry point React
```

Semua angka ada di `src/data.ts`, jadi untuk memakai data kafe sungguhan cukup ganti isi file itu. Tidak ada fetch ke spreadsheet: halaman ini statis.

## Catatan teknis

Halaman dibangun dengan komponen `@instinct/files` (design system Instinct): `FileCard`, `Header`, `Group`, `Rows`, `Facts`, `Callout`, `Caption`, `Closing`. Komponen itu, dependensi React, dan konfigurasi compiler disediakan oleh platform yang membangun halamannya, jadi repo ini tidak menyertakan `package.json`. Grafik omzet, bar, dan meter dibuat sendiri dengan SVG dan CSS memakai variabel warna `--ds-*`, sehingga tidak butuh library chart.

Untuk menjalankan di mesin sendiri, ganti komponen kit dengan elemen HTML biasa atau komponen React buatan sendiri.

## Sumber data

Spreadsheet "Template Laporan Keuangan Cafe (SAK EMKM)", tab Penjualan Harian, Rekap Menu, Rekap Bulanan, Anggaran, Laba Rugi, Neraca, dan Arus Kas.
