import React from 'react';
import { Callout, Caption, CopyButton, FileButton, Group, Link, Paragraph } from '@instinct/files';
import { useLocalState } from '@instinct/files';
import {
    Config,
    EMPTY_MONTH,
    Expense,
    MonthData,
    Sale,
    contohMonth,
    currentMonth,
    dayLabel,
    monthLabel,
    num,
    numText,
    pct,
    rp,
    rpShort,
    saleTotals,
    monthReport,
    shiftMonth,
    todayISO,
    toCSV,
} from './data';
import { Bar, DailyChart, Field, Kpi, Line, Meter, MoneyField, MonthPicker, Picker, Rows, SplitBar } from './ui';

const TARGET_TAHUN = { omzet: 180_000_000, laba: 40_000_000 };

function useMonth(month: string) {
    return useLocalState<MonthData>(`p.${month}`, EMPTY_MONTH);
}

function StorageNote({ saved }: { saved: { ready: boolean; message?: string } }) {
    const message = saved.message || '';
    const text = /not saved/i.test(message)
        ? 'Tidak tersimpan: perubahan hanya bertahan selama halaman ini terbuka. Buka File ini dari akun pemilik supaya tersimpan.'
        : saved.ready
            ? 'Tersimpan di perangkat ini.'
            : 'Menyiapkan penyimpanan…';
    return <p className={`app-saved${/not saved/i.test(message) ? ' app-saved--warn' : ''}`} role="status">{text}</p>;
}

export function Beranda({ cfg, month }: { cfg: Config; month: string }) {
    return (
        <>
            <section className="app-hero">
                <p className="app-hero-eyebrow">Kafe & pencatatan keuangan</p>
                <h1 className="app-hero-title">{cfg.nama}</h1>
                <p className="app-hero-tagline">{cfg.tagline}</p>
                <div className="app-hero-actions">
                    <Link className="file-button app-cta" data-variant="primary" to="/catat">Catat penjualan hari ini</Link>
                    <Link className="file-button app-cta" data-variant="secondary" to="/laporan">Lihat laporan {monthLabel(month)}</Link>
                </div>
                <dl className="app-hero-facts">
                    <div><dt>Buka</dt><dd>{cfg.jam}</dd></div>
                    <div><dt>Alamat</dt><dd>{cfg.alamat}</dd></div>
                    <div><dt>Telepon</dt><dd>{cfg.telp}</dd></div>
                    <div><dt>Instagram</dt><dd>{cfg.ig}</dd></div>
                </dl>
            </section>

            <div className="app-cards">
                <div className="app-card">
                    <span className="app-card-num">1</span>
                    <h2 className="app-card-title">Catat harian</h2>
                    <p className="app-card-text">Isi transaksi, omzet makanan, minuman, snack, diskon, dan cara bayar. HPP, laba kotor, dan selisih kas langsung kehitung.</p>
                </div>
                <div className="app-card">
                    <span className="app-card-num">2</span>
                    <h2 className="app-card-title">Pengeluaran</h2>
                    <p className="app-card-text">Catat belanja bahan, gaji, sewa, listrik, komisi platform. Semua masuk ke laba rugi bulan itu.</p>
                </div>
                <div className="app-card">
                    <span className="app-card-num">3</span>
                    <h2 className="app-card-title">Laporan otomatis</h2>
                    <p className="app-card-text">Laba rugi, margin, food cost, kas masuk dan keluar, plus grafik omzet harian dan beban per pos.</p>
                </div>
            </div>

            <Callout title="Data disimpan di perangkat ini" tone="note">
                Catatan disimpan di browser yang kamu pakai, bukan di server. Kalau dibuka dari HP lain atau setelah data browser dibersihkan, catatannya tidak ikut. Pakai tombol ekspor CSV di halaman laporan untuk menyimpan salinan.
            </Callout>
        </>
    );
}

export function Catat({ cfg, month, setMonth, months, addMonth }: {
    cfg: Config;
    month: string;
    setMonth: (month: string) => void;
    months: string[];
    addMonth: (month: string) => void;
}) {
    return (
        <>
            <Group label="Pencatatan" heading>
                <MonthPicker label={monthLabel(month)} onPrev={() => setMonth(shiftMonth(month, -1))} onNext={() => setMonth(shiftMonth(month, 1))} />
                <MonthEditor key={month} cfg={cfg} month={month} addMonth={addMonth} />
            </Group>
        </>
    );
}

function MonthEditor({ cfg, month, addMonth }: { cfg: Config; month: string; addMonth: (month: string) => void }) {
    const [data, setData, saved] = useMonth(month);
    const [tanggal, setTanggal] = React.useState(() => {
        const today = todayISO();
        return today.slice(0, 7) === month ? today : `${month}-01`;
    });
    const [sale, setSale] = React.useState<Sale>({ d: '', trx: 0, makan: 0, minum: 0, snack: 0, diskon: 0, tunai: 0, qris: 0, kartu: 0, online: 0 });
    const [exp, setExp] = React.useState<Expense>({ id: '', d: '', cat: cfg.kategori[0] || 'Bahan baku', amount: 0, note: '' });
    const [notice, setNotice] = React.useState('');

    const draft = { ...sale, d: tanggal };
    const totals = saleTotals(draft, cfg.targetHpp);
    const safeData = data || EMPTY_MONTH;
    const report = monthReport(safeData, cfg);

    const save = (next: MonthData, message: string) => {
        if (!saved.ready) return;
        setData(next);
        addMonth(month);
        setNotice(message);
    };

    const simpanPenjualan = () => {
        if (!tanggal) return setNotice('Isi tanggal dulu.');
        if (!draft.makan && !draft.minum && !draft.snack) return setNotice('Isi minimal satu omzet kategori.');
        const others = safeData.s.filter((row) => row.d !== tanggal);
        const replaced = others.length !== safeData.s.length;
        save({ ...safeData, s: [...others, draft].sort((a, b) => a.d.localeCompare(b.d)) }, replaced ? `Penjualan ${dayLabel(tanggal)} diperbarui.` : `Penjualan ${dayLabel(tanggal)} tersimpan.`);
        setSale({ d: '', trx: 0, makan: 0, minum: 0, snack: 0, diskon: 0, tunai: 0, qris: 0, kartu: 0, online: 0 });
    };

    const simpanPengeluaran = () => {
        if (!exp.amount) return setNotice('Isi jumlah pengeluaran dulu.');
        const entry: Expense = { ...exp, id: exp.id || `e-${Date.now()}`, d: exp.d || tanggal };
        const exists = safeData.e.some((row) => row.id === entry.id);
        const list = exists ? safeData.e.map((row) => (row.id === entry.id ? entry : row)) : [...safeData.e, entry];
        save({ ...safeData, e: list.sort((a, b) => a.d.localeCompare(b.d)) }, `Pengeluaran ${rp(entry.amount)} tersimpan.`);
        setExp({ id: '', d: '', cat: exp.cat, amount: 0, note: '' });
    };

    const hapusSale = (d: string) => save({ ...safeData, s: safeData.s.filter((row) => row.d !== d) }, `Penjualan ${dayLabel(d)} dihapus.`);
    const hapusExp = (id: string) => save({ ...safeData, e: safeData.e.filter((row) => row.id !== id) }, 'Pengeluaran dihapus.');

    const isiTunai = () => {
        const rest = totals.bersih - draft.qris - draft.kartu - draft.online;
        setSale({ ...sale, tunai: Math.max(0, rest) });
    };

    return (
        <>
            <div className="app-kpis">
                <Kpi label="Omzet bersih bulan ini" value={rpShort(report.bersih)} note={`${report.hari} hari tercatat`} utama />
                <Kpi label="Laba bersih" value={rpShort(report.labaBersih)} note={`Margin ${pct(report.marginBersih)}`} utama />
                <Kpi label="Beban" value={rpShort(report.beban)} note={`${safeData.e.length} catatan`} />
            </div>
            <StorageNote saved={saved} />

            <div className="app-panel">
                <h3 className="app-panel-title">Penjualan harian</h3>
                <div className="app-grid">
                    <Field label="Tanggal" type="date" value={tanggal} onChange={setTanggal} />
                    <Field label="Jumlah transaksi" inputMode="numeric" value={numText(sale.trx)} onChange={(t) => setSale({ ...sale, trx: num(t) })} placeholder="0" />
                    <MoneyField label="Omzet makanan" value={sale.makan} onChange={(v) => setSale({ ...sale, makan: v })} />
                    <MoneyField label="Omzet minuman" value={sale.minum} onChange={(v) => setSale({ ...sale, minum: v })} />
                    <MoneyField label="Omzet snack & dessert" value={sale.snack} onChange={(v) => setSale({ ...sale, snack: v })} />
                    <MoneyField label="Diskon & promo" value={sale.diskon} onChange={(v) => setSale({ ...sale, diskon: v })} />
                    <MoneyField label="Bayar tunai" value={sale.tunai} onChange={(v) => setSale({ ...sale, tunai: v })} />
                    <MoneyField label="QRIS" value={sale.qris} onChange={(v) => setSale({ ...sale, qris: v })} />
                    <MoneyField label="Kartu debit/kredit" value={sale.kartu} onChange={(v) => setSale({ ...sale, kartu: v })} />
                    <MoneyField label="Online (GoFood, Grab)" value={sale.online} onChange={(v) => setSale({ ...sale, online: v })} />
                </div>
                <div className="app-summary">
                    <Line name="Omzet kotor" value={rp(totals.kotor)} />
                    <Line name="Omzet bersih" value={rp(totals.bersih)} strong />
                    <Line name={`HPP perkiraan (${pct(cfg.targetHpp, 0)} dari omzet bersih)`} value={rp(totals.hpp)} />
                    <Line name="Laba kotor" value={rp(totals.labaKotor)} strong />
                    <Line name="Total pembayaran" value={rp(totals.bayar)} />
                    <Line
                        name="Selisih kas"
                        value={rp(totals.selisih)}
                        detail={totals.selisih === 0 ? 'Cocok' : 'Tunai dan pembayaran lain belum sama dengan omzet bersih'}
                    />
                </div>
                {totals.selisih !== 0 && totals.bersih > 0 ? (
                    <button type="button" className="app-link-btn" onClick={isiTunai}>Isi tunai otomatis supaya selisih 0</button>
                ) : null}
                <div className="app-actions">
                    <FileButton variant="primary" onClick={simpanPenjualan}>Simpan penjualan</FileButton>
                </div>
            </div>

            <div className="app-panel">
                <h3 className="app-panel-title">Pengeluaran</h3>
                <div className="app-grid">
                    <Field label="Tanggal" type="date" value={exp.d || tanggal} onChange={(v) => setExp({ ...exp, d: v })} />
                    <MoneyField label="Jumlah" value={exp.amount} onChange={(v) => setExp({ ...exp, amount: v })} />
                    <Field label="Keterangan" value={exp.note} onChange={(v) => setExp({ ...exp, note: v })} placeholder="misal belanja bahan minggu 1" />
                </div>
                <Picker label="Kategori" value={exp.cat} options={cfg.kategori} onChange={(v) => setExp({ ...exp, cat: v })} />
                <div className="app-actions">
                    <FileButton variant="primary" onClick={simpanPengeluaran}>Simpan pengeluaran</FileButton>
                </div>
            </div>

            {notice ? <p className="app-notice" role="status">{notice}</p> : null}

            <Group label={`Catatan ${monthLabel(month)}`} heading>
                <h3 className="app-panel-title">Penjualan tersimpan</h3>
                {safeData.s.length === 0 ? <p className="app-muted">Belum ada penjualan di bulan ini.</p> : (
                    <div className="app-list">
                        {[...safeData.s].sort((a, b) => b.d.localeCompare(a.d)).map((row) => {
                            const t = saleTotals(row, cfg.targetHpp);
                            return (
                                <div className="app-row" key={row.d}>
                                    <div className="app-row-main">
                                        <span className="app-row-title">{dayLabel(row.d)}</span>
                                        <span className="app-row-detail">{row.trx} transaksi · {rp(t.bersih)} bersih</span>
                                    </div>
                                    <span className="app-row-value">{rpShort(t.labaKotor)}</span>
                                    <button type="button" className="app-row-del" onClick={() => hapusSale(row.d)} aria-label={`Hapus penjualan ${dayLabel(row.d)}`}>Hapus</button>
                                </div>
                            );
                        })}
                    </div>
                )}
                <h3 className="app-panel-title">Pengeluaran tersimpan</h3>
                {safeData.e.length === 0 ? <p className="app-muted">Belum ada pengeluaran di bulan ini.</p> : (
                    <div className="app-list">
                        {[...safeData.e].sort((a, b) => b.d.localeCompare(a.d)).map((row) => (
                            <div className="app-row" key={row.id}>
                                <div className="app-row-main">
                                    <span className="app-row-title">{row.cat}</span>
                                    <span className="app-row-detail">{dayLabel(row.d)}{row.note ? ` · ${row.note}` : ''}</span>
                                </div>
                                <span className="app-row-value">{rp(row.amount)}</span>
                                <button type="button" className="app-row-del" onClick={() => hapusExp(row.id)} aria-label={`Hapus pengeluaran ${row.cat}`}>Hapus</button>
                            </div>
                        ))}
                    </div>
                )}
            </Group>
        </>
    );
}

export function Laporan({ cfg, month, setMonth }: { cfg: Config; month: string; setMonth: (month: string) => void }) {
    return (
        <Group label="Laporan" heading>
            <MonthPicker label={monthLabel(month)} onPrev={() => setMonth(shiftMonth(month, -1))} onNext={() => setMonth(shiftMonth(month, 1))} />
            <MonthView key={month} cfg={cfg} month={month} />
        </Group>
    );
}

function MonthView({ cfg, month }: { cfg: Config; month: string }) {
    const [data] = useMonth(month);
    const safeData = data || EMPTY_MONTH;
    const r = monthReport(safeData, cfg);
    const saldoAwal = cfg.saldoKas + cfg.saldoBank;
    const saldoAkhir = saldoAwal + r.bayar - r.kasKeluar;
    const points = [...safeData.s].sort((a, b) => a.d.localeCompare(b.d)).map((s) => ({ label: dayLabel(s.d), value: saleTotals(s, cfg.targetHpp).bersih }));
    const maxBeban = Math.max(1, ...r.perKategori.map(([, v]) => v));

    if (!safeData.s.length && !safeData.e.length) {
        return (
            <Callout title="Belum ada data bulan ini" tone="note">
                Buka halaman Catat untuk mengisi penjualan dan pengeluaran {monthLabel(month)}, atau isi data contoh dari halaman Pengaturan.
            </Callout>
        );
    }

    return (
        <>
            <div className="app-kpis">
                <Kpi label="Omzet bersih" value={rpShort(r.bersih)} note={`${r.hari} hari · ${r.trx} transaksi`} utama />
                <Kpi label="Laba kotor" value={rpShort(r.labaKotor)} note={`Margin ${pct(r.marginKotor, 0)} · food cost ${pct(r.foodCost, 0)}`} />
                <Kpi label="Laba bersih" value={rpShort(r.labaBersih)} note={`Margin ${pct(r.marginBersih)}`} utama />
                <Kpi label="Beban" value={rpShort(r.beban)} note={`${safeData.e.length} catatan`} />
                <Kpi label="Rata-rata transaksi" value={rpShort(r.rataTransaksi)} note="Omzet bersih dibagi transaksi" />
                <Kpi label="Kas akhir" value={rpShort(saldoAkhir)} note="Saldo awal + masuk − keluar" />
            </div>

            <DailyChart points={points} average={r.hari ? r.bersih / r.hari : 0} />
            <Caption>Omzet bersih per hari setelah diskon. Garis putus-putus adalah rata-rata harian bulan ini.</Caption>

            <div className="app-panel">
                <h3 className="app-panel-title">Laba rugi {monthLabel(month)}</h3>
                <div className="app-summary">
                    <Line name="Omzet kotor" value={rp(r.kotor)} detail={`Makanan, minuman, snack`} />
                    <Line name="Diskon & promo" value={r.diskon ? `−${rp(r.diskon)}` : rp(0)} />
                    <Line name="Omzet bersih" value={rp(r.bersih)} strong />
                    <Line
                        name={cfg.hppMode === 'riil' ? 'HPP dari belanja bahan baku' : `HPP (${pct(cfg.targetHpp, 0)} dari omzet bersih)`}
                        value={r.hpp ? `−${rp(r.hpp)}` : rp(0)}
                        detail={`${pct(r.foodCost)} dari omzet bersih${cfg.hppMode === 'riil' ? ' · dari catatan pengeluaran bahan baku' : ' · perkiraan dari target'}`}
                    />
                    <Line name="Laba kotor" value={rp(r.labaKotor)} strong />
                    <Line name="Total beban" value={r.beban ? `−${rp(r.beban)}` : rp(0)} detail={`${pct(r.bersih ? r.beban / r.bersih : 0)} dari omzet bersih`} />
                    <Line name="Laba bersih" value={rp(r.labaBersih)} strong detail={`Margin ${pct(r.marginBersih)}`} />
                </div>
            </div>

            <Group label="Kas" heading>
                <Rows>
                    <Line name="Kas masuk dari penjualan" value={rp(r.bayar)} detail="Tunai, QRIS, kartu, online" />
                    <Line name="Kas keluar untuk pengeluaran" value={r.kasKeluar ? `−${rp(r.kasKeluar)}` : rp(0)} detail={`Termasuk belanja bahan baku ${rp(r.bahanBaku)}`} />
                    <Line name="Saldo awal" value={rp(saldoAwal)} detail="Dari halaman Pengaturan" />
                    <Line name="Saldo akhir" value={rp(saldoAkhir)} strong />
                </Rows>
            </Group>

            <Group label="Pembayaran" heading>
                <SplitBar parts={[{ label: 'Tunai', value: r.tunai }, { label: 'QRIS', value: r.qris }, { label: 'Kartu', value: r.kartu }, { label: 'Online', value: r.online }]} />
            </Group>

            <Group label="Beban per pos" heading>
                {r.perKategori.length === 0 ? <p className="app-muted">Belum ada pengeluaran di bulan ini.</p> : r.perKategori.map(([cat, value]) => (
                    <Bar key={cat} label={cat} value={value} max={maxBeban} note={`${pct(r.beban ? value / r.beban : 0, 0)} dari total beban`} />
                ))}
            </Group>

            <Group label="Target tahunan" heading>
                <Meter label="Omzet setahun" target={TARGET_TAHUN.omzet} real={r.bersih} capaian={r.bersih / TARGET_TAHUN.omzet} />
                <Meter label="Laba bersih setahun" target={TARGET_TAHUN.laba} real={r.labaBersih} capaian={r.labaBersih / TARGET_TAHUN.laba} />
                <Caption>Target bawaan bisa diubah di halaman Pengaturan lewat file kode. Angka capaian di atas memakai realisasi bulan ini saja.</Caption>
            </Group>

            <Group label="Ekspor" heading>
                <Paragraph>Salin catatan bulan ini sebagai CSV, lalu tempel ke Excel atau Google Sheets. Halaman ini tidak bisa mengunduh file langsung.</Paragraph>
                <div className="app-actions">
                    <CopyButton text={toCSV(safeData, cfg.targetHpp)} label="Salin CSV bulan ini" />
                </div>
                <details className="app-details">
                    <summary>Lihat isi CSV</summary>
                    <pre className="app-pre">{toCSV(safeData, cfg.targetHpp)}</pre>
                </details>
            </Group>
        </>
    );
}

export function Pengaturan({ cfg, setCfg, saved, month, setMonth, months }: {
    cfg: Config;
    setCfg: (cfg: Config) => void;
    saved: { ready: boolean; message?: string };
    month: string;
    months: string[];
    setMonth: (month: string) => void;
}) {
    const [kategoriText, setKategoriText] = React.useState(cfg.kategori.join('\n'));

    const terapkanKategori = () => {
        const list = kategoriText.split(/[\n,]/).map((item) => item.trim()).filter(Boolean);
        if (list.length) setCfg({ ...cfg, kategori: list });
    };

    return (
        <>
            <Group label="Identitas cafe" heading>
                <div className="app-grid">
                    <Field label="Nama cafe" value={cfg.nama} onChange={(v) => setCfg({ ...cfg, nama: v })} />
                    <Field label="Tagline" value={cfg.tagline} onChange={(v) => setCfg({ ...cfg, tagline: v })} />
                    <Field label="Alamat" value={cfg.alamat} onChange={(v) => setCfg({ ...cfg, alamat: v })} />
                    <Field label="Telepon / WhatsApp" value={cfg.telp} onChange={(v) => setCfg({ ...cfg, telp: v })} />
                    <Field label="Jam buka" value={cfg.jam} onChange={(v) => setCfg({ ...cfg, jam: v })} />
                    <Field label="Instagram" value={cfg.ig} onChange={(v) => setCfg({ ...cfg, ig: v })} />
                </div>
                <StorageNote saved={saved} />
            </Group>

            <Group label="Angka dasar" heading>
                <div className="app-grid">
                    <Field
                        label="Target HPP (% dari omzet bersih)"
                        inputMode="decimal"
                        value={String(Math.round(cfg.targetHpp * 1000) / 10)}
                        onChange={(v) => setCfg({ ...cfg, targetHpp: Math.min(0.9, Math.max(0, Number(v.replace(',', '.')) || 0) / 100) })}
                        hint="Contoh: 35 artinya HPP 35% dari omzet bersih."
                    />
                    <div className="app-field">
                        <span className="app-field-label">Cara hitung HPP</span>
                        <div className="app-chips">
                            <button
                                type="button"
                                className={`app-chip${cfg.hppMode === 'persen' ? ' app-chip--on' : ''}`}
                                onClick={() => setCfg({ ...cfg, hppMode: 'persen' })}
                            >
                                Persen dari omzet ({pct(cfg.targetHpp, 0)})
                            </button>
                            <button
                                type="button"
                                className={`app-chip${cfg.hppMode === 'riil' ? ' app-chip--on' : ''}`}
                                onClick={() => setCfg({ ...cfg, hppMode: 'riil' })}
                            >
                                Belanja bahan baku tercatat
                            </button>
                        </div>
                        <span className="app-field-hint">
                            Pengeluaran berkategori Bahan baku selalu masuk HPP, tidak dihitung dua kali sebagai beban.
                        </span>
                    </div>
                    <MoneyField label="Saldo kas awal" value={cfg.saldoKas} onChange={(v) => setCfg({ ...cfg, saldoKas: v })} />
                    <MoneyField label="Saldo bank awal" value={cfg.saldoBank} onChange={(v) => setCfg({ ...cfg, saldoBank: v })} />
                </div>
            </Group>

            <Group label="Kategori pengeluaran" heading>
                <label className="app-field">
                    <span className="app-field-label">Satu kategori per baris</span>
                    <textarea className="app-input app-textarea" value={kategoriText} onChange={(e) => setKategoriText(e.target.value)} rows={8} />
                </label>
                <div className="app-actions">
                    <FileButton variant="secondary" onClick={terapkanKategori}>Simpan kategori</FileButton>
                </div>
            </Group>

            <MonthAdmin key={month} month={month} months={months} setMonth={setMonth} />
        </>
    );
}

function MonthAdmin({ month, months, setMonth }: { month: string; months: string[]; setMonth: (month: string) => void }) {
    const [monthData, setMonthData, monthSaved] = useMonth(month);
    const safe = monthData || EMPTY_MONTH;
    return (
        <Group label="Data bulan" heading>
            <MonthPicker label={monthLabel(month)} onPrev={() => setMonth(shiftMonth(month, -1))} onNext={() => setMonth(shiftMonth(month, 1))} />
            <p className="app-muted">
                {monthLabel(month)}: {safe.s.length} catatan penjualan, {safe.e.length} pengeluaran.
                {months.includes(month) ? ' Sudah pernah disimpan di perangkat ini.' : ' Belum ada data tersimpan.'}
            </p>
            <div className="app-actions app-actions--wrap">
                <FileButton
                    variant="secondary"
                    onClick={() => {
                        if (!monthSaved.ready) return;
                        setMonthData(contohMonth(month));
                    }}
                >
                    Isi data contoh bulan ini
                </FileButton>
                <FileButton
                    variant="ghost"
                    onClick={() => {
                        if (!monthSaved.ready) return;
                        setMonthData(EMPTY_MONTH);
                    }}
                >
                    Kosongkan bulan ini
                </FileButton>
            </div>
            <StorageNote saved={monthSaved} />
            <Callout title="Hati-hati" tone="warning">
                Isi data contoh menimpa catatan bulan ini. Kosongkan bulan ini menghapus semua penjualan dan pengeluaran bulan itu dan tidak bisa dibatalkan.
            </Callout>
        </Group>
    );
}
