'use client';
// Liniqo Charts: https://liniqo.com/charts/  MIT licence.
import React from 'react';
import { Chart, C, Grad, I, W, H, XAxis, YAxis, band, box, fmt, lin, on, rbar, sum, ticks, uid, useM } from './core';

const fill = (mode: string, i: number, mi: number) => (mode === 'color' ? C(i) : mode === 'max' && i !== mi ? 'var(--mute-fill)' : C(0));

export function Column({ data, mode = 'single', gradient, radius = 6, labels, grid = true, axes = true, thin, track, pill, chip, avg }: any) {
  const id = uid(), m = useM(), max = Math.max(...data.map((d: any) => d.value)), tk = ticks(0, max), mi = data.findIndex((d: any) => d.value === max);
  const b = box(axes ? { t: labels || chip ? 22 : 12 } : { l: 10, r: 10, t: labels || chip ? 22 : 10 }), s = band(data.length, b.x0, b.x1, thin ? 0.75 : 0.35, thin ? 8 : 28), y = lin(0, tk[tk.length - 1], b.y1, b.y0), mean = Math.round(data.reduce((a: number, d: any) => a + d.value, 0) / data.length);
  return (
    <Chart label="Column chart">
      <defs>{data.map((_: any, i: number) => <Grad key={i} id={id + i} c={fill(mode, i, mi)} />)}</defs>
      {axes && <YAxis b={b} tk={tk} y={y} grid={grid} />}{!axes && <line x1={b.x0} x2={b.x1} y1={b.y1} y2={b.y1} className="base" />}
      {mode === 'max' && <rect x={s.c(mi) - 14} y={b.y1 + 4.5} width="28" height="14" rx="2" fill="var(--mute-fill)" />}
      <XAxis labels={data.map((d: any) => d.label)} x={s.c} y={b.y1} />
      {data.map((d: any, i: number) => (
        <g key={i} {...m(d.label, fmt(d.value), fill(mode, i, mi))}>
          <rect x={s.x(i) - 3} y={b.y0} width={s.bw + 6} height={b.h} fill="transparent" />
          {track && <path d={rbar(s.x(i), b.y0, s.bw, b.h, pill ? 99 : radius, pill ? 'a' : 't')} fill="var(--track-fill)" />}
          <path className="gy" style={I(i)} d={rbar(s.x(i), y(d.value), s.bw, b.y1 - y(d.value), pill ? 99 : radius, pill ? 'a' : 't')} fill={gradient ? `url(#${id + i})` : fill(mode, i, mi)} />
          {labels && <text className="v fd" style={I(i + 6)} x={s.c(i)} y={y(d.value) - 5} textAnchor="middle">{fmt(d.value)}</text>}
        </g>
      ))}
      {avg && <g pointerEvents="none"><line x1={b.x0} x2={b.x1} y1={y(mean)} y2={y(mean)} stroke="var(--ink)" strokeDasharray="1 4" strokeLinecap="round" strokeWidth="1.5" /><rect x={b.x0} y={y(mean) - 8} width="40" height="16" rx="2" fill="var(--ink)" /><text x={b.x0 + 20} y={y(mean) + 3.5} textAnchor="middle" style={{ fill: 'var(--surface)', fontWeight: 600 }}>Avg {mean}</text></g>}
      {chip && <g className="pop" style={I(10)} pointerEvents="none"><rect x={s.c(mi) - 17} y={y(max) - 21} width="34" height="16" rx="2" fill={C(0)} /><text x={s.c(mi)} y={y(max) - 9.5} textAnchor="middle" style={{ fill: 'var(--on1)', fontWeight: 600 }}>{fmt(max)}</text></g>}
    </Chart>
  );
}

export function Bar({ data, mode = 'single', gradient, radius = 6, labels = true, grid, thin, track, pill, sorted }: any) {
  const id = uid(), m = useM(); if (sorted) data = [...data].sort((a: any, b: any) => b.value - a.value);
  const max = Math.max(...data.map((d: any) => d.value)), tk = ticks(0, max), mi = data.findIndex((d: any) => d.value === max);
  const b = box({ l: 66, r: labels ? 30 : 12, t: 8, b: grid ? 20 : 8 }), s = band(data.length, b.y0, b.y1, thin ? 0.7 : 0.35, thin ? 7 : 22), x = lin(0, tk[tk.length - 1], b.x0, b.x1);
  return (
    <Chart label="Bar chart">
      <defs>{data.map((_: any, i: number) => <Grad key={i} id={id + i} c={fill(mode, i, mi)} h />)}</defs>
      {grid && tk.map((t, i) => <g key={i}><line x1={x(t)} x2={x(t)} y1={b.y0} y2={b.y1} className={t ? 'grid' : 'base'} /><text x={x(t)} y={b.y1 + 13} textAnchor="middle">{fmt(t)}</text></g>)}
      {data.map((d: any, i: number) => (
        <g key={i} {...m(d.label, fmt(d.value), fill(mode, i, mi))}>
          <rect x="0" y={s.x(i) - 3} width={W} height={s.bw + 6} fill="transparent" />
          <text x={b.x0 - 8} y={s.c(i) + 3.5} textAnchor="end">{d.label}</text>
          {track && <path d={rbar(b.x0, s.x(i), b.w, s.bw, pill ? 99 : radius, pill ? 'a' : 'r')} fill="var(--track-fill)" />}
          <path className="gx" style={I(i)} d={rbar(b.x0, s.x(i), x(d.value) - b.x0, s.bw, pill ? 99 : radius, pill ? 'a' : 'r')} fill={gradient ? `url(#${id + i})` : fill(mode, i, mi)} />
          {labels && <text className="v fd" style={I(i + 4)} x={track ? b.x1 + 6 : x(d.value) + 6} y={s.c(i) + 3.5}>{fmt(d.value)}</text>}
        </g>
      ))}
    </Chart>
  );
}

export function Grouped({ data, gradient, radius = 5, grid = true, axes = true, gap = 2, labels }: any) {
  const id = uid(), m = useM(), { labels: xs, series } = data, k = series.length, tk = ticks(0, Math.max(...series.flatMap((s: any) => s.values)));
  const b = box(axes ? { t: labels ? 18 : 12 } : { l: 10, r: 10 }), s = band(xs.length, b.x0, b.x1, 0.28, 60), y = lin(0, tk[tk.length - 1], b.y1, b.y0), bw = (s.bw - gap * (k - 1)) / k;
  return (
    <Chart label="Grouped column chart" legend={series.map((s: any) => s.name)}>
      <defs>{series.map((_: any, j: number) => <Grad key={j} id={id + j} c={C(j)} />)}</defs>
      {axes && <YAxis b={b} tk={tk} y={y} grid={grid} />}{!axes && <line x1={b.x0} x2={b.x1} y1={b.y1} y2={b.y1} className="base" />}
      <XAxis labels={xs} x={s.c} y={b.y1} />
      {xs.map((l: string, i: number) => series.map((se: any, j: number) => {
        const v = se.values[i], bx = s.x(i) + j * (bw + gap);
        return <g key={i + '-' + j} {...m(l, [{ k: se.name, v: fmt(v), c: C(j) }])}>
          <path className="gy" style={I(i * k + j)} d={rbar(bx, y(v), bw, b.y1 - y(v), radius)} fill={gradient ? `url(#${id + j})` : C(j)} />
          {labels && <text className="v" x={bx + bw / 2} y={y(v) - 4} textAnchor="middle">{v}</text>}
        </g>;
      }))}
    </Chart>
  );
}

export function Stacked({ data, radius = 6, gap = 2, grid = true, axes = true, pct, totals, thin }: any) {
  const m = useM(), { labels: xs, series } = data, tot = xs.map((_: any, i: number) => sum(series.map((s: any) => s.values[i])));
  const tk = pct ? [0, 25, 50, 75, 100] : ticks(0, Math.max(...tot)), b = box(axes ? { t: totals ? 18 : 12 } : { l: 10, r: 10, t: totals ? 18 : 10 });
  const s = band(xs.length, b.x0, b.x1, thin ? 0.7 : 0.4, thin ? 10 : 26), y = lin(0, tk[tk.length - 1], b.y1, b.y0);
  return (
    <Chart label="Stacked column chart" legend={series.map((s: any) => s.name)}>
      {axes && <YAxis b={b} tk={tk} y={y} grid={grid} f={(v: number) => fmt(v) + (pct ? '%' : '')} />}{!axes && <line x1={b.x0} x2={b.x1} y1={b.y1} y2={b.y1} className="base" />}
      <XAxis labels={xs} x={s.c} y={b.y1} />
      {xs.map((l: string, i: number) => {
        let acc = 0;
        return <g key={i} className="gy" style={I(i)}>{series.map((se: any, j: number) => {
          const v = pct ? (se.values[i] / tot[i]) * 100 : se.values[i], y1 = y(acc), y0 = y(acc + v); acc += v;
          const last = j === series.length - 1, hh = Math.max(1, y1 - y0 - (last ? 0 : gap));
          return <path key={j} {...m(l, [{ k: se.name, v: fmt(se.values[i]) + (pct ? ` (${Math.round(v)}%)` : ''), c: C(j) }])} d={rbar(s.x(i), y0, s.bw, hh, last ? radius : 0)} fill={C(j)} />;
        })}{totals && <text className="v" x={s.c(i)} y={y(pct ? 100 : tot[i]) - 5} textAnchor="middle">{fmt(tot[i])}</text>}</g>;
      })}
    </Chart>
  );
}

export function StackedBar({ data, radius = 6, gap = 2, pct, labels, thin, pill }: any) {
  const m = useM(), { labels: xs, series } = data, tot = xs.map((_: any, i: number) => sum(series.map((s: any) => s.values[i])));
  const tk = pct ? [0, 25, 50, 75, 100] : ticks(0, Math.max(...tot)), b = box({ l: 66, r: 14, t: 8, b: 20 });
  const s = band(xs.length, b.y0, b.y1, thin ? 0.7 : 0.35, thin ? 8 : 22), x = lin(0, tk[tk.length - 1], b.x0, b.x1);
  return (
    <Chart label="Stacked bar chart" legend={series.map((s: any) => s.name)}>
      {tk.map((t, i) => <g key={i}><line x1={x(t)} x2={x(t)} y1={b.y0} y2={b.y1} className={t ? 'grid' : 'base'} /><text x={x(t)} y={b.y1 + 13} textAnchor="middle">{fmt(t)}{pct ? '%' : ''}</text></g>)}
      {xs.map((l: string, i: number) => {
        let acc = 0;
        return <g key={i} className="gx" style={I(i)}><text x={b.x0 - 8} y={s.c(i) + 3.5} textAnchor="end">{l}</text>{series.map((se: any, j: number) => {
          const v = pct ? (se.values[i] / tot[i]) * 100 : se.values[i], x0 = x(acc), x1 = x(acc + v); acc += v;
          const last = j === series.length - 1, first = j === 0, ww = Math.max(1, x1 - x0 - (last ? 0 : gap));
          return <g key={j} {...m(l, [{ k: se.name, v: fmt(se.values[i]) + (pct ? ` (${Math.round(v)}%)` : ''), c: C(j) }])}>
            <path d={rbar(x0, s.x(i), ww, s.bw, pill ? 99 : radius, pill ? (first && last ? 'a' : first ? 'l' : last ? 'r' : 'n') : last ? 'r' : 'n')} fill={C(j)} />
            {labels && ww > 22 && <text x={x0 + 5} y={s.c(i) + 3.5} style={{ fill: on(j), fontWeight: 600 }}>{Math.round(v)}{pct ? '%' : ''}</text>}
          </g>;
        })}</g>;
      })}
    </Chart>
  );
}

export function Diverging({ data, mode = 'sign', labels, radius = 6, sorted, thin, gradient }: any) {
  const id = uid(), m = useM(); if (sorted) data = [...data].sort((a: any, b: any) => b.value - a.value);
  const mx = Math.max(...data.map((d: any) => Math.abs(d.value))), b = box({ l: 14, r: 14, t: 8, b: 8 }), cx = W / 2, half = b.w / 2 - (labels ? 26 : 0);
  const s = band(data.length, b.y0, b.y1, thin ? 0.7 : 0.35, thin ? 7 : 20);
  return (
    <Chart label="Diverging bar chart">
      <defs><Grad id={id + 'p'} c="var(--c1)" h /><Grad id={id + 'n'} c="var(--c8)" h a={0.3} b={0.95} /></defs>
      {data.map((d: any, i: number) => {
        const pos = d.value >= 0, w = (Math.abs(d.value) / mx) * half, col = mode === 'mono' ? 'var(--c1)' : pos ? 'var(--c1)' : 'var(--c8)';
        return <g key={i} {...m(d.label, (pos ? '+' : '') + d.value + '%', col)}>
          <rect x="0" y={s.x(i) - 3} width={W} height={s.bw + 6} fill="transparent" />
          <path className={pos ? 'gx' : 'gxl'} style={I(i)} d={rbar(pos ? cx + 1 : cx - 1 - w, s.x(i), w, s.bw, radius, pos ? 'r' : 'l')} fill={gradient ? `url(#${id + (pos ? 'p' : 'n')})` : col} opacity={mode === 'mono' && !pos ? 0.45 : 1} />
          <text x={pos ? cx - 7 : cx + 7} y={s.c(i) + 3.5} textAnchor={pos ? 'end' : 'start'}>{d.label}</text>
          {labels && <text className="v" x={pos ? cx + w + 6 : cx - w - 6} y={s.c(i) + 3.5} textAnchor={pos ? 'start' : 'end'}>{pos ? '+' : ''}{d.value}%</text>}
        </g>;
      })}
      <line x1={cx} x2={cx} y1={b.y0} y2={b.y1} className="base" />
    </Chart>
  );
}

export function Lollipop({ data, horizontal, mode = 'single', big, hollow, sorted, grid = true }: any) {
  const m = useM(); if (sorted) data = [...data].sort((a: any, b: any) => b.value - a.value);
  const max = Math.max(...data.map((d: any) => d.value)), tk = ticks(0, max), mi = data.findIndex((d: any) => d.value === max), R = big ? 10 : 5;
  const b = horizontal ? box({ l: 66, r: 20, t: 8, b: 20 }) : box({ t: 16 }), s = horizontal ? band(data.length, b.y0, b.y1) : band(data.length, b.x0, b.x1);
  const v = horizontal ? lin(0, tk[tk.length - 1], b.x0, b.x1) : lin(0, tk[tk.length - 1], b.y1, b.y0);
  return (
    <Chart label="Lollipop chart">
      {horizontal ? tk.map((t, i) => <g key={i}>{grid && <line x1={v(t)} x2={v(t)} y1={b.y0} y2={b.y1} className={t ? 'grid' : 'base'} />}<text x={v(t)} y={b.y1 + 13} textAnchor="middle">{fmt(t)}</text></g>) : <><YAxis b={b} tk={tk} y={v} grid={grid} /><XAxis labels={data.map((d: any) => d.label)} x={s.c} y={b.y1} /></>}
      {data.map((d: any, i: number) => {
        const col = fill(mode, i, mi), c = s.c(i), p = v(d.value), [cx, cy] = horizontal ? [p, c] : [c, p];
        return <g key={i} {...m(d.label, fmt(d.value), col)}>
          {horizontal ? <><rect x="0" y={c - 9} width={W} height="18" fill="transparent" /><text x={b.x0 - 8} y={c + 3.5} textAnchor="end">{d.label}</text></> : <rect x={c - 12} y={b.y0} width="24" height={b.h} fill="transparent" />}
          <line className={horizontal ? 'gx' : 'gy'} style={I(i)} x1={horizontal ? b.x0 : c} y1={horizontal ? c : b.y1} x2={cx} y2={cy} stroke={col} strokeWidth="2" strokeLinecap="round" />
          <circle className="pop" style={I(i + 4)} cx={cx} cy={cy} r={R} fill={hollow ? 'var(--surface)' : col} stroke={hollow ? col : 'var(--surface)'} strokeWidth="2" />
          {big && <text x={cx} y={cy + 3.5} textAnchor="middle" style={{ fill: hollow ? 'var(--ink)' : on(mode === 'color' ? i : 0), fontWeight: 600, fontSize: 9 }}>{d.value}</text>}
        </g>;
      })}
    </Chart>
  );
}

export function Dumbbell({ data, mode = 'pair', values, sorted, big, names = ['2025', '2026'] }: any) {
  const m = useM(); if (sorted) data = [...data].sort((a: any, b: any) => (b.b - b.a) - (a.b - a.a));
  const tk = ticks(Math.min(...data.flatMap((d: any) => [d.a, d.b])), Math.max(...data.flatMap((d: any) => [d.a, d.b])));
  const b = box({ l: 66, r: 18, t: 8, b: 20 }), s = band(data.length, b.y0, b.y1), x = lin(tk[0], tk[tk.length - 1], b.x0, b.x1), R = big ? 7 : 5;
  return (
    <Chart label="Dumbbell chart" legend={mode === 'trend' ? [{ n: 'Increase', c: 'var(--c3)' }, { n: 'Decrease', c: 'var(--c8)' }] : [{ n: names[0], c: 'var(--mute-fill)' }, { n: names[1], c: C(0) }]}>
      {tk.map((t, i) => <g key={i}><line x1={x(t)} x2={x(t)} y1={b.y0} y2={b.y1} className="grid" /><text x={x(t)} y={b.y1 + 13} textAnchor="middle">{fmt(t)}</text></g>)}
      {data.map((d: any, i: number) => {
        const up = d.b >= d.a, col = mode === 'trend' ? (up ? 'var(--c3)' : 'var(--c8)') : C(0), cy = s.c(i);
        return <g key={i} {...m(d.label, [{ k: names[0], v: d.a }, { k: names[1], v: d.b, c: col }, { k: 'Change', v: (up ? '+' : '') + (d.b - d.a) }])}>
          <rect x="0" y={cy - 10} width={W} height="20" fill="transparent" /><text x={b.x0 - 10} y={cy + 3.5} textAnchor="end">{d.label}</text>
          <line className="fd" style={I(i)} x1={x(d.a)} x2={x(d.b)} y1={cy} y2={cy} stroke={mode === 'trend' ? col : 'var(--mute-fill)'} strokeWidth={big ? 5 : 3} strokeLinecap="round" opacity={mode === 'trend' ? 0.4 : 1} />
          <circle className="pop" style={I(i)} cx={x(d.a)} cy={cy} r={R} fill={mode === 'trend' ? 'var(--surface)' : 'var(--mute-fill)'} stroke={mode === 'trend' ? col : 'var(--surface)'} strokeWidth="2" />
          <circle className="pop" style={I(i + 3)} cx={x(d.b)} cy={cy} r={R} fill={col} stroke="var(--surface)" strokeWidth="2" />
          {values && <text className="v" x={Math.max(x(d.a), x(d.b)) + R + 4} y={cy + 3.5}>{d.b}</text>}
        </g>;
      })}
    </Chart>
  );
}

export function Waterfall({ data, connectors = true, labels, mono, radius = 5 }: any) {
  const m = useM(); let acc = 0;
  const rows = data.map((d: any) => { const start = d.total ? 0 : acc, end = d.total ? (d.value ?? acc) : acc + d.value; acc = end; return { ...d, start, end, value: d.total ? end : d.value }; });
  const tk = ticks(0, Math.max(...rows.map((r: any) => Math.max(r.start, r.end)))), b = box({ t: labels ? 18 : 12 }), s = band(rows.length, b.x0, b.x1, 0.35, 26), y = lin(0, tk[tk.length - 1], b.y1, b.y0);
  return (
    <Chart label="Waterfall chart">
      <YAxis b={b} tk={tk} y={y} /><XAxis labels={rows.map((r: any) => r.label)} x={s.c} y={b.y1} />
      {rows.map((r: any, i: number) => {
        const up = r.end >= r.start, col = r.total ? 'var(--ink2)' : mono ? C(0) : up ? 'var(--c3)' : 'var(--c8)', top = y(Math.max(r.start, r.end)), hh = Math.max(2, Math.abs(y(r.start) - y(r.end)));
        return <g key={i} {...m(r.label, (r.total || !up ? '' : '+') + fmt(r.value), col)}>
          <path className="fd" style={I(i * 2)} d={rbar(s.x(i), top, s.bw, hh, radius, r.total ? 't' : 'a')} fill={col} opacity={mono && !up && !r.total ? 0.45 : 1} />
          {connectors && i < rows.length - 1 && <line x1={s.x(i) + s.bw} x2={s.x(i + 1)} y1={y(r.end)} y2={y(r.end)} stroke="var(--axis)" />}
          {labels && <text className="v" x={s.c(i)} y={top - 5} textAnchor="middle">{(r.total || !up ? '' : '+') + fmt(r.value)}</text>}
        </g>;
      })}
    </Chart>
  );
}

export function Bullet({ data, bands = true, thin, colorful, marker = 'tick' }: any) {
  const m = useM(), b = box({ l: 66, r: 16, t: 10, b: 20 }), s = band(data.length, b.y0, b.y1, 0.4, 22), x = lin(0, 100, b.x0, b.x1);
  return (
    <Chart label="Bullet chart">
      {[0, 25, 50, 75, 100].map((t) => <text key={t} x={x(t)} y={b.y1 + 13} textAnchor="middle">{t}%</text>)}
      {data.map((d: any, i: number) => {
        const col = colorful ? C(i) : C(0), bh = thin ? 4 : s.bw * 0.38;
        return <g key={i} {...m(d.label, [{ k: 'Actual', v: d.value + '%', c: col }, { k: 'Target', v: d.target + '%' }])}>
          <text x={b.x0 - 8} y={s.c(i) + 3.5} textAnchor="end">{d.label}</text>
          {bands ? [100, 75, 50].map((r, j) => <rect key={j} x={b.x0} y={s.x(i)} width={x(r) - b.x0} height={s.bw} rx="2" fill="var(--ink)" opacity={0.05 + j * 0.035} />) : <rect x={b.x0} y={s.c(i) - bh / 2} width={b.w} height={bh} rx={Math.min(2, bh / 2)} fill="var(--track-fill)" />}
          <rect className="gx" style={I(i)} x={b.x0} y={s.c(i) - bh / 2} width={x(d.value) - b.x0} height={bh} rx={Math.min(2, bands ? 1 : bh / 2)} fill={col} />
          {marker === 'tick' ? <rect x={x(d.target) - 1.25} y={s.x(i) + 2} width="2.5" height={s.bw - 4} rx="1" fill="var(--ink)" /> : <path d={`M${x(d.target)},${s.x(i) + s.bw / 2 - 6}l5,6l-5,6l-5,-6Z`} fill="var(--ink)" stroke="var(--surface)" strokeWidth="1.5" />}
        </g>;
      })}
    </Chart>
  );
}

export function RangeBar({ data, pill, gradient, mid, colorful, unit = '°' }: any) {
  const id = uid(), m = useM(), tk = ticks(Math.min(...data.map((d: any) => d.lo)), Math.max(...data.map((d: any) => d.hi))), b = box();
  const s = band(data.length, b.x0, b.x1, pill ? 0.6 : 0.4, pill ? 10 : 22), y = lin(tk[0], tk[tk.length - 1], b.y1, b.y0);
  return (
    <Chart label="Range bar chart">
      <defs>{data.map((_: any, i: number) => <Grad key={i} id={id + i} c={colorful ? C(i) : C(0)} a={1} b={0.3} />)}</defs>
      <YAxis b={b} tk={tk} y={y} f={(v: number) => v + unit} /><XAxis labels={data.map((d: any) => d.label)} x={s.c} y={b.y1} every={data.length > 8 ? 2 : 1} />
      {data.map((d: any, i: number) => (
        <g key={i} {...m(d.label, [{ k: 'High', v: d.hi + unit }, { k: 'Low', v: d.lo + unit }], colorful ? C(i) : C(0))}>
          <rect x={s.x(i) - 3} y={b.y0} width={s.bw + 6} height={b.h} fill="transparent" />
          <rect className="fd" style={I(i)} x={s.x(i)} y={y(d.hi)} width={s.bw} height={y(d.lo) - y(d.hi)} rx={Math.min(2, pill ? s.bw / 2 : 4)} fill={gradient ? `url(#${id + i})` : colorful ? C(i) : C(0)} />
          {mid && <circle cx={s.c(i)} cy={y(d.mid)} r="3" fill="var(--surface)" stroke="var(--ink)" strokeWidth="1.5" />}
        </g>
      ))}
    </Chart>
  );
}

export function Pyramid({ data, mono, split, gradient, radius = 5, names = ['Women', 'Men'] }: any) {
  const id = uid(), m = useM(), mx = Math.max(...data.flatMap((d: any) => [d.a, d.b])), gapc = split ? 22 : 1, cx = W / 2;
  const b = box({ l: split ? 12 : 40, r: 12, t: 8, b: 8 }), s = band(data.length, b.y0, b.y1, 0.22, 20), half = (split ? W / 2 - 12 : Math.min(cx - b.x0, b.x1 - cx)) - gapc, c0 = mono ? C(0) : C(4), c1 = C(0);
  const mid = split ? cx : (b.x0 + b.x1) / 2;
  return (
    <Chart label="Population pyramid" legend={[{ n: names[0], c: c0 }, { n: names[1], c: c1 }]}>
      <defs><Grad id={id + 'a'} c={c0} h a={0.35} b={1} /><Grad id={id + 'b'} c={c1} h a={1} b={0.35} /></defs>
      {data.map((d: any, i: number) => {
        const wa = (d.a / mx) * half, wb = (d.b / mx) * half;
        return <g key={i}>
          <text x={split ? mid : b.x0 - 8} y={s.c(i) + 3.5} textAnchor={split ? 'middle' : 'end'}>{d.label}</text>
          <path {...m(d.label, [{ k: names[0], v: d.a + '%', c: c0 }], undefined, 'gxl')} style={I(i)} d={rbar(mid - gapc - wa, s.x(i), wa, s.bw, radius, 'l')} fill={gradient ? `url(#${id}a)` : c0} opacity={mono ? 0.5 : 1} />
          <path {...m(d.label, [{ k: names[1], v: d.b + '%', c: c1 }], undefined, 'gx')} style={I(i)} d={rbar(mid + gapc, s.x(i), wb, s.bw, radius, 'r')} fill={gradient ? `url(#${id}b)` : c1} />
        </g>;
      })}
    </Chart>
  );
}

export function Marimekko({ data, gap = 2, labels, radius = 5 }: any) {
  const m = useM(), { labels: xs, series } = data, tot = xs.map((_: any, i: number) => sum(series.map((s: any) => s.values[i]))), all = sum(tot);
  const b = box({ l: 12, r: 12, t: 10, b: 22 }); let xa = b.x0;
  return (
    <Chart label="Marimekko chart" legend={series.map((s: any) => s.name)}>
      {xs.map((l: string, i: number) => {
        const w = (tot[i] / all) * (b.w - gap * (xs.length - 1)), x0 = xa; xa += w + gap; let ya = b.y1;
        return <g key={i} className="fd" style={I(i * 2)}>
          {series.map((se: any, j: number) => {
            const h = (se.values[i] / tot[i]) * b.h, y0 = ya - h; ya = y0;
            return <g key={j} {...m(l, [{ k: se.name, v: Math.round((se.values[i] / tot[i]) * 100) + '%', c: C(j) }, { k: 'Segment share', v: Math.round((tot[i] / all) * 100) + '%' }])}>
              <rect x={x0} y={y0 + (j < series.length - 1 ? gap : 0)} width={w} height={Math.max(1, h - (j < series.length - 1 ? gap : 0))} rx={Math.min(2, radius)} fill={C(j)} />
              {labels && h > 16 && w > 26 && <text x={x0 + 5} y={y0 + gap + 12} style={{ fill: on(j), fontWeight: 600 }}>{Math.round((se.values[i] / tot[i]) * 100)}%</text>}
            </g>;
          })}
          <text x={x0 + w / 2} y={b.y1 + 14} textAnchor="middle">{w > 30 ? l : l.slice(0, 3)}</text>
        </g>;
      })}
    </Chart>
  );
}

export function ProgressList({ data, thick, colorful, gradient, segments, square }: any) {
  const id = uid(), m = useM(), n = data.length, rowH = (H - 16) / n, bh = thick ? 12 : 6, x0 = 14, x1 = W - 14;
  return (
    <Chart label="Progress list">
      <defs>{data.map((_: any, i: number) => <Grad key={i} id={id + i} c={colorful ? C(i) : C(0)} h a={1} b={0.45} />)}</defs>
      {data.map((d: any, i: number) => {
        const y = 8 + rowH * i, col = colorful ? C(i) : C(0), by = y + 17, w = x1 - x0;
        return <g key={i} {...m(d.label, d.value + '%', col)}>
          <rect x="0" y={y} width={W} height={rowH} fill="transparent" />
          <text x={x0} y={y + 11} style={{ fill: 'var(--ink2)' }}>{d.label}</text><text className="v" x={x1} y={y + 11} textAnchor="end">{d.value}%</text>
          {segments ? Array.from({ length: 20 }, (_, k) => <rect key={k} className="fd" style={I(k)} x={x0 + (w / 20) * k} y={by} width={w / 20 - 2} height={bh} rx={Math.min(2, square ? 0 : 1.5)} fill={k < Math.round(d.value / 5) ? col : 'var(--track-fill)'} />)
            : <><rect x={x0} y={by} width={w} height={bh} rx={Math.min(2, square ? 1 : bh / 2)} fill="var(--track-fill)" /><rect className="gx" style={I(i)} x={x0} y={by} width={(w * d.value) / 100} height={bh} rx={Math.min(2, square ? 1 : bh / 2)} fill={gradient ? `url(#${id + i})` : col} /></>}
        </g>;
      })}
    </Chart>
  );
}
