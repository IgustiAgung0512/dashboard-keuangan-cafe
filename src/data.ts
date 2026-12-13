// Semua angka diambil dari spreadsheet "Template Laporan Keuangan Cafe (SAK EMKM)"
// tab Penjualan Harian, Rekap Menu, Rekap Bulanan, Anggaran, Laba Rugi, Neraca, Arus Kas.
// Periode Desember 2026, data contoh.

export const meta = {
    cafe: 'Kafe Senja, Canggu',
    periode: 'Desember 2026',
    dicek: '13 Desember 2026',
    sumber: 'https://docs.google.com/spreadsheets/d/1tqWnl4c4Ho-OdB7Ji1foK5xdQ2Hi0N_gWvze_R9MJ28/edit',
};

export const total = {
    omzetKotor: 153_140_000,
    diskon: 1_970_000,
    omzetBersih: 151_170_000,
    hpp: 52_909_500,
    labaKotor: 98_260_500,
    beban: 71_302_872,
    labaBersih: 26_957_628,
    transaksi: 2_293,
    hari: 31,
    foodCost: 0.35,
    marginKotor: 0.65,
    marginBersih: 0.17832657273268507,
};

export const daily = [
    { x: 1, label: '1 Des', value: 4_200_000 },
    { x: 2, label: '2 Des', value: 4_380_000 },
    { x: 3, label: '3 Des', value: 4_060_000 },
    { x: 4, label: '4 Des', value: 5_360_000 },
    { x: 5, label: '5 Des', value: 6_210_000 },
    { x: 6, label: '6 Des', value: 6_620_000 },
    { x: 7, label: '7 Des', value: 4_260_000 },
    { x: 8, label: '8 Des', value: 3_990_000 },
    { x: 9, label: '9 Des', value: 4_350_000 },
    { x: 10, label: '10 Des', value: 4_440_000 },
    { x: 11, label: '11 Des', value: 5_040_000 },
    { x: 12, label: '12 Des', value: 6_600_000 },
    { x: 13, label: '13 Des', value: 6_420_000 },
    { x: 14, label: '14 Des', value: 4_020_000 },
    { x: 15, label: '15 Des', value: 4_290_000 },
    { x: 16, label: '16 Des', value: 4_400_000 },
    { x: 17, label: '17 Des', value: 4_080_000 },
    { x: 18, label: '18 Des', value: 5_360_000 },
    { x: 19, label: '19 Des', value: 6_340_000 },
    { x: 20, label: '20 Des', value: 6_140_000 },
    { x: 21, label: '21 Des', value: 4_410_000 },
    { x: 22, label: '22 Des', value: 4_330_000 },
    { x: 23, label: '23 Des', value: 4_120_000 },
    { x: 24, label: '24 Des', value: 4_490_000 },
    { x: 25, label: '25 Des', value: 5_170_000 },
    { x: 26, label: '26 Des', value: 6_100_000 },
    { x: 27, label: '27 Des', value: 6_470_000 },
    { x: 28, label: '28 Des', value: 4_450_000 },
    { x: 29, label: '29 Des', value: 4_100_000 },
    { x: 30, label: '30 Des', value: 4_430_000 },
    { x: 31, label: '31 Des', value: 4_510_000 },
];

export const kategori = [
    { label: 'Makanan', value: 84_229_000 },
    { label: 'Minuman', value: 53_600_000 },
    { label: 'Snack & Dessert', value: 15_311_000 },
];

export const bayar = [
    { label: 'QRIS', share: 45 },
    { label: 'Tunai', share: 22 },
    { label: 'Online', share: 19 },
    { label: 'Kartu', share: 14 },
];

export const bayarRupiah = [
    { label: 'QRIS', value: 68_027_000 },
    { label: 'Tunai', value: 33_257_000 },
    { label: 'Online (GoFood/Grab/Shopee)', value: 28_722_000 },
    { label: 'Kartu Debit/Kredit', value: 21_164_000 },
];

export type Menu = { nama: string; kategori: string; harga: number; hpp: number; qty: number; omzet: number; margin: number };

export const menu: Menu[] = [
    { nama: 'Ayam Geprek Sambal Matah', kategori: 'Makanan', harga: 48_000, hpp: 18_000, qty: 406, omzet: 19_488_000, margin: 0.625 },
    { nama: 'Nasi Goreng Kampung', kategori: 'Makanan', harga: 45_000, hpp: 16_000, qty: 377, omzet: 16_965_000, margin: 0.6444444444444445 },
    { nama: 'Kopi Susu Gula Aren', kategori: 'Minuman', harga: 28_000, hpp: 9_000, qty: 522, omzet: 14_616_000, margin: 0.6785714285714286 },
    { nama: 'Nasi Campur Bali', kategori: 'Makanan', harga: 55_000, hpp: 22_000, qty: 239, omzet: 13_145_000, margin: 0.6 },
    { nama: 'Mie Goreng Spesial', kategori: 'Makanan', harga: 42_000, hpp: 15_000, qty: 297, omzet: 12_474_000, margin: 0.6428571428571429 },
    { nama: 'Chicken Sandwich', kategori: 'Makanan', harga: 52_000, hpp: 20_000, qty: 174, omzet: 9_048_000, margin: 0.6153846153846154 },
    { nama: 'Cappuccino', kategori: 'Minuman', harga: 32_000, hpp: 9_500, qty: 210, omzet: 6_720_000, margin: 0.703125 },
    { nama: 'Spaghetti Aglio Olio', kategori: 'Makanan', harga: 50_000, hpp: 17_000, qty: 131, omzet: 6_550_000, margin: 0.66 },
    { nama: 'French Fries', kategori: 'Makanan', harga: 30_000, hpp: 9_000, qty: 218, omzet: 6_540_000, margin: 0.7 },
    { nama: 'Americano', kategori: 'Minuman', harga: 25_000, hpp: 6_000, qty: 246, omzet: 6_150_000, margin: 0.76 },
    { nama: 'Cafe Latte', kategori: 'Minuman', harga: 32_000, hpp: 10_000, qty: 188, omzet: 6_016_000, margin: 0.6875 },
    { nama: 'Matcha Latte', kategori: 'Minuman', harga: 35_000, hpp: 12_000, qty: 152, omzet: 5_320_000, margin: 0.6571428571428571 },
    { nama: 'Es Teh Manis', kategori: 'Minuman', harga: 15_000, hpp: 3_000, qty: 311, omzet: 4_665_000, margin: 0.8 },
    { nama: 'Lemon Tea', kategori: 'Minuman', harga: 22_000, hpp: 5_000, qty: 181, omzet: 3_982_000, margin: 0.7727272727272727 },
    { nama: 'Smoothie Bowl', kategori: 'Minuman', harga: 45_000, hpp: 16_000, qty: 87, omzet: 3_915_000, margin: 0.6444444444444445 },
    { nama: 'Pisang Goreng Madu', kategori: 'Snack & Dessert', harga: 25_000, hpp: 7_000, qty: 138, omzet: 3_450_000, margin: 0.72 },
    { nama: 'Cheesecake Slice', kategori: 'Snack & Dessert', harga: 38_000, hpp: 14_000, qty: 88, omzet: 3_344_000, margin: 0.631578947368421 },
    { nama: 'Croissant Butter', kategori: 'Snack & Dessert', harga: 28_000, hpp: 10_000, qty: 113, omzet: 3_164_000, margin: 0.6428571428571429 },
    { nama: 'Brownies Fudge', kategori: 'Snack & Dessert', harga: 30_000, hpp: 11_000, qty: 94, omzet: 2_820_000, margin: 0.6333333333333333 },
    { nama: 'Es Krim Gelato', kategori: 'Snack & Dessert', harga: 20_000, hpp: 6_000, qty: 126, omzet: 2_520_000, margin: 0.7 },
    { nama: 'Air Mineral', kategori: 'Minuman', harga: 8_000, hpp: 3_000, qty: 277, omzet: 2_216_000, margin: 0.625 },
];

export const labaRugi = [
    { label: 'Pendapatan kotor', value: total.omzetKotor, detail: 'Makanan, minuman, snack' },
    { label: 'Diskon & promo', value: -total.diskon, detail: '1,3% dari pendapatan kotor' },
    { label: 'Pendapatan bersih', value: total.omzetBersih, detail: '100%' },
    { label: 'HPP bahan & kemasan', value: -total.hpp, detail: '35,0% dari pendapatan bersih' },
    { label: 'Laba kotor', value: total.labaKotor, detail: '65,0% dari pendapatan bersih' },
    { label: 'Total beban operasional', value: -total.beban, detail: '47,2% dari pendapatan bersih' },
    { label: 'Laba bersih', value: total.labaBersih, detail: '17,8% dari pendapatan bersih' },
];

export const beban = [
    { label: 'Gaji & tunjangan', value: 32_000_000 },
    { label: 'Sewa', value: 15_000_000 },
    { label: 'Admin & komisi platform', value: 5_744_400 },
    { label: 'Listrik & air', value: 4_500_000 },
    { label: 'Perlengkapan', value: 3_500_000 },
    { label: 'Marketing & promosi', value: 2_500_000 },
    { label: 'Gas & kebersihan', value: 2_200_000 },
    { label: 'Penyusutan', value: 1_508_472 },
    { label: 'Pajak & retribusi', value: 1_500_000 },
    { label: 'Perawatan & perbaikan', value: 1_200_000 },
    { label: 'Internet & telepon', value: 900_000 },
    { label: 'Transportasi', value: 750_000 },
];

export const anggaran = [
    { label: 'Omzet bersih', target: 180_000_000, real: 151_170_000, capaian: 0.8398333333333333, baik: 'tinggi' },
    { label: 'HPP bahan & kemasan', target: 63_000_000, real: 52_909_500, capaian: 0.8398333333333333, baik: 'rendah' },
    { label: 'Beban gaji', target: 34_000_000, real: 32_000_000, capaian: 0.9411764705882352, baik: 'rendah' },
    { label: 'Beban sewa', target: 15_000_000, real: 15_000_000, capaian: 1, baik: 'rendah' },
    { label: 'Beban operasional lain', target: 28_000_000, real: 24_302_872, capaian: 0.8679597142857143, baik: 'rendah' },
    { label: 'Laba bersih', target: 40_000_000, real: 26_957_628, capaian: 0.6739407, baik: 'tinggi' },
];

export const neraca = {
    asetLancar: [
        { label: 'Bank BCA', value: 187_791_000 },
        { label: 'Sewa dibayar di muka', value: 30_000_000 },
        { label: 'Kas', value: 28_107_000 },
        { label: 'Persediaan bahan baku', value: 4_090_500 },
        { label: 'Kas kecil', value: 3_000_000 },
        { label: 'Piutang usaha', value: 2_977_600 },
        { label: 'Perlengkapan', value: 2_500_000 },
    ],
    totalAsetLancar: 258_466_100,
    asetTetap: 88_491_528,
    totalAset: 346_957_628,
    liabilitas: 25_000_000,
    ekuitas: 321_957_628,
    modal: 300_000_000,
    labaPeriode: 26_957_628,
    prive: -5_000_000,
};

export const arusKas = [
    { label: 'Kas bersih dari operasi', value: 13_898_000, detail: 'Laba bersih + penyusutan − kenaikan modal kerja' },
    { label: 'Kas bersih dari investasi', value: -90_000_000, detail: 'Pembelian peralatan cafe' },
    { label: 'Kas bersih dari pendanaan', value: 295_000_000, detail: 'Setoran modal Rp300 jt − prive Rp5 jt' },
    { label: 'Kenaikan kas bersih', value: 218_898_000, detail: 'Kas awal periode Rp0' },
    { label: 'Kas & bank akhir periode', value: 218_898_000, detail: 'Kas + kas kecil + bank di neraca' },
];
