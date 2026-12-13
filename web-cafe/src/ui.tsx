import React from 'react';
import { rp, rpShort, num, numText } from './data';

export function Kpi({ label, value, note, utama }: { label: string; value: string; note?: string; utama?: boolean }) {
    return (
        <div className={`app-kpi${utama ? ' app-kpi--utama' : ''}`}>
            <span className="app-kpi-label">{label}</span>
            <span className="app-kpi-value">{value}</span>
            {note ? <span className="app-kpi-note">{note}</span> : null}
        </div>
    );
}

export function Field({ label, value, onChange, placeholder, type = 'text', inputMode, hint }: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    type?: string;
    inputMode?: 'text' | 'numeric' | 'decimal';
    hint?: string;
}) {
    return (
        <label className="app-field">
            <span className="app-field-label">{label}</span>
            <input
                className="app-input"
                type={type}
                inputMode={inputMode}
                value={value}
                placeholder={placeholder}
                onChange={(event) => onChange(event.target.value)}
            />
            {hint ? <span className="app-field-hint">{hint}</span> : null}
        </label>
    );
}

export function MoneyField({ label, value, onChange, hint }: { label: string; value: number; onChange: (value: number) => void; hint?: string }) {
    return (
        <Field
            label={label}
            value={numText(value)}
            inputMode="numeric"
            placeholder="0"
            onChange={(text) => onChange(num(text))}
            hint={hint}
        />
    );
}

export function Picker({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) {
    return (
        <div className="app-field">
            <span className="app-field-label">{label}</span>
            <div className="app-chips" role="group" aria-label={label}>
                {options.map((option) => (
                    <button
                        key={option}
                        type="button"
                        className={`app-chip${option === value ? ' app-chip--on' : ''}`}
                        onClick={() => onChange(option)}
                    >
                        {option}
                    </button>
                ))}
            </div>
        </div>
    );
}

export function Bar({ label, value, max, note }: { label: string; value: number; max: number; note?: string }) {
    const width = Math.max(2, Math.min(100, max ? (value / max) * 100 : 0));
    return (
        <div className="app-bar">
            <div className="app-bar-top">
                <span className="app-bar-label">{label}</span>
                <span className="app-bar-value">{rpShort(value)}</span>
            </div>
            <div className="app-bar-track">
                <div className="app-bar-fill" style={{ width: `${width}%` }} />
            </div>
            {note ? <span className="app-bar-note">{note}</span> : null}
        </div>
    );
}

export function Meter({ label, target, real, capaian }: { label: string; target: number; real: number; capaian: number }) {
    const width = Math.min(100, Math.max(0, capaian * 100));
    return (
        <div className="app-meter">
            <div className="app-meter-top">
                <span className="app-meter-label">{label}</span>
                <span className="app-meter-value">{rpShort(real)}</span>
            </div>
            <div className="app-meter-track">
                <div className="app-meter-fill" style={{ width: `${width}%` }} />
            </div>
            <div className="app-meter-note">
                Target {rpShort(target)} · capaian {Math.round(capaian * 100)}%
            </div>
        </div>
    );
}

export function DailyChart({ points, average }: { points: Array<{ label: string; value: number }>; average: number }) {
    const n = points.length;
    const max = Math.max(1, ...points.map((p) => p.value), average * 1.2);
    const pts = points.map((p, i) => `${((i / Math.max(1, n - 1)) * 100).toFixed(2)},${(100 - (p.value / max) * 100).toFixed(2)}`);
    const avgY = 100 - (average / max) * 100;
    const best = points.reduce((a, b) => (b.value > a.value ? b : a), points[0] || { label: '', value: 0 });
    const xLabels = n === 0 ? [] : n === 1 ? [points[0].label] : n === 2 ? [points[0].label, points[1].label] : [points[0].label, points[Math.floor(n / 2)].label, points[n - 1].label];
    const bestIndex = points.findIndex((p) => p === best);
    return (
        <figure className="app-chart">
            <figcaption className="app-chart-head">
                <span className="app-chart-title">Omzet harian</span>
                <span className="app-chart-sub">
                    {n} hari tercatat · puncak {best.label} {rpShort(best.value)}
                </span>
            </figcaption>
            <div className="app-chart-plot">
                <div className="app-chart-axis" aria-hidden="true">
                    <span>{rpShort(max)}</span>
                    <span>{rpShort(max / 2)}</span>
                    <span>0</span>
                </div>
                <div className="app-chart-canvas" role="img" aria-label={`Grafik omzet harian, ${n} hari, rata-rata ${rp(average)}`}>
                    <div className="app-chart-grid" aria-hidden="true"><i /><i /><i /></div>
                    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                        <polygon points={`0,100 ${pts.join(' ')} 100,100`} className="app-chart-area" />
                        <polyline points={pts.join(' ')} className="app-chart-line" vectorEffect="non-scaling-stroke" />
                        {average > 0 ? <line x1="0" y1={avgY} x2="100" y2={avgY} className="app-chart-avg" vectorEffect="non-scaling-stroke" /> : null}
                    </svg>
                    {bestIndex >= 0 && best.value > 0 ? (
                        <span
                            className="app-chart-dot"
                            style={{ left: `${(bestIndex / Math.max(1, n - 1)) * 100}%`, top: `${100 - (best.value / max) * 100}%` }}
                            aria-hidden="true"
                        />
                    ) : null}
                </div>
            </div>
            <div className="app-chart-x" aria-hidden="true">
                {xLabels.map((label, index) => <span key={`${label}-${index}`}>{label}</span>)}
            </div>
            <div className="app-chart-legend">
                <span><i className="app-legend-line" />Omzet bersih per hari</span>
                <span><i className="app-legend-dash" />Rata-rata {rpShort(average)}</span>
            </div>
        </figure>
    );
}

export function SplitBar({ parts }: { parts: Array<{ label: string; value: number }> }) {
    const total = parts.reduce((sum, p) => sum + p.value, 0);
    const tints = [
        'var(--ds-teal)',
        'color-mix(in srgb, var(--ds-teal) 66%, var(--ds-page))',
        'color-mix(in srgb, var(--ds-teal) 40%, var(--ds-page))',
        'color-mix(in srgb, var(--ds-teal) 20%, var(--ds-page))',
    ];
    if (!total) return <p className="app-muted">Belum ada pembayaran tercatat di bulan ini.</p>;
    return (
        <div className="app-split">
            <div className="app-split-bar" role="img" aria-label={parts.map((p) => `${p.label} ${Math.round((p.value / total) * 100)}%`).join(', ')}>
                {parts.map((p, i) => (
                    <span key={p.label} style={{ width: `${(p.value / total) * 100}%`, background: tints[i % tints.length] }} />
                ))}
            </div>
            <ul className="app-split-legend">
                {parts.map((p, i) => (
                    <li key={p.label}>
                        <i style={{ background: tints[i % tints.length] }} aria-hidden="true" />
                        <span className="app-split-name">{p.label}</span>
                        <span className="app-split-value">{Math.round((p.value / total) * 100)}%</span>
                        <span className="app-split-note">{rp(p.value)}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

export function Rows({ children }: { children: React.ReactNode }) {
    return <div className="app-rows">{children}</div>;
}

export function Line({ name, detail, value, strong }: { name: string; detail?: string; value: string; strong?: boolean }) {
    return (
        <div className={`app-line${strong ? ' app-line--strong' : ''}`}>
            <span className="app-line-name">{name}</span>
            <span className="app-line-value">{value}</span>
            {detail ? <span className="app-line-detail">{detail}</span> : null}
        </div>
    );
}

export function MonthPicker({ label, onPrev, onNext }: { label: string; onPrev: () => void; onNext: () => void }) {
    return (
        <div className="app-month">
            <button type="button" className="app-month-btn" onClick={onPrev} aria-label="Bulan sebelumnya">‹</button>
            <span className="app-month-label">{label}</span>
            <button type="button" className="app-month-btn" onClick={onNext} aria-label="Bulan berikutnya">›</button>
        </div>
    );
}
