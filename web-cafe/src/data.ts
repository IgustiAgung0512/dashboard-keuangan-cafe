// Model data, angka contoh, dan pembantu format untuk web cafe + pencatatan keuangan.

export type Sale = {
    d: string; // YYYY-MM-DD
    trx: number;
    makan: number;
    minum: number;
    snack: number;
    diskon: number;
    tunai: number;
    qris: number;
    kartu: number;
    online: number;
};

export type Expense = {
    id: string;
    d: string;
    cat: string;
    amount: number;
    note: string;
};

export type MonthData = { s: Sale[]; e: Expense[] };

export type HppMode = 'persen' | 'riil';

export type Config = {
    hppMode: HppMode;
    nama: string;
    tagline: string;
    alamat: string;
    telp: string;
    jam: string;
    ig: string;
    targetHpp: number;
    saldoKas: number;
    saldoBank: number;
    kategori: string[];
};

export const EMPTY_MONTH: MonthData = { s: [], e: [] };

export const DEFAULT_CONFIG: Config = {
    hppMode: 'persen',
    nama: 'Kafe Senja',
    tagline: 'Kopi, makanan rumahan, dan tempat duduk yang betah sampai sore.',
    alamat: 'Jl. Pantai Batu Bolong No. 12, Canggu, Badung',
    telp: '0812 3456 7890',
    jam: 'Setiap hari, 07.00 sampai 22.00',
    ig: '@kafesenja',
    targetHpp: 0.35,
    saldoKas: 31_107_000,
    saldoBank: 187_791_000,
    kategori: [
        'Bahan baku',
        'Gaji',
        'Sewa',
        'Listrik & air',
        'Gas & kebersihan',
        'Internet & telepon',
        'Marketing',
        'Perawatan',
        'Perlengkapan',
        'Transportasi',
        'Pajak & retribusi',
        'Komisi platform',
        'Penyusutan',
        'Lain-lain',
    ],
};

const nf = new Intl.NumberFormat('id-ID');

export const rp = (n: number) => `Rp${nf.format(Math.round(n || 0))}`;
export const rpShort = (n: number) => {
    const abs = Math.abs(n || 0);
    if (abs >= 1_000_000_000) return `Rp${(n / 1_000_000_000).toLocaleString('id-ID', { maximumFractionDigits: 2 })} M`;
    if (abs >= 1_000_000) return `Rp${(n / 1_000_000).toLocaleString('id-ID', { maximumFractionDigits: 2 })} jt`;
    if (abs >= 1_000) return `Rp${(n / 1_000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} rb`;
    return rp(n);
};
export const pct = (n: number, digits = 1) => `${((n || 0) * 100).toLocaleString('id-ID', { maximumFractionDigits: digits })}%`;

export const KATEGORI_BAHAN = 'Bahan baku';

export const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
export const BULAN_SINGKAT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export const todayISO = () => {
    const now = new Date();
    const off = now.getTimezoneOffset();
    return new Date(now.getTime() - off * 60_000).toISOString().slice(0, 10);
};

export const currentMonth = () => todayISO().slice(0, 7);

export const monthLabel = (month: string) => {
    const [y, m] = month.split('-');
    return `${BULAN[Number(m) - 1]} ${y}`;
};

export const shiftMonth = (month: string, delta: number) => {
    const [y, m] = month.split('-').map(Number);
    const d = new Date(Date.UTC(y, m - 1 + delta, 1));
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
};

export const dayLabel = (iso: string) => {
    const [, m, d] = iso.split('-');
    return `${Number(d)} ${BULAN_SINGKAT[Number(m) - 1]}`;
};

export const num = (value: string) => {
    const digits = (value || '').replace(/[^\d]/g, '');
    return digits ? Number(digits) : 0;
};

export const numText = (value: number) => (value ? nf.format(value) : '');

export function saleTotals(sale: Sale, targetHpp: number) {
    const kotor = sale.makan + sale.minum + sale.snack;
    const bersih = kotor - sale.diskon;
    const hpp = Math.round(bersih * targetHpp);
    const labaKotor = bersih - hpp;
    const bayar = sale.tunai + sale.qris + sale.kartu + sale.online;
    return { kotor, bersih, hpp, labaKotor, bayar, selisih: bayar - bersih };
}

export function monthReport(data: MonthData, cfg: { targetHpp: number; hppMode: HppMode }) {
    const targetHpp = cfg.targetHpp;
    let kotor = 0;
    let diskon = 0;
    let bersih = 0;
    let hpp = 0;
    let labaKotor = 0;
    let trx = 0;
    let bayar = 0;
    let tunai = 0;
    let qris = 0;
    let kartu = 0;
    let online = 0;
    for (const s of data.s) {
        const t = saleTotals(s, targetHpp);
        kotor += t.kotor;
        diskon += s.diskon;
        bersih += t.bersih;
        hpp += t.hpp;
        labaKotor += t.labaKotor;
        bayar += t.bayar;
        trx += s.trx;
        tunai += s.tunai;
        qris += s.qris;
        kartu += s.kartu;
        online += s.online;
    }
    const bahanBaku = data.e.filter((e) => e.cat === KATEGORI_BAHAN).reduce((sum, e) => sum + e.amount, 0);
    const beban = data.e.filter((e) => e.cat !== KATEGORI_BAHAN).reduce((sum, e) => sum + e.amount, 0);
    const perKategori = new Map<string, number>();
    for (const e of data.e) {
        if (e.cat === KATEGORI_BAHAN) continue;
        perKategori.set(e.cat, (perKategori.get(e.cat) || 0) + e.amount);
    }
    if (cfg.hppMode === 'riil' && bahanBaku > 0) {
        hpp = bahanBaku;
        labaKotor = bersih - hpp;
    }
    const labaBersih = labaKotor - beban;
    return {
        hari: data.s.length,
        trx,
        kotor,
        diskon,
        bersih,
        hpp,
        labaKotor,
        bahanBaku,
        beban,
        kasKeluar: beban + bahanBaku,
        labaBersih,
        marginKotor: bersih ? labaKotor / bersih : 0,
        marginBersih: bersih ? labaBersih / bersih : 0,
        foodCost: bersih ? hpp / bersih : 0,
        rataTransaksi: trx ? bersih / trx : 0,
        bayar,
        tunai,
        qris,
        kartu,
        online,
        perKategori: [...perKategori.entries()].sort((a, b) => b[1] - a[1]),
    };
}

// Data contoh Desember 2026, sama dengan angka di spreadsheet template.
const CONTOH_SALES: Array<[number, number, number, number, number, number, number, number, number, number]> = [
    [1, 65, 2_310_000, 1_470_000, 420_000, 0, 924_000, 1_890_000, 588_000, 798_000],
    [2, 68, 2_409_000, 1_533_000, 438_000, 0, 964_000, 1_971_000, 613_000, 832_000],
    [3, 64, 2_233_000, 1_421_000, 406_000, 0, 893_000, 1_828_000, 568_000, 771_000],
    [4, 80, 2_948_000, 1_876_000, 536_000, 0, 1_179_000, 2_413_000, 750_000, 1_018_000],
    [5, 87, 3_416_000, 2_174_000, 620_000, 310_000, 1_298_000, 2_655_000, 826_000, 1_121_000],
    [6, 96, 3_641_000, 2_317_000, 662_000, 0, 1_456_000, 2_979_000, 927_000, 1_258_000],
    [7, 66, 2_343_000, 1_491_000, 426_000, 0, 937_000, 1_918_000, 596_000, 809_000],
    [8, 63, 2_194_000, 1_396_000, 400_000, 0, 878_000, 1_795_000, 559_000, 758_000],
    [9, 67, 2_392_000, 1_522_000, 436_000, 0, 957_000, 1_958_000, 609_000, 826_000],
    [10, 68, 2_442_000, 1_554_000, 444_000, 0, 977_000, 1_997_000, 622_000, 844_000],
    [11, 76, 2_772_000, 1_764_000, 504_000, 0, 1_109_000, 2_267_000, 706_000, 958_000],
    [12, 92, 3_630_000, 2_310_000, 660_000, 330_000, 1_379_000, 2_822_000, 878_000, 1_191_000],
    [13, 94, 3_531_000, 2_247_000, 642_000, 0, 1_412_000, 2_889_000, 899_000, 1_220_000],
    [14, 63, 2_211_000, 1_407_000, 402_000, 0, 884_000, 1_809_000, 563_000, 764_000],
    [15, 67, 2_360_000, 1_502_000, 428_000, 0, 944_000, 1_930_000, 601_000, 815_000],
    [16, 68, 2_420_000, 1_540_000, 440_000, 0, 968_000, 1_980_000, 616_000, 836_000],
    [17, 64, 2_244_000, 1_428_000, 408_000, 0, 898_000, 1_836_000, 571_000, 775_000],
    [18, 80, 2_948_000, 1_876_000, 536_000, 0, 1_179_000, 2_413_000, 750_000, 1_018_000],
    [19, 89, 3_487_000, 2_219_000, 634_000, 317_000, 1_325_000, 2_711_000, 843_000, 1_144_000],
    [20, 90, 3_377_000, 2_149_000, 614_000, 0, 1_351_000, 2_762_000, 860_000, 1_167_000],
    [21, 68, 2_426_000, 1_544_000, 440_000, 0, 970_000, 1_985_000, 617_000, 838_000],
    [22, 67, 2_382_000, 1_516_000, 432_000, 0, 953_000, 1_948_000, 606_000, 823_000],
    [23, 64, 2_266_000, 1_442_000, 412_000, 0, 906_000, 1_854_000, 577_000, 783_000],
    [24, 66, 2_470_000, 1_572_000, 448_000, 224_000, 939_000, 1_919_000, 597_000, 811_000],
    [25, 74, 2_844_000, 1_810_000, 516_000, 258_000, 1_081_000, 2_210_000, 688_000, 933_000],
    [26, 86, 3_355_000, 2_135_000, 610_000, 305_000, 1_275_000, 2_608_000, 811_000, 1_101_000],
    [27, 94, 3_559_000, 2_264_000, 647_000, 0, 1_423_000, 2_912_000, 906_000, 1_229_000],
    [28, 69, 2_448_000, 1_558_000, 444_000, 0, 979_000, 2_002_000, 623_000, 846_000],
    [29, 64, 2_255_000, 1_435_000, 410_000, 0, 902_000, 1_845_000, 574_000, 779_000],
    [30, 68, 2_436_000, 1_550_000, 444_000, 0, 975_000, 1_993_000, 620_000, 842_000],
    [31, 66, 2_480_000, 1_578_000, 452_000, 226_000, 942_000, 1_928_000, 600_000, 814_000],
];

const CONTOH_EXPENSES: Array<[number, string, number, string]> = [
    [1, 'Sewa', 15_000_000, 'Sewa tempat Desember'],
    [5, 'Bahan baku', 26_500_000, 'Belanja bahan baku minggu 1-2'],
    [10, 'Listrik & air', 4_500_000, 'Tagihan listrik dan air'],
    [15, 'Gaji', 32_000_000, 'Gaji karyawan Desember'],
    [18, 'Bahan baku', 26_409_500, 'Belanja bahan baku minggu 3-4'],
    [20, 'Gas & kebersihan', 2_200_000, 'Gas dan kebersihan'],
    [22, 'Komisi platform', 5_744_400, 'Komisi GoFood, Grab, ShopeeFood'],
    [24, 'Perlengkapan', 3_500_000, 'Perlengkapan dapur dan kemasan'],
    [25, 'Marketing', 2_500_000, 'Iklan dan promo'],
    [26, 'Internet & telepon', 900_000, 'Internet bulanan'],
    [27, 'Perawatan', 1_200_000, 'Servis mesin espresso'],
    [28, 'Transportasi', 750_000, 'Antar bahan dan belanja'],
    [29, 'Pajak & retribusi', 1_500_000, 'Retribusi dan izin'],
    [31, 'Penyusutan', 1_508_472, 'Penyusutan peralatan bulan ini'],
];

export function contohMonth(month = '2026-12'): MonthData {
    const sales: Sale[] = CONTOH_SALES.map(([day, trx, makan, minum, snack, diskon, tunai, qris, kartu, online]) => ({
        d: `${month}-${String(day).padStart(2, '0')}`,
        trx,
        makan,
        minum,
        snack,
        diskon,
        tunai,
        qris,
        kartu,
        online,
    }));
    const expenses: Expense[] = CONTOH_EXPENSES.map(([day, cat, amount, note], i) => ({
        id: `contoh-${i + 1}`,
        d: `${month}-${String(day).padStart(2, '0')}`,
        cat,
        amount,
        note,
    }));
    return { s: sales, e: expenses };
}

export function toCSV(data: MonthData, targetHpp: number): string {
    const rows: string[] = ['Tanggal,Transaksi,Omzet kotor,Diskon,Omzet bersih,HPP,Laba kotor,Tunai,QRIS,Kartu,Online,Total bayar,Selisih'];
    for (const s of [...data.s].sort((a, b) => a.d.localeCompare(b.d))) {
        const t = saleTotals(s, targetHpp);
        rows.push([s.d, s.trx, t.kotor, s.diskon, t.bersih, t.hpp, t.labaKotor, s.tunai, s.qris, s.kartu, s.online, t.bayar, t.selisih].join(','));
    }
    rows.push('');
    rows.push('Tanggal,Kategori,Jumlah,Keterangan');
    for (const e of [...data.e].sort((a, b) => a.d.localeCompare(b.d))) {
        rows.push([e.d, `"${e.cat}"`, e.amount, `"${(e.note || '').replace(/"/g, "'")}"`].join(','));
    }
    return rows.join('\n');
}
