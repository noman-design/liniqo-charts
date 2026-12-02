'use client';
// Liniqo Charts: https://liniqo.com/charts/  MIT licence.
import React, { useState } from 'react';
import { Chart, C, Grad, I, P, W, H, XAxis, YAxis, box, curves, fmt, lin, pArea, rbar, ticks, uid, useM, useTip, band } from './core';

/** Line / area / stacked / stream engine */
export function XY({ data, curve = 'smooth', area, gradient, dots, dashed, grid = true, axes = true, stack, pct, stream, endDot, ghost, target, zone, width = 2, label = 'Line chart' }: any) {
  const id = uid(), t = useTip();
  const { labels, series } = data, n = labels.length;
  const [hi, setHi] = useState(-1);
  let lo: number[][] = series.map(() => Array(n).fill(0)), up: number[][] = series.map((s: any) => s.values);
  if (stack) {
    const tot = labels.map((_: any, i: number) => series.reduce((a: number, s: any) => a + s.values[i], 0));
    const mx = Math.max(...tot), acc = labels.map((_: any, i: number) => (stream ? (mx - tot[i]) / 2 : 0));
    lo = []; up = [];
    series.forEach((s: any) => { lo.push([...acc]); s.values.forEach((v: number, i: number) => (acc[i] += pct ? (v / tot[i]) * 100 : v)); up.push([...acc]); });
  }
  const max = Math.max(...up.flat(), target ?? 0, zone?.[1] ?? 0), tk = pct ? [0, 25, 50, 75, 100] : ticks(0, max);
  const ax = axes && !stream, b = box(ax ? {} : { l: 10, r: 10, t: 10, b: axes ? 22 : 10 });
  const x = lin(0, n - 1, b.x0, b.x1), y = lin(0, stream ? max : tk[tk.length - 1], b.y1, b.y0), cv = curves[curve];
  const move = (e: any) => {
    const r = e.currentTarget.getBoundingClientRect(), i = Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left) / r.width) * (n - 1))));
    setHi(i);
    t.show(e, labels[i], series.map((s: any, k: number) => ({ k: s.name, v: fmt(s.values[i]) + (pct ? '' : ''), c: k === ghost ? 'var(--muted)' : C(k) })));
  };
  return (
    <Chart label={label} legend={series.map((s: any) => s.name)}>
      <defs>{series.map((_: any, k: number) => <Grad key={k} id={id + k} c={C(k)} a={0.3} b={0} />)}</defs>
      {ax && <YAxis b={b} tk={tk} y={y} grid={grid} f={(v: number) => fmt(v) + (pct ? '%' : '')} />}
      {axes && <XAxis labels={labels} x={x} y={b.y1} every={n > 8 ? 2 : 1} />}
      {zone && <rect x={b.x0} width={b.w} y={y(zone[1])} height={y(zone[0]) - y(zone[1])} fill="var(--c3)" opacity=".12" />}
      {series.map((s: any, k: number) => {
        const top: P[] = up[k].map((v, i) => [x(i), y(v)]), bot: P[] = lo[k].map((v, i) => [x(i), y(v)]);
        const g = k === ghost, col = g ? 'var(--muted)' : C(k);
        return (
          <g key={k}>
            {(area || stack) && !g && <path className="fd" d={pArea(top, bot, cv)} fill={gradient ? `url(#${id + k})` : col} opacity={gradient ? 1 : stack ? 0.9 : 0.1} stroke={stack ? 'var(--surface)' : 'none'} strokeWidth={stack ? 1.5 : 0} />}
            {!stack && <path className={dashed || g ? 'fd' : 'dr'} pathLength={dashed || g ? undefined : 1} d={cv(top)} fill="none" stroke={col} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dashed || g ? '4 4' : undefined} />}
            {dots && !stack && !g && top.map((p, i) => <circle key={i} className="pop" style={I(i)} cx={p[0]} cy={p[1]} r="3" fill={col} stroke="var(--surface)" strokeWidth="1.5" />)}
            {endDot && !stack && !g && <g><circle className="pulse" cx={top[n - 1][0]} cy={top[n - 1][1]} r="4" fill={col} /><circle cx={top[n - 1][0]} cy={top[n - 1][1]} r="4" fill={col} stroke="var(--surface)" strokeWidth="2" /></g>}
          </g>
        );
      })}
      {target != null && <g><line x1={b.x0} x2={b.x1} y1={y(target)} y2={y(target)} stroke="var(--ink2)" strokeDasharray="3 3" /><text className="v" x={b.x1} y={y(target) - 5} textAnchor="end">Target {fmt(target)}</text></g>}
      {hi >= 0 && <g pointerEvents="none"><line x1={x(hi)} x2={x(hi)} y1={b.y0} y2={b.y1} stroke="var(--axis)" />{series.map((_: any, k: number) => <circle key={k} cx={x(hi)} cy={y(up[k][hi])} r="4" fill={k === ghost ? 'var(--muted)' : C(k)} stroke="var(--surface)" strokeWidth="2" />)}</g>}
      <rect x={b.x0} y={b.y0} width={b.w} height={b.h} fill="transparent" onPointerMove={move} onPointerLeave={() => { setHi(-1); t.hide(); }} />
    </Chart>
  );
}

/** Min–max band with a centre line */
export function RangeArea({ data, curve = 'smooth', dots, line = true, gradient }: any) {
  const id = uid(), t = useTip(), n = data.length, [hi, setHi] = useState(-1);
  const tk = ticks(Math.min(...data.map((d: any) => d.lo)), Math.max(...data.map((d: any) => d.hi))), b = box();
  const x = lin(0, n - 1, b.x0, b.x1), y = lin(tk[0], tk[tk.length - 1], b.y1, b.y0), cv = curves[curve];
  const P_ = (k: string): P[] => data.map((d: any, i: number) => [x(i), y(d[k])]);
  return (
    <Chart label="Range area chart">
      <defs><Grad id={id} c={C(0)} a={0.4} b={0.08} /></defs>
      <YAxis b={b} tk={tk} y={y} f={(v: number) => v + '°'} /><XAxis labels={data.map((d: any) => d.label)} x={x} y={b.y1} every={2} />
      <path className="fd" d={pArea(P_('hi'), P_('lo'), cv)} fill={gradient ? `url(#${id})` : C(0)} opacity={gradient ? 1 : 0.18} />
      {line && <path className="dr" pathLength={1} d={cv(P_('mid'))} fill="none" stroke={C(0)} strokeWidth="2" strokeLinecap="round" />}
      {dots && P_('mid').map((p, i) => <circle key={i} className="pop" style={I(i)} cx={p[0]} cy={p[1]} r="3" fill={C(0)} stroke="var(--surface)" strokeWidth="1.5" />)}
      {hi >= 0 && <g pointerEvents="none"><line x1={x(hi)} x2={x(hi)} y1={y(data[hi].hi)} y2={y(data[hi].lo)} stroke={C(0)} strokeWidth="2" /><circle cx={x(hi)} cy={y(data[hi].hi)} r="3.5" fill={C(0)} stroke="var(--surface)" strokeWidth="2" /><circle cx={x(hi)} cy={y(data[hi].lo)} r="3.5" fill={C(0)} stroke="var(--surface)" strokeWidth="2" /></g>}
      <rect x={b.x0} y={b.y0} width={b.w} height={b.h} fill="transparent" onPointerLeave={() => { setHi(-1); t.hide(); }}
        onPointerMove={(e: any) => { const r = e.currentTarget.getBoundingClientRect(), i = Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left) / r.width) * (n - 1)))); setHi(i); t.show(e, data[i].label, [{ k: 'High', v: data[i].hi + '°' }, { k: 'Average', v: data[i].mid + '°', c: C(0) }, { k: 'Low', v: data[i].lo + '°' }]); }} />
    </Chart>
  );
}

/** Rank over time */
export function Bump({ data, curve = 'smooth', dots = true, focus, labels = true, width = 3 }: any) {
  const m = useM(), { labels: xs, series } = data, n = xs.length, k = series.length;
  const b = box({ l: 14, r: labels ? 64 : 14, t: 12, b: 22 }), x = lin(0, n - 1, b.x0, b.x1), y = lin(1, k, b.y0 + 6, b.y1 - 8), cv = curves[curve];
  return (
    <Chart label="Bump chart">
      <XAxis labels={xs} x={x} y={b.y1} />
      {series.map((s: any, i: number) => {
        const p: P[] = s.ranks.map((r: number, j: number) => [x(j), y(r)]), dim = focus != null && focus !== i, col = dim ? 'var(--mute-fill)' : C(i);
        return (
          <g key={i} {...m(s.name, s.ranks.map((r: number, j: number) => ({ k: xs[j], v: '#' + r })), C(i))}>
            <path className="dr" pathLength={1} d={cv(p)} fill="none" stroke={col} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
            <path d={cv(p)} fill="none" stroke="transparent" strokeWidth="12" />
            {dots && p.map((q, j) => <circle key={j} cx={q[0]} cy={q[1]} r="4.5" fill={col} stroke="var(--surface)" strokeWidth="2" />)}
            {labels && <text className={dim ? '' : 'v'} x={b.x1 + 10} y={p[n - 1][1] + 3.5}>{s.name}</text>}
          </g>
        );
      })}
    </Chart>
  );
}

/** Before → after */
export function Slope({ data, mode = 'color', values = true, from = '2025', to = '2026', width = 2 }: any) {
  const m = useM(), all = data.flatMap((d: any) => [d.a, d.b]), y = lin(Math.min(...all), Math.max(...all), H - 24, 30), xa = 96, xb = W - 96;
  return (
    <Chart label="Slope chart">
      <text className="v" x={xa} y="14" textAnchor="middle">{from}</text><text className="v" x={xb} y="14" textAnchor="middle">{to}</text>
      <line x1={xa} x2={xa} y1="22" y2={H - 14} className="grid" /><line x1={xb} x2={xb} y1="22" y2={H - 14} className="grid" />
      {data.map((d: any, i: number) => {
        const up = d.b >= d.a, col = mode === 'color' ? C(i) : mode === 'trend' ? (up ? 'var(--c3)' : 'var(--c8)') : mode === 'focus' ? (i === 0 ? C(0) : 'var(--mute-fill)') : 'var(--ink2)';
        return (
          <g key={i} {...m(d.label, [{ k: from, v: fmt(d.a) }, { k: to, v: fmt(d.b) }, { k: 'Change', v: (up ? '+' : '') + fmt(d.b - d.a) }], col)}>
            <line className="dr" pathLength={1} x1={xa} x2={xb} y1={y(d.a)} y2={y(d.b)} stroke={col} strokeWidth={width} strokeLinecap="round" />
            <line x1={xa} x2={xb} y1={y(d.a)} y2={y(d.b)} stroke="transparent" strokeWidth="10" />
            <circle cx={xa} cy={y(d.a)} r="4" fill={col} stroke="var(--surface)" strokeWidth="2" /><circle cx={xb} cy={y(d.b)} r="4" fill={col} stroke="var(--surface)" strokeWidth="2" />
            <text x={xa - 9} y={y(d.a) + 3.5} textAnchor="end">{d.label}{values ? ' ' + d.a : ''}</text>
            {values && <text className="v" x={xb + 9} y={y(d.b) + 3.5}>{d.b}</text>}
          </g>
        );
      })}
    </Chart>
  );
}

/** OHLC */
export function Candles({ data, mode = 'candle', volume, mono }: any) {
  const m = useM(), n = data.length, vh = volume ? 34 : 0;
  const tk = ticks(Math.min(...data.map((d: any) => d.l)), Math.max(...data.map((d: any) => d.h))), b = box({ b: 22 + vh });
  const s = band(n, b.x0, b.x1, 0.3, 9), y = lin(tk[0], tk[tk.length - 1], b.y1, b.y0), vm = Math.max(...data.map((d: any) => d.v));
  return (
    <Chart label="Candlestick chart">
      <YAxis b={b} tk={tk} y={y} />
      {data.map((d: any, i: number) => {
        const up = d.c >= d.o, col = mono ? (up ? 'var(--ink2)' : 'var(--muted)') : up ? 'var(--c3)' : 'var(--c8)', cx = s.c(i), top = y(Math.max(d.o, d.c)), hh = Math.max(1.5, Math.abs(y(d.o) - y(d.c)));
        return (
          <g key={i} {...m('Day ' + (i + 1), [{ k: 'Open', v: d.o }, { k: 'High', v: d.h }, { k: 'Low', v: d.l }, { k: 'Close', v: d.c }], col, 'fd')} style={I(i)}>
            <rect x={s.x(i) - 1} y={b.y0} width={s.bw + 2} height={b.h + vh} fill="transparent" />
            <line x1={cx} x2={cx} y1={y(d.h)} y2={y(d.l)} stroke={col} strokeWidth="1.5" />
            {mode === 'ohlc' ? <><line x1={cx - s.bw / 2} x2={cx} y1={y(d.o)} y2={y(d.o)} stroke={col} strokeWidth="1.5" /><line x1={cx} x2={cx + s.bw / 2} y1={y(d.c)} y2={y(d.c)} stroke={col} strokeWidth="1.5" /></>
              : <rect x={s.x(i)} y={top} width={s.bw} height={hh} rx="1.5" fill={mode === 'hollow' && up ? 'var(--surface)' : col} stroke={col} strokeWidth="1.5" />}
            {volume && <path d={rbar(s.x(i), H - 20 - (d.v / vm) * 26, s.bw, (d.v / vm) * 26, 2)} fill={col} opacity=".45" />}
          </g>
        );
      })}
      <line x1={b.x0} x2={b.x1} y1={H - 20} y2={H - 20} className="base" />
      <text x={b.x0} y={H - 6}>Day 1</text><text x={b.x1} y={H - 6} textAnchor="end">Day {n}</text>
    </Chart>
  );
}

/** Estimates with confidence intervals */
export function ErrorBars({ data, mode = 'dot', caps = true, colorful }: any) {
  const m = useM(), tk = ticks(0, Math.max(...data.map((d: any) => d.hi))), b = box();
  const s = band(data.length, b.x0, b.x1, 0.5, 26), y = lin(0, tk[tk.length - 1], b.y1, b.y0);
  return (
    <Chart label="Error bar chart">
      <YAxis b={b} tk={tk} y={y} /><XAxis labels={data.map((d: any) => d.label)} x={s.c} y={b.y1} />
      {data.map((d: any, i: number) => {
        const col = colorful ? C(i) : C(0), cx = s.c(i);
        return (
          <g key={i} {...m(d.label, [{ k: 'Estimate', v: d.value, c: col }, { k: '95% CI', v: d.lo + '–' + d.hi }])}>
            <rect x={s.x(i) - 6} y={b.y0} width={s.bw + 12} height={b.h} fill="transparent" />
            {mode === 'bar' && <path className="gy" style={I(i)} d={rbar(s.x(i), y(d.value), s.bw, b.y1 - y(d.value))} fill={col} opacity=".35" />}
            {mode === 'box' && <rect className="fd" style={I(i)} x={s.x(i)} y={y(d.hi)} width={s.bw} height={y(d.lo) - y(d.hi)} rx="2" fill={col} opacity=".2" />}
            {mode !== 'box' && <line className="fd" style={I(i)} x1={cx} x2={cx} y1={y(d.hi)} y2={y(d.lo)} stroke={mode === 'bar' ? 'var(--ink2)' : col} strokeWidth="2" strokeLinecap="round" />}
            {caps && mode !== 'box' && [d.hi, d.lo].map((v, j) => <line key={j} x1={cx - 5} x2={cx + 5} y1={y(v)} y2={y(v)} stroke={mode === 'bar' ? 'var(--ink2)' : col} strokeWidth="2" strokeLinecap="round" />)}
            {mode === 'box' ? <line x1={s.x(i)} x2={s.x(i) + s.bw} y1={y(d.value)} y2={y(d.value)} stroke={col} strokeWidth="2.5" /> : mode === 'dot' && <circle className="pop" style={I(i)} cx={cx} cy={y(d.value)} r="5" fill={col} stroke="var(--surface)" strokeWidth="2" />}
          </g>
        );
      })}
    </Chart>
  );
}
