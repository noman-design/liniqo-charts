'use client';
// Liniqo Charts: https://liniqo.com/charts/  MIT licence.
import React from 'react';
import { Chart, C, I, P, W, H, SEQ, arc, arcLine, fmt, lin, on, pLine, polar, sum, uid, useM } from './core';

const TAU = Math.PI * 2;

/** Pie · donut · half-donut · rose — one component, four silhouettes */
export function Pie({ data, inner = 0, half, rose, labels, center, pull, sorted, gap = 2, outer }: any) {
  const m = useM(); if (sorted) data = [...data].sort((a: any, b: any) => b.value - a.value);
  const tot = sum(data.map((d: any) => d.value)), mx = Math.max(...data.map((d: any) => d.value)), cx = W / 2, cy = half ? 158 : 100, R = half ? 128 : outer ? 68 : 84;
  const a0 = half ? -Math.PI / 2 : 0, span = half ? Math.PI : TAU; let a = a0;
  return (
    <Chart label="Pie chart" legend={data.map((d: any) => d.label)}>
      {data.map((d: any, i: number) => {
        const da = rose ? span / data.length : (d.value / tot) * span, s = a, e = a + da; a = e;
        const r1 = rose ? R * (inner + (1 - inner) * Math.sqrt(d.value / mx)) : R, r0 = R * inner, mid = (s + e) / 2, off = pull && d.value === mx ? 7 : 0;
        const [lx, ly] = polar(cx, cy, outer ? r1 + 12 : (r0 + r1) / 2 + (inner ? 0 : r1 * 0.12), mid), pc = Math.round((d.value / tot) * 100);
        return (
          <g key={i} {...m(d.label, [{ k: fmt(d.value), v: pc + '%', c: C(i) }], undefined, 'pop')} style={{ ...I(i), transformOrigin: `${cx}px ${cy}px`, transformBox: 'view-box' as any }} transform={off ? `translate(${Math.sin(mid) * off},${-Math.cos(mid) * off})` : undefined}>
            <path d={arc(cx, cy, r0, r1, s, e)} fill={C(i)} stroke="var(--surface)" strokeWidth={gap} strokeLinejoin="round" />
            {labels && pc >= 7 && <text x={lx} y={ly + 3.5} textAnchor="middle" style={outer ? { fill: 'var(--ink2)', fontWeight: 600 } : { fill: on(i), fontWeight: 600 }}>{pc}%</text>}
          </g>
        );
      })}
      {center && <g pointerEvents="none"><text className="big" x={cx} y={half ? cy - 22 : cy + 4} textAnchor="middle">{fmt(tot)}</text><text x={cx} y={half ? cy - 6 : cy + 20} textAnchor="middle">{center}</text></g>}
    </Chart>
  );
}

/** Concentric progress arcs */
export function RadialBar({ data, sweep = 360, track = true, cap = 'round', thin, labels, start = 0 }: any) {
  const m = useM(), n = data.length, cx = W / 2, cy = sweep <= 180 ? 150 : 100, R = sweep <= 180 ? 120 : 86, th = thin ? 5 : Math.min(13, (R - 22) / n - 3), step = th + (thin ? 7 : 4);
  const a0 = sweep <= 180 ? -Math.PI / 2 : (start * Math.PI) / 180, sp = (sweep / 360) * TAU;
  return (
    <Chart label="Radial bar chart" legend={labels ? undefined : data.map((d: any) => d.label)}>
      {data.map((d: any, i: number) => {
        const r = R - th / 2 - i * step;
        return <g key={i} {...m(d.label, d.value + '%', C(i))}>
          {track && <path d={arcLine(cx, cy, r, a0, a0 + sp)} fill="none" stroke={C(i)} strokeOpacity=".16" strokeWidth={th} strokeLinecap={cap} />}
          <path className="dr" pathLength={1} d={arcLine(cx, cy, r, a0, a0 + (sp * d.value) / 100)} fill="none" stroke={C(i)} strokeWidth={th} strokeLinecap={cap} />
          {labels && <text x={cx - 8} y={cy - r + 3.5} textAnchor="end">{d.label} {d.value}%</text>}
        </g>;
      })}
    </Chart>
  );
}

/** Single-value dial */
export function Gauge({ value = 68, sweep = 180, mode = 'fill', thick, needle, label = 'Health score', ticks: tks }: any) {
  const m = useM(), cx = W / 2, cy = sweep > 180 ? 108 : 150, R = sweep > 180 ? 86 : 118, th = thick ? 22 : mode === 'thin' ? 5 : 13;
  const a0 = (-sweep / 2) * (Math.PI / 180), sp = (sweep * Math.PI) / 180, av = a0 + (sp * value) / 100, r = R - th / 2;
  const zones = [['var(--s-crit)', 0, 40], ['var(--s-warn)', 40, 70], ['var(--s-good)', 70, 100]] as any[], zc = value < 40 ? zones[0][0] : value < 70 ? zones[1][0] : zones[2][0];
  const [nx, ny] = polar(cx, cy, r - th / 2 - 8, av);
  return (
    <Chart label="Gauge">
      <g {...m(label, value + ' / 100', mode === 'zones' ? zc : C(0))}>
        {mode === 'zones' ? zones.map(([c, s, e]: any, i: number) => <path key={i} className="fd" style={I(i * 3)} d={arcLine(cx, cy, r, a0 + (sp * s) / 100 + (i ? 0.025 : 0), a0 + (sp * e) / 100 - (i < 2 ? 0.025 : 0))} fill="none" stroke={c} strokeWidth={th} strokeLinecap="butt" opacity={value >= s && (value < e || e === 100) ? 1 : 0.3} />)
          : mode === 'steps' ? Array.from({ length: 30 }, (_, i) => <path key={i} className="fd" style={I(i)} d={arcLine(cx, cy, r, a0 + (sp * i) / 30 + 0.012, a0 + (sp * (i + 1)) / 30 - 0.012)} fill="none" stroke={(i + 0.5) / 30 <= value / 100 ? SEQ(0.25 + (i / 30) * 0.75) : 'var(--track-fill)'} strokeWidth={th} />)
            : <><path d={arcLine(cx, cy, r, a0, a0 + sp)} fill="none" stroke="var(--track-fill)" strokeWidth={th} strokeLinecap="round" /><path className="dr" pathLength={1} d={arcLine(cx, cy, r, a0, av)} fill="none" stroke={C(0)} strokeWidth={th} strokeLinecap="round" /></>}
        {tks && [0, 25, 50, 75, 100].map((t) => { const [tx, ty] = polar(cx, cy, R + 10, a0 + (sp * t) / 100); return <text key={t} x={tx} y={ty + 3} textAnchor="middle">{t}</text>; })}
        {needle ? <g><line className="fd" x1={cx} y1={cy} x2={nx} y2={ny} stroke="var(--ink)" strokeWidth="2.5" strokeLinecap="round" /><circle cx={cx} cy={cy} r="6" fill="var(--ink)" stroke="var(--surface)" strokeWidth="2" /><text className="big" x={cx} y={cy + 34} textAnchor="middle" style={{ fontSize: 20 }}>{value}</text></g>
          : <><text className="big" x={cx} y={cy - (sweep > 180 ? -6 : 16)} textAnchor="middle">{value}</text><text x={cx} y={cy + (sweep > 180 ? 22 : 0)} textAnchor="middle">{label}</text></>}
        {needle && sweep <= 180 && <text x={cx} y={cy - 58} textAnchor="middle">{label}</text>}
      </g>
    </Chart>
  );
}

/** One ring, one number */
export function ProgressRing({ value = 72, thick, thin, cap = 'round', segments, dashed, label = 'Storage used', color = 0 }: any) {
  const m = useM(), cx = W / 2, cy = 100, th = thick ? 20 : thin ? 4 : 11, r = 82 - th / 2, N = segments || 0;
  return (
    <Chart label="Progress ring">
      <g {...m(label, value + '%', C(color))}>
        {N ? Array.from({ length: N }, (_, i) => <path key={i} className="fd" style={I(i)} d={arcLine(cx, cy, r, (TAU * i) / N + 0.03, (TAU * (i + 1)) / N - 0.03)} fill="none" stroke={(i + 0.5) / N <= value / 100 ? C(color) : 'var(--track-fill)'} strokeWidth={th} strokeLinecap={N > 30 ? 'butt' : 'round'} />)
          : <><circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--track-fill)" strokeWidth={dashed ? 2 : th} strokeDasharray={dashed ? '2 5' : undefined} /><path className="dr" pathLength={1} d={arcLine(cx, cy, r, 0, (TAU * value) / 100)} fill="none" stroke={C(color)} strokeWidth={th} strokeLinecap={cap} /></>}
        <text className="big" x={cx} y={cy + 4} textAnchor="middle">{value}%</text><text x={cx} y={cy + 20} textAnchor="middle">{label}</text>
      </g>
    </Chart>
  );
}

export function Radar({ data, grid = 'poly', fill = true, dots, rings = 4, axisLabels = true }: any) {
  const m = useM(), { labels, series } = data, n = labels.length, cx = W / 2, cy = 102, R = 74, ang = (i: number) => (TAU * i) / n;
  const poly = (f: (i: number) => number) => pLine(labels.map((_: any, i: number) => polar(cx, cy, f(i), ang(i))) as P[]) + 'Z';
  return (
    <Chart label="Radar chart" legend={series.map((s: any) => s.name)}>
      {Array.from({ length: rings }, (_, k) => grid === 'circle' ? <circle key={k} cx={cx} cy={cy} r={(R * (k + 1)) / rings} fill="none" className="grid" /> : <path key={k} d={poly(() => (R * (k + 1)) / rings)} fill="none" className="grid" />)}
      {labels.map((l: string, i: number) => { const [x, y] = polar(cx, cy, R, ang(i)), [tx, ty] = polar(cx, cy, R + 11, ang(i)); return <g key={i}><line x1={cx} y1={cy} x2={x} y2={y} className="grid" />{axisLabels && <text x={tx} y={ty + 3.5} textAnchor={Math.abs(tx - cx) < 4 ? 'middle' : tx > cx ? 'start' : 'end'}>{l}</text>}</g>; })}
      {series.map((s: any, k: number) => (
        <g key={k} {...m(s.name, s.values.map((v: number, i: number) => ({ k: labels[i], v })), C(k), 'pop')} style={{ transformOrigin: `${cx}px ${cy}px`, transformBox: 'view-box' as any }}>
          <path d={poly((i) => (R * s.values[i]) / 100)} fill={C(k)} fillOpacity={fill ? 0.18 : 0} stroke={C(k)} strokeWidth="2" strokeLinejoin="round" />
          {dots && s.values.map((v: number, i: number) => { const [x, y] = polar(cx, cy, (R * v) / 100, ang(i)); return <circle key={i} cx={x} cy={y} r="3.5" fill={C(k)} stroke="var(--surface)" strokeWidth="1.5" />; })}
        </g>
      ))}
    </Chart>
  );
}

/** Bars wrapped around a circle */
export function RadialColumn({ data, inner = 0.34, mode = 'single', sorted, labels, round = true, track }: any) {
  const m = useM(); if (sorted) data = [...data].sort((a: any, b: any) => b.value - a.value);
  const n = data.length, cx = W / 2, cy = 100, R = labels ? 72 : 90, r0 = R * inner, mx = Math.max(...data.map((d: any) => d.value)), w = Math.min(11, ((TAU * r0) / n) * 0.72);
  return (
    <Chart label="Radial column chart">
      {data.map((d: any, i: number) => {
        const a = (TAU * (i + 0.5)) / n, r1 = r0 + ((R - r0) * d.value) / mx, [x0, y0] = polar(cx, cy, r0, a), [x1, y1] = polar(cx, cy, r1, a), [xt, yt] = polar(cx, cy, R, a), [lx, ly] = polar(cx, cy, R + 15, a);
        const col = mode === 'color' ? C(i) : mode === 'seq' ? SEQ(0.2 + (d.value / mx) * 0.8) : C(0);
        return <g key={i} {...m(d.label, fmt(d.value), col)}>
          {track && <line x1={x0} y1={y0} x2={xt} y2={yt} stroke="var(--track-fill)" strokeWidth={w} strokeLinecap={round ? 'round' : 'butt'} />}
          <line className="fd" style={I(i)} x1={x0} y1={y0} x2={x1} y2={y1} stroke={col} strokeWidth={w} strokeLinecap={round ? 'round' : 'butt'} />
          {labels && <text x={lx} y={ly + 3.5} textAnchor="middle">{d.label}</text>}
        </g>;
      })}
    </Chart>
  );
}

/** Two-level hierarchy as rings */
export function Sunburst({ data, inner = 0.3, half, labels, gap = 1.5 }: any) {
  const m = useM(), tot = sum(data.flatMap((d: any) => d.children.map((c: any) => c.value))), cx = W / 2, cy = half ? 158 : 100, R = half ? 126 : 86;
  const span = half ? Math.PI : TAU; let a = half ? -Math.PI / 2 : 0;
  const rA = R * inner, rB = rA + (R - rA) * 0.5;
  return (
    <Chart label="Sunburst chart" legend={data.map((d: any) => d.label)}>
      {data.map((d: any, i: number) => {
        const v = sum(d.children.map((c: any) => c.value)), s = a, e = a + (v / tot) * span; let ca = s; a = e;
        const [lx, ly] = polar(cx, cy, (rA + rB) / 2, (s + e) / 2);
        return <g key={i} className="pop" style={{ ...I(i * 2), transformOrigin: `${cx}px ${cy}px`, transformBox: 'view-box' as any }}>
          <path {...m(d.label, [{ k: fmt(v), v: Math.round((v / tot) * 100) + '%', c: C(i) }])} d={arc(cx, cy, rA, rB, s, e)} fill={C(i)} stroke="var(--surface)" strokeWidth={gap} />
          {d.children.map((c: any, j: number) => { const cs = ca, ce = ca + (c.value / tot) * span; ca = ce; return <path key={j} {...m(d.label + ' › ' + c.label, [{ k: fmt(c.value), v: Math.round((c.value / tot) * 100) + '%', c: C(i) }])} d={arc(cx, cy, rB, R, cs, ce)} fill={C(i)} fillOpacity={0.75 - j * 0.18} stroke="var(--surface)" strokeWidth={gap} />; })}
          {labels && e - s > 0.5 && <text x={lx} y={ly + 3.5} textAnchor="middle" pointerEvents="none" style={{ fill: on(i), fontWeight: 600 }}>{Math.round((v / tot) * 100)}%</text>}
        </g>;
      })}
    </Chart>
  );
}

/** 24-hour (or any cyclical) series in polar coordinates */
export function RadialLine({ data, mode = 'area', dots, labels = ['12am', '6am', '12pm', '6pm'] }: any) {
  const id = uid(), m = useM(), n = data.length, cx = W / 2, cy = 100, R = 78, r0 = 22, mx = Math.max(...data), r = lin(0, mx, r0, R);
  const p = data.map((v: number, i: number) => polar(cx, cy, r(v), (TAU * i) / n)) as P[];
  return (
    <Chart label="Radial line chart">
      <defs><radialGradient id={id} cx={cx} cy={cy} r={R} gradientUnits="userSpaceOnUse"><stop offset=".25" stopColor={C(0)} stopOpacity=".05" /><stop offset="1" stopColor={C(0)} stopOpacity=".5" /></radialGradient></defs>
      {[0.33, 0.66, 1].map((k) => <circle key={k} cx={cx} cy={cy} r={r0 + (R - r0) * k} fill="none" className="grid" />)}
      {labels.map((l: string, i: number) => { const [x, y] = polar(cx, cy, R + 11, (TAU * i) / labels.length); return <text key={i} x={x} y={y + 3.5} textAnchor="middle">{l}</text>; })}
      {mode === 'bars' ? data.map((v: number, i: number) => <path key={i} {...m(i + ':00', fmt(v), C(0), 'fd')} style={I(i)} d={arc(cx, cy, r0, r(v), (TAU * (i - 0.4)) / n, (TAU * (i + 0.4)) / n)} fill={SEQ(0.25 + (v / mx) * 0.75)} />)
        : <path className="pop" style={{ transformOrigin: `${cx}px ${cy}px`, transformBox: 'view-box' as any }} d={pLine(p) + 'Z'} fill={mode === 'area' ? `url(#${id})` : 'none'} stroke={C(0)} strokeWidth="2" strokeLinejoin="round" />}
      {mode !== 'bars' && p.map((q, i) => <circle key={i} {...m(i + ':00', fmt(data[i]), C(0))} cx={q[0]} cy={q[1]} r={dots ? 3.5 : 7} fill={dots ? C(0) : 'transparent'} stroke={dots ? 'var(--surface)' : 'none'} strokeWidth="1.5" />)}
    </Chart>
  );
}
