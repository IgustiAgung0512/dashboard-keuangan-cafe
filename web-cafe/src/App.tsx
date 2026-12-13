import React from 'react';
import { Closing, FileCard, Header, NavLink, Route, Routes, useLocalState } from '@instinct/files';
import { Config, DEFAULT_CONFIG, currentMonth, monthLabel } from './data';
import { Beranda, Catat, Laporan, Pengaturan } from './pages';

export function App() {
    const [cfg, setCfg, cfgSaved] = useLocalState<Config>('cfg.v1', DEFAULT_CONFIG);
    const [months, setMonths] = useLocalState<string[]>('months.v1', []);
    const [month, setMonth] = React.useState(currentMonth());

    const addMonth = (value: string) => {
        if (months.includes(value)) return;
        setMonths([...months, value].sort());
    };

    const config = cfg || DEFAULT_CONFIG;
    const monthList = months || [];

    return (
        <FileCard lang="id">
            <Header
                title={`${config.nama}: web cafe & catatan keuangan`}
                fact={monthLabel(month)}
                intro="Halaman cafe untuk tamu, plus pembukuan harian yang menghitung HPP, laba, dan kas sendiri. Catatan tersimpan di perangkat ini dan bisa diekspor ke CSV."
            />
            <nav className="file-nav" aria-label="Halaman">
                <NavLink to="/" end>Beranda</NavLink>
                <NavLink to="/catat">Catat</NavLink>
                <NavLink to="/laporan">Laporan</NavLink>
                <NavLink to="/pengaturan">Pengaturan</NavLink>
            </nav>
            <Routes>
                <Route path="/" element={<Beranda cfg={config} month={month} />} />
                <Route path="/catat" element={<Catat cfg={config} month={month} setMonth={setMonth} months={monthList} addMonth={addMonth} />} />
                <Route path="/laporan" element={<Laporan cfg={config} month={month} setMonth={setMonth} />} />
                <Route path="/pengaturan" element={<Pengaturan cfg={config} setCfg={setCfg} saved={cfgSaved} month={month} months={monthList} setMonth={setMonth} />} />
            </Routes>
            <Closing>Catatan disimpan di browser perangkat ini. Tidak ada data yang dikirim ke server.</Closing>
        </FileCard>
    );
}
