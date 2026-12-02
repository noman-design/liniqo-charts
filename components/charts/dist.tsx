'use client';
// Liniqo Charts: https://liniqo.com/charts/  MIT licence.
import React from 'react';
import { Chart, C, DIV, Grad, I, P, W, H, SEQ, SEQ2, XAxis, YAxis, band, box, fmt, lin, pArea, pLine, pSmooth, rbar, ticks, uid, useM } from './core';

const q = (s: number[], p: number) => { const i = (s.length - 1) * p, f = Math.floor(i); return s[f] + (s[Math.min(f + 1, s.length - 1)] - s[f]) * (i - f); };
const stats = (v: number[]) => { const s = [...v].sort((a, b) => a - b); return { min: s[0], q1: q(s, 0.25), med: q(s, 0.5), q3: q(s, 0.75), max: s[s.length - 1], mean: v.reduce((a, b) => a + b, 0) / v.length }; };
const kde = (v: number[], xs: number[], bw = 6) => xs.map((x) => v.reduce((a, d) => a + Math.exp(-0.5 * ((x - d) / bw) ** 2), 0) / (v.length * bw * 2.5066));
const R1 = (n: number) => Math.round(n * 10) / 10;

export function Scatter({ data, hollow, trend, size = 4, grid = true, quad, bubble, square, labelTop, axes = true }: any) {
  const m = useM(), b = box(axes ? {} : { l: 10, r: 10, t: 10, b: 10 }), x = lin(0, 100, b.x0, b.x1), y = lin(0, 100, b.y1, b.y0), tk = [0, 25, 50, 75, 100];
  const all = data.flatMap((g: any) => g.points), n = all.length, mxv = all.reduce((a: number, p: any) => a + p.x, 0) / n, myv = all.reduce((a: number, p: any) => a + p.y, 0) / n;
  const sl = all.reduce((a: number, p: any) => a + (p.x - mxv) * (p.y - myv), 0) / all.reduce((a: number, p: any) => a + (p.x - mxv) ** 2, 0), ic = myv - sl * mxv;
  const top = [...all].sort((a: any, b: any) => b.r - a.r).slice(0, labelTop || 0);
  return (
    <Chart label="Scatter plot" legend={data.map((g: any) => g.name)}>
      {axes && <><YAxis b={b} tk={tk} y={y} grid={grid} /><XAxis labels={tk} x={(i: number) => x(tk[i])} y={b.y1} /></>}
      {quad && <><line x1={x(50)} x2={x(50)} y1={b.y0} y2={b.y1} stroke="var(--axis)" strokeDasharray="3 3" /><line x1={b.x0} x2={b.x1} y1={y(50)} y2={y(50)} stroke="var(--axis)" strokeDasharray="3 3" /></>}
      {trend && <line className="dr" pathLength={1} x1={x(4)} y1={y(ic + sl * 4)} x2={x(96)} y2={y(ic + sl * 96)} stroke="var(--ink2)" strokeWidth="1.5" strokeDasharray="none" />}
      {data.map((g: any, k: number) => g.points.map((p: any, i: number) => {
        const r = bubble ? p.r : size, pr = { ...m(p.label, [{ k: 'Spend', v: '$' + Math.round(p.x) + 'K' }, { k: 'Return', v: Math.round(p.y) + '%' }, ...(bubble ? [{ k: 'Deals', v: Math.round(p.r * 4) }] : [])], C(k), 'pop'), style: I(i), fill: hollow ? 'var(--surface)' : C(k), fillOpacity: bubble && !hollow ? 0.55 : 1, stroke: hollow || bubble ? C(k) : 'var(--surface)', strokeWidth: 1.5 };
        return square ? <rect key={k + '-' + i} {...pr} x={x(p.x) - r} y={y(p.y) - r} width={r * 2} height={r * 2} rx="1.5" /> : <circle key={k + '-' + i} {...pr} cx={x(p.x)} cy={y(p.y)} r={r} />;
      }))}
      {top.map((p: any, i: number) => <text key={i} className="v" x={x(p.x)} y={y(p.y) - p.r - 4} textAnchor="middle" pointerEvents="none">{p.label}</text>)}
    </Chart>
  );
}

export function Heatmap({ data, shape = 'square', values, gap = 2, diverging, hue = 1 }: any) {
  const m = useM(), { rows, cols, z } = data, b = box({ l: 30, r: 10, t: 8, b: 20 }), cw = b.w / cols.length, chh = b.h / rows.length;
  const flat = z.flat(), mn = Math.min(...flat), mx = Math.max(...flat), mid = (mn + mx) / 2, S = hue === 2 ? SEQ2 : SEQ;
  return (
    <Chart label="Heatmap">
      {rows.map((r: string, i: number) => <text key={i} x={b.x0 - 6} y={b.y0 + chh * (i + 0.5) + 3.5} textAnchor="end">{r}</text>)}
      {cols.map((c: string, j: number) => (cols.length < 9 || j % 2 === 0) && <text key={j} x={b.x0 + cw * (j + 0.5)} y={b.y1 + 13} textAnchor="middle">{c}</text>)}
      {z.map((row: number[], i: number) => row.map((v, j) => {
        const t = (v - mn) / (mx - mn), col = diverging ? DIV((v - mid) / ((mx - mn) / 2)) : S(t), x0 = b.x0 + cw * j, y0 = b.y0 + chh * i, pr = { ...m(rows[i] + ' · ' + cols[j], fmt(v), col, 'fd'), style: I(i + j) };
        return <g key={i + '-' + j}>{shape === 'circle' ? <><rect x={x0} y={y0} width={cw} height={chh} fill="transparent" {...m(rows[i] + ' · ' + cols[j], fmt(v), col)} /><circle {...pr} cx={x0 + cw / 2} cy={y0 + chh / 2} r={Math.max(1.5, (Math.min(cw, chh) / 2 - 1) * Math.sqrt(t))} fill={S(0.35 + t * 0.65)} pointerEvents="none" /></>
          : <rect {...pr} x={x0 + gap / 2} y={y0 + gap / 2} width={cw - gap} height={chh - gap} rx={Math.min(2, shape === 'round' ? 5 : gap ? 2 : 0)} fill={col} />}
          {values && <text x={x0 + cw / 2} y={y0 + chh / 2 + 3} textAnchor="middle" pointerEvents="none" style={{ fill: diverging ? (Math.abs(t - 0.5) > 0.3 ? '#fff' : 'var(--ink)') : t > 0.5 ? 'var(--seq-on-hi)' : 'var(--seq-on-lo)', fontSize: 8.5 }}>{v}</text>}</g>;
      }))}
    </Chart>
  );
}

export function Calendar({ data, shape = 'square', hue = 1, months = true, levels }: any) {
  const CH = 124, m = useM(), weeks = Math.ceil(data.length / 7), b = box({ l: 26, r: 8, t: months ? 20 : 8, b: 22, h: CH }), cs = Math.min(b.w / weeks, b.h / 7), mx = Math.max(...data), S = hue === 2 ? SEQ2 : SEQ;
  const oy = b.y0 + (b.h - cs * 7) / 2, lv = (v: number) => { const t = v / mx; return levels ? Math.ceil(t * levels) / levels : t; };
  const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  return (
    <Chart label="Calendar heatmap" h={CH}>
      {['Mon', 'Wed', 'Fri'].map((d, i) => <text key={d} x={b.x0 - 6} y={oy + cs * (i * 2 + 0.5) + 3.5} textAnchor="end">{d}</text>)}
      {months && MO.map((mo, i) => <text key={mo} x={b.x0 + cs * (i * 4.35 + 0.2)} y={oy - 7}>{mo}</text>)}
      {data.map((v: number, i: number) => {
        const wk = Math.floor(i / 7), d = i % 7, col = v ? S(0.12 + lv(v) * 0.88) : 'var(--track-fill)', pr = { ...m(`Week ${wk + 1}, ${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][d]}`, v + ' commits', col, 'fd'), style: I(wk), fill: col };
        return shape === 'circle' ? <circle key={i} {...pr} cx={b.x0 + cs * (wk + 0.5)} cy={oy + cs * (d + 0.5)} r={cs / 2 - 1.2} /> : <rect key={i} {...pr} x={b.x0 + cs * wk + 1} y={oy + cs * d + 1} width={cs - 2} height={cs - 2} rx={Math.min(2, shape === 'round' ? 3 : 1)} />;
      })}
      <text x={b.x1 - 76} y={CH - 5} textAnchor="end">Less</text>{[0.12, 0.4, 0.7, 1].map((t, i) => <rect key={i} x={b.x1 - 72 + i * 11} y={CH - 13} width="9" height="9" rx="2" fill={S(t)} />)}<text x={b.x1} y={CH - 5} textAnchor="end">More</text>
    </Chart>
  );
}

export function BoxPlot({ data, points, colorful, thin, mean, fillBox = true }: any) {
  const m = useM(), all = data.flatMap((d: any) => d.values), tk = ticks(Math.min(...all), Math.max(...all)), b = box();
  const s = band(data.length, b.x0, b.x1, thin ? 0.75 : 0.5, thin ? 8 : 26), y = lin(tk[0], tk[tk.length - 1], b.y1, b.y0);
  return (
    <Chart label="Box plot">
      <YAxis b={b} tk={tk} y={y} /><XAxis labels={data.map((d: any) => d.label)} x={s.c} y={b.y1} />
      {data.map((d: any, i: number) => {
        const st = stats(d.values), col = colorful ? C(i) : C(0), cx = s.c(i) + (points ? -7 : 0), x0 = cx - s.bw / 2;
        return <g key={i} {...m(d.label, [{ k: 'Max', v: R1(st.max) }, { k: 'Q3', v: R1(st.q3) }, { k: 'Median', v: R1(st.med), c: col }, { k: 'Q1', v: R1(st.q1) }, { k: 'Min', v: R1(st.min) }], undefined, 'fd')} style={I(i * 2)}>
          <rect x={s.x(i) - 8} y={b.y0} width={s.bw + 16} height={b.h} fill="transparent" />
          <line x1={cx} x2={cx} y1={y(st.max)} y2={y(st.min)} stroke={col} strokeWidth="1.5" />
          {!thin && [st.max, st.min].map((v, j) => <line key={j} x1={cx - 5} x2={cx + 5} y1={y(v)} y2={y(v)} stroke={col} strokeWidth="1.5" />)}
          <rect x={x0} y={y(st.q3)} width={s.bw} height={y(st.q1) - y(st.q3)} rx="2" fill={fillBox ? col : 'var(--surface)'} fillOpacity={fillBox ? (thin ? 1 : 0.22) : 1} stroke={col} strokeWidth="1.5" />
          {thin ? <circle cx={cx} cy={y(st.med)} r="3" fill="var(--surface)" stroke={col} strokeWidth="1.5" /> : <line x1={x0} x2={x0 + s.bw} y1={y(st.med)} y2={y(st.med)} stroke={col} strokeWidth="2.5" />}
          {mean && <path d={`M${cx},${y(st.mean) - 4}l4,4l-4,4l-4,-4Z`} fill="var(--ink)" stroke="var(--surface)" />}
          {points && d.values.map((v: number, j: number) => <circle key={j} cx={s.c(i) + s.bw / 2 + 2 + ((j * 7) % 9)} cy={y(v)} r="1.8" fill={col} opacity=".55" />)}
        </g>;
      })}
    </Chart>
  );
}

export function Violin({ data, inner = 'none', half, outline, colorful, points }: any) {
  const m = useM(), all = data.flatMap((d: any) => d.values), tk = ticks(Math.min(...all) - 8, Math.max(...all) + 8), b = box();
  const s = band(data.length, b.x0, b.x1, 0.2, 70), y = lin(tk[0], tk[tk.length - 1], b.y1, b.y0);
  return (
    <Chart label="Violin plot">
      <YAxis b={b} tk={tk} y={y} /><XAxis labels={data.map((d: any) => d.label)} x={s.c} y={b.y1} />
      {data.map((d: any, i: number) => {
        const st = stats(d.values), ys = Array.from({ length: 30 }, (_, i) => st.min - 6 + ((st.max - st.min + 12) * i) / 29), k = kde(d.values, ys), km = Math.max(...k), col = colorful ? C(i) : C(0), cx = s.c(i) - (half ? s.bw / 4 : 0), hw = s.bw / 2 - 2;
        const R_: P[] = ys.map((v, j) => [cx + (k[j] / km) * hw * (half ? 1.4 : 1), y(v)]), L_: P[] = ys.map((v, j) => [half ? cx : cx - (k[j] / km) * hw, y(v)]);
        return <g key={i} {...m(d.label, [{ k: 'Median', v: R1(st.med), c: col }, { k: 'IQR', v: R1(st.q1) + '–' + R1(st.q3) }, { k: 'n', v: d.values.length }], undefined, 'pop')} style={I(i * 2)}>
          <path d={pArea(R_, L_, pLine)} fill={col} fillOpacity={outline ? 0 : 0.3} stroke={col} strokeWidth="1.5" strokeLinejoin="round" />
          {inner === 'box' && <><line x1={cx} x2={cx} y1={y(st.q3)} y2={y(st.q1)} stroke="var(--ink)" strokeWidth="4" strokeLinecap="round" /><circle cx={cx} cy={y(st.med)} r="2.5" fill="var(--surface)" /></>}
          {inner === 'median' && <line x1={half ? cx : cx - hw * 0.6} x2={cx + hw * 0.6} y1={y(st.med)} y2={y(st.med)} stroke="var(--ink)" strokeWidth="2" />}
          {(points || half) && d.values.map((v: number, j: number) => <circle key={j} cx={half ? cx - 4 - ((j * 5) % 11) : cx - 3 + ((j * 5) % 7)} cy={y(v)} r="1.6" fill={half ? col : 'var(--ink)'} opacity=".5" />)}
        </g>;
      })}
    </Chart>
  );
}

export function Strip({ data, median, hollow, colorful, tick }: any) {
  const m = useM(), all = data.flatMap((d: any) => d.values), tk = ticks(Math.min(...all), Math.max(...all)), b = box({ l: 66, r: 14, t: 8, b: 20 });
  const s = band(data.length, b.y0, b.y1, 0.2, 40), x = lin(tk[0], tk[tk.length - 1], b.x0, b.x1);
  return (
    <Chart label="Strip plot">
      {tk.map((t, i) => <g key={i}><line x1={x(t)} x2={x(t)} y1={b.y0} y2={b.y1} className="grid" /><text x={x(t)} y={b.y1 + 13} textAnchor="middle">{fmt(t)}</text></g>)}
      {data.map((d: any, i: number) => {
        const col = colorful ? C(i) : C(0), st = stats(d.values);
        return <g key={i}><text x={b.x0 - 8} y={s.c(i) + 3.5} textAnchor="end">{d.label}</text>
          {d.values.map((v: number, j: number) => { const jy = s.c(i) + (tick ? 0 : (((j * 37) % 17) / 17 - 0.5) * s.bw * 0.8), pr = { ...m(d.label, R1(v) + ' ms', col, 'pop'), style: I(j % 12) };
            return tick ? <rect key={j} {...pr} x={x(v) - 1} y={s.c(i) - s.bw * 0.35} width="2" height={s.bw * 0.7} rx="1" fill={col} opacity=".55" /> : <circle key={j} {...pr} cx={x(v)} cy={jy} r="3" fill={hollow ? 'var(--surface)' : col} fillOpacity={hollow ? 1 : 0.6} stroke={col} strokeWidth="1.2" />; })}
          {median && <line x1={x(st.med)} x2={x(st.med)} y1={s.x(i)} y2={s.x(i) + s.bw} stroke="var(--ink)" strokeWidth="2.5" strokeLinecap="round" pointerEvents="none" />}
        </g>;
      })}
    </Chart>
  );
}

export function Histogram({ values, bins = 14, gap = 2, curve, gradient, radius = 4, focus, cumulative }: any) {
  const id = uid(), m = useM(), mn = Math.min(...values), mx = Math.max(...values), w = (mx - mn) / bins;
  const cnt = Array(bins).fill(0); values.forEach((v: number) => cnt[Math.min(bins - 1, Math.floor((v - mn) / w))]++);
  let acc = 0; const cum = cnt.map((c: number) => (acc += c)), ys = cumulative ? cum : cnt, tk = ticks(0, Math.max(...ys)), b = box(), bw = b.w / bins, y = lin(0, tk[tk.length - 1], b.y1, b.y0), top = cnt.indexOf(Math.max(...cnt));
  const cp: P[] = cnt.map((c: number, i: number) => [b.x0 + bw * (i + 0.5), y(c)]);
  return (
    <Chart label="Histogram">
      <defs><Grad id={id} c={C(0)} /></defs>
      <YAxis b={b} tk={tk} y={y} />
      {[0, Math.floor(bins / 2), bins].map((i) => <text key={i} x={b.x0 + bw * i} y={b.y1 + 14} textAnchor="middle">{Math.round(mn + w * i)}</text>)}
      {ys.map((c: number, i: number) => <path key={i} {...m(`${Math.round(mn + w * i)}–${Math.round(mn + w * (i + 1))} ms`, c + (cumulative ? ' cumulative' : ' requests'), C(0), 'gy')} style={I(i)} d={rbar(b.x0 + bw * i + gap / 2, y(c), bw - gap, b.y1 - y(c), radius)} fill={gradient ? `url(#${id})` : focus && i !== top ? 'var(--mute-fill)' : C(0)} />)}
      {curve && <path className="dr" pathLength={1} d={pSmooth(cp)} fill="none" stroke="var(--ink)" strokeWidth="2" pointerEvents="none" />}
    </Chart>
  );
}

export function Ridgeline({ data, overlap = 1.6, outline, gradient, colorful, hue }: any) {
  const id = uid(), m = useM(), b = box({ l: 50, r: 10, t: 10, b: 20 }), xs = Array.from({ length: 40 }, (_, i) => (i * 100) / 39), x = lin(0, 100, b.x0, b.x1), n = data.length, rh = b.h / n;
  return (
    <Chart label="Ridgeline chart">
      {[0, 25, 50, 75, 100].map((t) => <text key={t} x={x(t)} y={b.y1 + 13} textAnchor="middle">{t}</text>)}
      <defs>{data.map((_: any, i: number) => <Grad key={i} id={id + i} c={colorful ? C(i) : C(0)} a={0.75} b={0.08} />)}</defs>
      {data.map((d: any, i: number) => {
        const k = kde(d.values, xs, 5), km = Math.max(...k), base = b.y0 + rh * (i + 1), col = colorful ? C(i) : hue ? SEQ(0.3 + (i / (n - 1)) * 0.7) : C(0);
        const top: P[] = xs.map((v, j) => [x(v), base - (k[j] / km) * rh * overlap]), bot: P[] = xs.map((v) => [x(v), base]);
        return <g key={i} {...m(d.label, 'median ' + R1(stats(d.values).med), col, 'fd')} style={I(i * 2)}>
          <text x={b.x0 - 8} y={base - 2} textAnchor="end">{d.label}</text>
          <path d={pArea(top, bot, pSmooth)} fill={outline ? 'var(--surface)' : gradient ? `url(#${id + i})` : col} fillOpacity={outline || gradient ? 1 : 0.7} />
          <path d={pSmooth(top)} fill="none" stroke={outline || gradient ? col : 'var(--surface)'} strokeWidth="1.5" />
        </g>;
      })}
    </Chart>
  );
}

export function Density({ data, rug, gradient, mean, outline }: any) {
  const id = uid(), m = useM(), b = box({ l: 12, r: 12, t: 12, b: 22 }), xs = Array.from({ length: 50 }, (_, i) => (i * 100) / 49), x = lin(0, 100, b.x0, b.x1);
  const ks = data.map((d: any) => kde(d.values, xs, 6)), km = Math.max(...ks.flat()), y = lin(0, km, b.y1 - (rug ? 8 : 0), b.y0);
  return (
    <Chart label="Density plot" legend={data.map((d: any) => d.name)}>
      <defs>{data.map((_: any, i: number) => <Grad key={i} id={id + i} c={C(i)} a={0.6} b={0.03} />)}</defs>
      <line x1={b.x0} x2={b.x1} y1={b.y1} y2={b.y1} className="base" />{[0, 25, 50, 75, 100].map((t) => <text key={t} x={x(t)} y={b.y1 + 14} textAnchor="middle">{t}</text>)}
      {data.map((d: any, i: number) => {
        const top: P[] = xs.map((v, j) => [x(v), y(ks[i][j])]), bot: P[] = xs.map((v) => [x(v), y(0)]), st = stats(d.values);
        return <g key={i} {...m(d.name, [{ k: 'Mean', v: R1(st.mean), c: C(i) }, { k: 'Median', v: R1(st.med) }])}>
          {!outline && <path className="fd" d={pArea(top, bot, pSmooth)} fill={gradient ? `url(#${id + i})` : C(i)} fillOpacity={gradient ? 1 : 0.22} />}
          <path className="dr" pathLength={1} d={pSmooth(top)} fill="none" stroke={C(i)} strokeWidth="2" />
          {mean && <line x1={x(st.mean)} x2={x(st.mean)} y1={b.y0} y2={y(0)} stroke={C(i)} strokeDasharray="3 3" />}
          {rug && d.values.map((v: number, j: number) => <line key={j} x1={x(v)} x2={x(v)} y1={b.y1 - 6 + i * 0} y2={b.y1 - 1} stroke={C(i)} opacity=".5" />)}
        </g>;
      })}
    </Chart>
  );
}

/** Bubble matrix — volume by day × hour */
export function Punchcard({ data, shape = 'circle', colorful, ring }: any) {
  const m = useM(), { rows, cols, z } = data, b = box({ l: 30, r: 8, t: 8, b: 20 }), cw = b.w / cols.length, chh = b.h / rows.length, mx = Math.max(...z.flat()), R = Math.min(cw, chh) / 2 - 0.5;
  return (
    <Chart label="Punch card">
      {rows.map((r: string, i: number) => <g key={i}><line x1={b.x0} x2={b.x1} y1={b.y0 + chh * (i + 0.5)} y2={b.y0 + chh * (i + 0.5)} className="grid" /><text x={b.x0 - 6} y={b.y0 + chh * (i + 0.5) + 3.5} textAnchor="end">{r}</text></g>)}
      {cols.map((c: string, j: number) => j % 3 === 0 && <text key={j} x={b.x0 + cw * (j + 0.5)} y={b.y1 + 13} textAnchor="middle">{c}</text>)}
      {z.map((row: number[], i: number) => row.map((v, j) => {
        const r = Math.max(1, R * Math.sqrt(v / mx)), cx = b.x0 + cw * (j + 0.5), cy = b.y0 + chh * (i + 0.5), col = colorful ? C(i) : C(0), pr = { ...m(rows[i] + ' ' + cols[j], v + ' orders', col, 'pop'), style: I(j), fill: ring ? 'var(--surface)' : col, stroke: ring ? col : 'none', strokeWidth: 1.5 };
        return shape === 'square' ? <rect key={i + '-' + j} {...pr} x={cx - r} y={cy - r} width={r * 2} height={r * 2} rx="1.5" /> : <circle key={i + '-' + j} {...pr} cx={cx} cy={cy} r={r} />;
      }))}
    </Chart>
  );
}
