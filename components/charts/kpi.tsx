'use client';
// Liniqo Charts: https://liniqo.com/charts/  MIT licence.
import React from 'react';
import { Chart, C, Grad, I, P, W, arcLine, curves, fmt, lin, pArea, rbar, uid, useM } from './core';

const SH = 76;
function sparkGeom(data: number[], x0: number, x1: number, y0: number, y1: number) {
  const mn = Math.min(...data), mx = Math.max(...data), x = lin(0, data.length - 1, x0, x1), y = lin(mn, mx, y1, y0);
  return { p: data.map((v, i) => [x(i), y(v)] as P), x, y, mn, mx };
}

export function Sparkline({ data, curve = 'smooth', area, extremes, endDot, band, avg, color = 0 }: any) {
  const id = uid(), m = useM(), g = sparkGeom(data, 12, W - 12, 12, SH - 12), cv = curves[curve], n = data.length, mean = data.reduce((a: number, b: number) => a + b, 0) / n;
  const iMin = data.indexOf(g.mn), iMax = data.indexOf(g.mx);
  return (
    <Chart label="Sparkline" h={SH}>
      <defs><Grad id={id} c={C(color)} a={0.4} b={0} /></defs>
      {band && <rect x="12" width={W - 24} y={g.y(mean + (g.mx - g.mn) * 0.2)} height={g.y(mean - (g.mx - g.mn) * 0.2) - g.y(mean + (g.mx - g.mn) * 0.2)} rx="2" fill="var(--track-fill)" />}
      {avg && <line x1="12" x2={W - 12} y1={g.y(mean)} y2={g.y(mean)} stroke="var(--muted)" strokeDasharray="3 3" />}
      {area && <path className="fd" d={pArea(g.p, g.p.map((q) => [q[0], SH - 6] as P), cv)} fill={`url(#${id})`} />}
      <path className="dr" pathLength={1} d={cv(g.p)} fill="none" stroke={C(color)} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {extremes && [[iMax, 'var(--c3)'], [iMin, 'var(--c8)']].map(([i, c]: any) => <circle key={i} cx={g.p[i][0]} cy={g.p[i][1]} r="4" fill={c} stroke="var(--surface)" strokeWidth="2" />)}
      {endDot && <circle cx={g.p[n - 1][0]} cy={g.p[n - 1][1]} r="4" fill={C(color)} stroke="var(--surface)" strokeWidth="2" />}
      {g.p.map((q, i) => <rect key={i} {...m('Week ' + (i + 1), fmt(data[i]), C(color))} x={q[0] - (W - 24) / n / 2} y="0" width={(W - 24) / n} height={SH} fill="transparent" />)}
    </Chart>
  );
}

export function SparkBars({ data, pill, last, signed, gradient }: any) {
  const id = uid(), m = useM(), n = data.length, bw = (W - 24) / n, mx = Math.max(...data.map(Math.abs)), base = signed ? SH / 2 : SH - 10, hh = signed ? SH / 2 - 10 : SH - 22;
  return (
    <Chart label="Spark bars" h={SH}>
      <defs><Grad id={id} c={C(0)} /></defs>
      {signed && <line x1="12" x2={W - 12} y1={base} y2={base} className="base" />}
      {data.map((v: number, i: number) => { const h = Math.max(2, (Math.abs(v) / mx) * hh), neg = v < 0, col = signed ? (neg ? 'var(--c8)' : 'var(--c3)') : last && i !== n - 1 ? 'var(--mute-fill)' : C(0), w = pill ? Math.min(6, bw - 3) : bw - 3;
        return <path key={i} {...m('Day ' + (i + 1), fmt(v), col, neg ? 'gyd' : 'gy')} style={I(i)} d={rbar(12 + bw * i + (bw - w) / 2, neg ? base : base - h, w, h, pill ? 3 : 2, pill ? 'a' : neg ? 'b' : 't')} fill={gradient ? `url(#${id})` : col} />; })}
    </Chart>
  );
}

export function WinLoss({ data, shape = 'block', ties }: any) {
  const m = useM(), n = data.length, bw = (W - 24) / n, mid = SH / 2;
  return (
    <Chart label="Win / loss chart" h={SH} legend={[{ n: 'Win', c: 'var(--c3)' }, { n: 'Loss', c: 'var(--c8)' }, ...(ties ? [{ n: 'Draw', c: 'var(--mute-fill)' }] : [])]}>
      <line x1="12" x2={W - 12} y1={mid} y2={mid} className="grid" />
      {data.map((v: number, i: number) => { const r = ties ? v : v || -1, col = r > 0 ? 'var(--c3)' : r < 0 ? 'var(--c8)' : 'var(--mute-fill)', x = 12 + bw * i + 1.5, w = bw - 3, pr = { ...m('Match ' + (i + 1), r > 0 ? 'Win' : r < 0 ? 'Loss' : 'Draw', col, 'pop'), style: I(i), fill: col };
        return shape === 'dot' ? <circle key={i} {...pr} cx={x + w / 2} cy={mid - r * 14} r={Math.min(5, w / 2)} /> : r === 0 ? <rect key={i} {...pr} x={x} y={mid - 2.5} width={w} height="5" rx="2" /> : <path key={i} {...pr} d={rbar(x, r > 0 ? mid - 22 : mid + 2, w, 20, shape === 'pill' ? 99 : 3, shape === 'pill' ? 'a' : r > 0 ? 't' : 'b')} />; })}
    </Chart>
  );
}

export function Meter({ value = 64, mode = 'fill', target, thick, label = 'Disk usage', unit = '%' }: any) {
  const id = uid(), m = useM(), x0 = 14, x1 = W - 14, w = x1 - x0, bh = thick ? 16 : 8, y = 44, sev = value < 60 ? 'var(--c1)' : value < 85 ? 'var(--s-warn)' : 'var(--s-crit)', col = mode === 'severity' ? sev : C(0);
  return (
    <Chart label="Meter" h={SH}>
      <defs><Grad id={id} c={col} h a={1} b={0.4} /></defs>
      <g {...m(label, value + unit, col)}>
        <rect x="0" y="0" width={W} height={SH} fill="transparent" />
        <text x={x0} y="26" style={{ fill: 'var(--ink2)', fontSize: 11 }}>{label}</text><text className="big" x={x1} y="28" textAnchor="end" style={{ fontSize: 17 }}>{value}{unit}</text>
        {mode === 'ticks' ? <>
          <rect className="gx" x={x0} y={y} width={(w * value) / 100 - 5} height={bh} rx="2" fill={`url(#${id})`} />
          <text x={x0 + (w * value) / 100 - 11} y={y + bh / 2 + 3.5} textAnchor="end" style={{ fill: 'var(--on1)', fontWeight: 600, display: thick ? 'block' : 'none' }}>{value}{unit}</text>
          <line x1={x0 + (w * value) / 100} x2={x0 + (w * value) / 100} y1={y - 7} y2={y + bh} stroke={col} strokeWidth="2.5" strokeLinecap="round" /><circle cx={x0 + (w * value) / 100} cy={y - 7} r="3" fill={col} />
          {Array.from({ length: Math.floor((w * (1 - value / 100) - 6) / 6) }, (_, k) => <rect key={k} className="fd" style={I(k)} x={x0 + (w * value) / 100 + 6 + k * 6} y={y} width="2" height={bh} rx="1" fill="var(--mute-fill)" />)}
        </> : mode === 'segments' ? Array.from({ length: 24 }, (_, k) => <rect key={k} className="fd" style={I(k)} x={x0 + (w / 24) * k} y={y} width={w / 24 - 2.5} height={bh} rx="1.5" fill={(k + 0.5) / 24 <= value / 100 ? col : 'var(--track-fill)'} />)
          : <><rect x={x0} y={y} width={w} height={bh} rx={Math.min(2, bh / 2)} fill={col} opacity=".16" /><rect className="gx" x={x0} y={y} width={(w * value) / 100} height={bh} rx={Math.min(2, bh / 2)} fill={mode === 'gradient' ? `url(#${id})` : col} /></>}
        {target != null && <><rect x={x0 + (w * target) / 100 - 1.25} y={y - 4} width="2.5" height={bh + 8} rx="1" fill="var(--ink)" /><text x={x0 + (w * target) / 100} y={y + bh + 16} textAnchor="middle">Target {target}{unit}</text></>}
      </g>
    </Chart>
  );
}

export function StatTile({ label = 'Monthly revenue', value = '$84.2K', delta = 12.4, data, spark = 'none', good = true }: any) {
  const id = uid(), m = useM(), h = 104, up = delta >= 0, ok = up === good, g = data ? sparkGeom(data, spark === 'bars' ? 180 : 170, W - 14, 58, h - 14) : null, n = data?.length || 0;
  return (
    <Chart label={label} h={h}>
      <defs><Grad id={id} c={C(0)} a={0.35} b={0} /></defs>
      <g {...m(label, [{ k: 'Now', v: value, c: C(0) }, ...(delta != null ? [{ k: 'vs last month', v: (up ? '+' : '') + delta + '%' }] : [])])}>
        <rect x="0" y="0" width={W} height={h} fill="transparent" />
        <text x="14" y="24" style={{ fill: 'var(--ink2)', fontSize: 11 }}>{label}</text>
        <text className="big" x="14" y="62" style={{ fontSize: 30 }}>{value}</text>
        {delta != null && <g><rect x="14" y="74" width="58" height="18" rx="2" fill={ok ? 'var(--s-good)' : 'var(--s-crit)'} opacity=".14" /><path d={up ? 'M22,86l4,-6l4,6Z' : 'M22,80l4,6l4,-6Z'} fill={ok ? 'var(--good-ink)' : 'var(--s-crit)'} /><text x="34" y="86.5" style={{ fill: ok ? 'var(--good-ink)' : 'var(--s-crit)', fontWeight: 600 }}>{Math.abs(delta)}%</text><text x="78" y="86.5">vs last month</text></g>}
        {g && spark === 'bars' && data.map((v: number, i: number) => { const bw = (W - 14 - 180) / n, hh = Math.max(2, ((v - g.mn * 0.6) / (g.mx - g.mn * 0.6)) * 42); return <path key={i} className="gy" style={I(i)} d={rbar(180 + bw * i, h - 14 - hh, bw - 2.5, hh, 2)} fill={i === n - 1 ? C(0) : 'var(--mute-fill)'} />; })}
        {g && (spark === 'line' || spark === 'area') && <>{spark === 'area' && <path className="fd" d={pArea(g.p, g.p.map((q) => [q[0], h - 8] as P), curves.smooth)} fill={`url(#${id})`} />}<path className="dr" pathLength={1} d={curves.smooth(g.p)} fill="none" stroke={C(0)} strokeWidth="2" strokeLinecap="round" /><circle cx={g.p[n - 1][0]} cy={g.p[n - 1][1]} r="3.5" fill={C(0)} stroke="var(--surface)" strokeWidth="2" /></>}
        {spark === 'ring' && <g><circle cx={W - 46} cy="52" r="26" fill="none" stroke="var(--track-fill)" strokeWidth="7" /><path className="dr" pathLength={1} d={arcLine(W - 46, 52, 26, 0, Math.PI * 2 * 0.72)} fill="none" stroke={C(0)} strokeWidth="7" strokeLinecap="round" /><text className="v" x={W - 46} y="56" textAnchor="middle">72%</text></g>}
      </g>
    </Chart>
  );
}

/** Dotted column sparkline */
export function DotMatrix({ data, rows = 6, shape = 'dot', ghost, fade, color = 0 }: any) {
  const m = useM(), n = data.length, pitch = (W - 24) / n, r = Math.min(pitch, (SH - 16) / rows) / 2 - 1.1, mx = Math.max(...data), ph = (SH - 16) / rows;
  return (
    <Chart label="Dot matrix" h={SH}>
      {data.map((v: number, i: number) => { const k = Math.max(1, Math.round((v / mx) * rows)), cx = 12 + pitch * (i + 0.5);
        return <g key={i} {...m('Day ' + (i + 1), fmt(v), C(color))}><rect x={cx - pitch / 2} y="0" width={pitch} height={SH} fill="transparent" />
          {Array.from({ length: rows }, (_, j) => { const onn = j < k; if (!onn && !ghost) return null; const cy = SH - 8 - ph * (j + 0.5), pr = { className: onn ? 'pop' : undefined, style: I(i + j), fill: onn ? C(color) : 'var(--track-fill)', opacity: onn && fade ? 0.35 + (0.65 * (j + 1)) / k : 1 };
            return shape === 'square' ? <rect key={j} {...pr} x={cx - r} y={cy - r} width={r * 2} height={r * 2} rx="1.5" /> : <circle key={j} {...pr} cx={cx} cy={cy} r={r} />; })}</g>; })}
    </Chart>
  );
}
