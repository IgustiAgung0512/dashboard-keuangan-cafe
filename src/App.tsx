import React from 'react';
import {
    Callout,
    Caption,
    Closing,
    Facts,
    FileCard,
    Group,
    Header,
    Paragraph,
    Row,
    Rows,
    TextLink,
} from '@instinct/files';
import { anggaran, arusKas, bayarRupiah, beban, daily, kategori, labaRugi, menu, meta, neraca, total } from './data';

const nf = new Intl.NumberFormat('id-ID');
const rp = (n: number) => `Rp${nf.format(Math.round(Math.abs(n)))}`;
const signed = (n: number) => (n < 0 ? `−${rp(n)}` : rp(n));
const jt = (n: number) => `Rp${(Math.abs(n) / 1_000_000).toLocaleString('id-ID', { maximumFractionDigits: 2 })} jt`;
const pct = (n: number, digits = 1) => `${(n * 100).toLocaleString('id-ID', { maximumFractionDigits: digits })}%`;

const rataHarian = total.omzetKotor / total.hari;
const rataTransaksi = total.omzetBersih / total.transaksi;
const hariTerbaik = daily.reduce((a, b) => (b.value > a.value ? b : a));
const hariTerendah = daily.reduce((a, b) => (b.value < a.value ? b : a));
const menuUrut = [...menu].sort((a, b) => b.omzet - a.omzet);
const menuTeratas = menuUrut.slice(0, 10);

function Kpi({ label, value, note, utama }: { label: string; value: string; note: string; utama?: boolean }) {
    return (
        <div className={`dash-kpi${utama ? ' dash-kpi--utama' : ''}`}>
            <span className="dash-kpi-label">{label}</span>
            <span className="dash-kpi-value">{value}</span>
            <span className="dash-kpi-note">{note}</span>
        </div>
    );
}

function Bar({ label, value, max, note }: { label: string; value: number; max: number; note?: string }) {
    const width = Math.max(2, Math.min(100, (value / max) * 100));
    return (
        <div className="dash-bar">
            <div className="dash-bar-top">
                <span className="dash-bar-label">{label}</span>
                <span className="dash-bar-value">{jt(value)}</span>
            </div>
            <div className="dash-bar-track">
                <div className="dash-bar-fill" style={{ width: `${width}%` }} />
            </div>
            {note ? <span className="dash-bar-note">{note}</span> : null}
        </div>
    );
}

function Meter({ label, target, real, capaian, baik }: { label: string; target: number; real: number; capaian: number; baik: string }) {
    const width = Math.min(100, Math.max(0, capaian * 100));
    return (
        <div className="dash-meter">
            <div className="dash-meter-top">
                <span className="dash-meter-label">{label}</span>
                <span className="dash-meter-value">{jt(real)}</span>
            </div>
            <div className="dash-meter-track" role="img" aria-label={`${label}: ${pct(capaian)} dari target`}>
                <div className="dash-meter-fill" style={{ width: `${width}%` }} />
            </div>
            <div className="dash-meter-note">
                Target {jt(target)} · capaian {pct(capaian, 0)} · selisih {jt(real - target)}
                {baik === 'rendah' ? ' (di bawah target, bagus)' : ''}
            </div>
        </div>
    );
}

const CHART_MAX = 7_000_000;

function DailyChart() {
    const n = daily.length;
    const pts = daily.map((d, i) => {
        const x = (i / (n - 1)) * 100;
        const y = 100 - (d.value / CHART_MAX) * 100;
        return `${x.toFixed(2)},${y.toFixed(2)}`;
    });
    const avgY = 100 - (rataHarian / CHART_MAX) * 100;
    const best = hariTerbaik;
    const bestIndex = daily.findIndex((d) => d.x === best.x);
    const bestLeft = (bestIndex / (n - 1)) * 100;

    return (
        <figure className="dash-chart">
            <figcaption className="dash-chart-head">
                <span className="dash-chart-title">Omzet harian</span>
                <span className="dash-chart-sub">Total {jt(total.omzetKotor)} dalam {total.hari} hari</span>
            </figcaption>
            <div className="dash-chart-plot">
                <div className="dash-chart-axis" aria-hidden="true">
                    <span>Rp7 jt</span>
                    <span>Rp3,5 jt</span>
                    <span>0</span>
                </div>
                <div className="dash-chart-canvas" role="img" aria-label={`Grafik omzet harian 1 sampai 31 Desember 2026, total ${rp(total.omzetKotor)}`}>
                    <div className="dash-chart-grid" aria-hidden="true"><i /><i /><i /></div>
                    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                        <polygon points={`0,100 ${pts.join(' ')} 100,100`} className="dash-chart-area" />
                        <polyline points={pts.join(' ')} className="dash-chart-line" vectorEffect="non-scaling-stroke" />
                        <line x1="0" y1={avgY} x2="100" y2={avgY} className="dash-chart-avg" vectorEffect="non-scaling-stroke" />
                    </svg>
                    <span className="dash-chart-dot" style={{ left: `${bestLeft}%`, top: `${100 - (best.value / CHART_MAX) * 100}%` }} aria-hidden="true" />
                </div>
            </div>
            <div className="dash-chart-x" aria-hidden="true">
                <span>1 Des</span>
                <span>8 Des</span>
                <span>15 Des</span>
                <span>22 Des</span>
                <span>31 Des</span>
            </div>
            <div className="dash-chart-legend">
                <span><i className="dash-legend-line" />Omzet per hari</span>
                <span><i className="dash-legend-dash" />Rata-rata {jt(rataHarian)}</span>
            </div>
        </figure>
    );
}

function PaymentBar() {
    const tints = ['var(--ds-teal)', 'color-mix(in srgb, var(--ds-teal) 66%, var(--ds-page))', 'color-mix(in srgb, var(--ds-teal) 40%, var(--ds-page))', 'color-mix(in srgb, var(--ds-teal) 20%, var(--ds-page))'];
    return (
        <div className="dash-split">
            <div className="dash-split-bar" role="img" aria-label="Komposisi metode pembayaran: QRIS 45%, Tunai 22%, Online 19%, Kartu 14%">
                {bayarRupiah.map((b, i) => (
                    <span key={b.label} style={{ width: `${(b.value / total.omzetBersih) * 100}%`, background: tints[i] }} />
                ))}
            </div>
            <ul className="dash-split-legend">
                {bayarRupiah.map((b, i) => (
                    <li key={b.label}>
                        <i style={{ background: tints[i] }} aria-hidden="true" />
                        <span className="dash-split-name">{b.label}</span>
                        <span className="dash-split-value">{Math.round((b.value / total.omzetBersih) * 100)}%</span>
                        <span className="dash-split-note">{rp(b.value)}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

export function App() {
    return (
        <FileCard lang="id">
            <Header
                title="Keuangan Kafe Senja, Desember 2026"
                fact="Data contoh"
                intro="Ringkasan satu bulan dari template laporan keuangan SAK EMKM: omzet, biaya, laba, posisi keuangan, dan arus kas. Semua angka di halaman ini adalah angka contoh di dalam spreadsheet, bukan penjualan sungguhan."
            />

            <div className="dash-kpis">
                <Kpi label="Omzet bersih" value={jt(total.omzetBersih)} note={`${rp(total.omzetKotor)} kotor − diskon ${rp(total.diskon)}`} utama />
                <Kpi label="Laba kotor" value={jt(total.labaKotor)} note={`Margin ${pct(total.marginKotor, 0)} · HPP ${pct(total.foodCost, 0)}`} />
                <Kpi label="Laba bersih" value={jt(total.labaBersih)} note={`Margin ${pct(total.marginBersih)}`} utama />
                <Kpi label="Total beban" value={jt(total.beban)} note="Gaji, sewa, operasional" />
                <Kpi label="Transaksi" value={nf.format(total.transaksi)} note={`${total.hari} hari · ${Math.round(total.transaksi / total.hari)} per hari`} />
                <Kpi label="Rata-rata per transaksi" value={rp(rataTransaksi)} note="Omzet bersih dibagi transaksi" />
            </div>

            <Group label="Omzet" heading>
                <DailyChart />
                <Facts
                    items={[
                        { label: 'Hari terbaik', value: `${hariTerbaik.label}: ${rp(hariTerbaik.value)}` },
                        { label: 'Hari terendah', value: `${hariTerendah.label}: ${rp(hariTerendah.value)}` },
                        { label: 'Rata-rata harian', value: rp(rataHarian) },
                    ]}
                />
                <Caption>Omzet harian sebelum diskon. Akhir pekan dan tanggal merah selalu di atas rata-rata.</Caption>
            </Group>

            <div className="dash-pair">
                <Group label="Komposisi" heading>
                <Bar label="Makanan" value={kategori[0].value} max={90_000_000} note={`${pct(kategori[0].value / total.omzetKotor, 0)} dari omzet`} />
                <Bar label="Minuman" value={kategori[1].value} max={90_000_000} note={`${pct(kategori[1].value / total.omzetKotor, 0)} dari omzet`} />
                <Bar label="Snack & Dessert" value={kategori[2].value} max={90_000_000} note={`${pct(kategori[2].value / total.omzetKotor, 0)} dari omzet`} />
                <Caption>Makanan menyumbang lebih dari separuh omzet. Snack &amp; dessert paling kecil, tapi marginnya lumayan.</Caption>
            </Group>

            <Group label="Pembayaran" heading>
                <PaymentBar />
                <Caption>Hampir setengah uang masuk lewat QRIS. Komisi platform online ikut tercatat sebagai beban admin Rp5,74 juta.</Caption>
            </Group>

            </div>

            <div className="dash-pair">
                <Group label="Menu" heading>
                <Rows>
                    {menuTeratas.map((item, index) => (
                        <Row
                            key={item.nama}
                            number={index + 1}
                            name={item.nama}
                            detail={`${item.kategori} · ${nf.format(item.qty)} terjual · margin ${pct(item.margin, 0)}`}
                            value={jt(item.omzet)}
                            valueKnown
                        />
                    ))}
                </Rows>
                <Caption>Sepuluh menu dengan omzet terbesar dari 21 menu contoh. Margin tertinggi di Es Teh Manis (80%) dan Americano (76%), omzet tertinggi di Ayam Geprek Sambal Matah.</Caption>
            </Group>

            <Group label="Laba rugi" heading>
                <Rows>
                    {labaRugi.map((row) => (
                        <Row key={row.label} name={row.label} detail={row.detail} value={signed(row.value)} valueKnown={row.value >= 0} />
                    ))}
                </Rows>
                <Caption>Laba bersih Rp26.957.628, atau 17,8% dari pendapatan bersih.</Caption>
            </Group>

            </div>

            <div className="dash-pair">
                <Group label="Beban" heading>
                {beban.map((b) => (
                    <Bar key={b.label} label={b.label} value={b.value} max={32_000_000} note={`${pct(b.value / total.beban, 0)} dari total beban`} />
                ))}
                <Caption>Gaji dan sewa memakai dua pertiga dari total beban operasional.</Caption>
            </Group>

            <Group label="Anggaran" heading>
                {anggaran.map((a) => (
                    <Meter key={a.label} label={a.label} target={a.target} real={a.real} capaian={a.capaian} baik={a.baik} />
                ))}
                <Caption>Anggaran setahun 2026 dibanding realisasi sampai Desember. Untuk pendapatan dan laba, makin tinggi makin baik. Untuk HPP dan beban, makin rendah makin baik.</Caption>
            </Group>

            </div>

            <div className="dash-pair">
                <Group label="Neraca" heading>
                <Rows>
                    {neraca.asetLancar.map((a) => (
                        <Row key={a.label} name={a.label} value={rp(a.value)} valueKnown />
                    ))}
                </Rows>
                <Facts
                    items={[
                        { label: 'Total aset lancar', value: rp(neraca.totalAsetLancar) },
                        { label: 'Aset tetap neto', value: rp(neraca.asetTetap) },
                        { label: 'Total aset', value: rp(neraca.totalAset) },
                        { label: 'Total liabilitas', value: rp(neraca.liabilitas) },
                        { label: 'Total ekuitas', value: rp(neraca.ekuitas) },
                    ]}
                />
                <Caption>Posisi 31 Desember 2026. Aset Rp346.957.628 sama dengan liabilitas plus ekuitas, jadi neraca seimbang.</Caption>
            </Group>

            <Group label="Arus kas" heading>
                <Rows>
                    {arusKas.map((row) => (
                        <Row key={row.label} name={row.label} detail={row.detail} value={signed(row.value)} valueKnown={row.value >= 0} />
                    ))}
                </Rows>
                <Caption>Kas naik Rp218.898.000, hampir seluruhnya dari setoran modal pemilik Rp300 juta.</Caption>
            </Group>

            </div>

            <Group label="Catatan" heading>
                <Callout title="Angka ini contoh" tone="note">
                    Semua isi halaman berasal dari data contoh di spreadsheet. Ganti angka di tab Penjualan Harian, Rekap Menu, dan Jurnal Umum supaya dashboard ini mencerminkan kafe sungguhan.
                </Callout>
                <Callout title="PPh final UMKM belum dihitung" tone="warning">
                    Pajak final UMKM 0,5% dari omzet belum dibebankan di laporan. Kalau dimasukkan, laba bersih turun sekitar Rp755.850.
                </Callout>
                <Paragraph>
                    Sumber angka: <TextLink href={meta.sumber}>Template Laporan Keuangan Cafe (SAK EMKM)</TextLink> di Google Drive, tab Penjualan Harian, Rekap Menu, Rekap Bulanan, Anggaran, Laba Rugi, Neraca, dan Arus Kas.
                </Paragraph>
            </Group>

            <Closing>Angka diambil dari spreadsheet pada {meta.dicek}. Halaman ini hanya menampilkan data, tidak mengubah apa pun di spreadsheet.</Closing>
        </FileCard>
    );
}
