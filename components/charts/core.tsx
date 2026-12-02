'use client';
// Liniqo Charts: https://liniqo.com/charts/  MIT licence.
import React, { useMemo, useRef, useState, useId } from 'react';

/* ── geometry ─────────────────────────────────────────── */
export const W = 320, H = 200;
export type P = [number, number];
export const C = (i: number) => `var(--c${(i % 8) + 1})`;
export const on = (i: number) => `var(--on${(i % 8) + 1})`;
export const SEQ = (t: number) => `color-mix(in oklab, var(--seq-hi) ${Math.round(Math.max(0, Math.min(1, t)) * 100)}%, var(--seq-lo))`;
export const SEQ2 = (t: number) => `color-mix(in oklab, var(--seq2-hi) ${Math.round(Math.max(0, Math.min(1, t)) * 100)}%, var(--seq2-lo))`;
export const DIV = (t: number) => t >= 0
  ? `color-mix(in oklab, var(--c1) ${Math.round(Math.min(1, t) * 100)}%, var(--mid))`
  : `color-mix(in oklab, var(--div-neg) ${Math.round(Math.min(1, -t) * 100)}%, var(--mid))`;
export const uid = () => useId().replace(/:/g, '');
const r1 = (n: number) => Math.round(n * 10) / 10;

export const rng = (s: number) => () => {
  s |= 0; s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const fmt = (n: number) => {
  const a = Math.abs(n);
  if (a >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
  if (a >= 1e4) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
  return Number.isInteger(n) ? n.toLocaleString('en-US') : n.toFixed(1);
};
export const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
export const lin = (d0: number, d1: number, r0: number, r1_: number) => (v: number) => r0 + ((v - d0) / (d1 - d0 || 1)) * (r1_ - r0);
export function ticks(min: number, max: number, n = 4) {
  const raw = (max - min || 1) / n, p = 10 ** Math.floor(Math.log10(raw)), e = raw / p;
  const st = (e < 1.5 ? 1 : e < 3 ? 2 : e < 7 ? 5 : 10) * p;
  const lo = Math.floor(min / st) * st, hi = Math.ceil(max / st) * st, out: number[] = [];
  for (let v = lo; v <= hi + st / 2; v += st) out.push(Math.round(v * 1e6) / 1e6);
  return out;
}
export const band = (n: number, a: number, b: number, pad = 0.35, cap = 30) => {
  const st = (b - a) / n, bw = Math.min(st * (1 - pad), cap);
  return { st, bw, x: (i: number) => a + st * i + (st - bw) / 2, c: (i: number) => a + st * (i + 0.5) };
};
export const box = (o: any = {}) => {
  const l = o.l ?? 32, r = o.r ?? 12, t = o.t ?? 12, b = o.b ?? 22, h = o.h ?? H;
  return { x0: l, x1: W - r, y0: t, y1: h - b, w: W - l - r, h: h - t - b };
};

/* ── paths ────────────────────────────────────────────── */
export const pLine = (p: P[]) => p.map((q, i) => (i ? 'L' : 'M') + r1(q[0]) + ',' + r1(q[1])).join('');
export const pSmooth = (p: P[]) => p.map((q, i) => {
  if (!i) return `M${r1(q[0])},${r1(q[1])}`;
  const a = p[i - 1], mx = r1((a[0] + q[0]) / 2);
  return `C${mx},${r1(a[1])} ${mx},${r1(q[1])} ${r1(q[0])},${r1(q[1])}`;
}).join('');
export const pStep = (p: P[]) => p.map((q, i) => {
  if (!i) return `M${r1(q[0])},${r1(q[1])}`;
  const mx = r1((p[i - 1][0] + q[0]) / 2);
  return `H${mx}V${r1(q[1])}H${r1(q[0])}`;
}).join('');
export const curves: Record<string, (p: P[]) => string> = { linear: pLine, smooth: pSmooth, step: pStep };
export const pArea = (top: P[], bot: P[], cv = pSmooth) => {
  const rb = [...bot].reverse();
  return cv(top) + `L${r1(rb[0][0])},${r1(rb[0][1])}` + cv(rb).replace(/^M[^CLHV]*/, '') + 'Z';
};
export const polar = (cx: number, cy: number, r: number, a: number): P => [r1(cx + r * Math.sin(a)), r1(cy - r * Math.cos(a))];
export function arc(cx: number, cy: number, r0: number, r1_: number, a0: number, a1: number) {
  if (a1 - a0 >= Math.PI * 2 - 1e-4) a1 = a0 + Math.PI * 2 - 1e-3;
  const lg = a1 - a0 > Math.PI ? 1 : 0;
  const A = polar(cx, cy, r1_, a0), B = polar(cx, cy, r1_, a1), D = polar(cx, cy, r0, a1), E = polar(cx, cy, r0, a0);
  return `M${A}A${r1_},${r1_} 0 ${lg} 1 ${B}L${D}A${r0},${r0} 0 ${lg} 0 ${E}Z`;
}
export function arcLine(cx: number, cy: number, r: number, a0: number, a1: number) {
  if (a1 - a0 >= Math.PI * 2 - 1e-4) a1 = a0 + Math.PI * 2 - 1e-3;
  const lg = a1 - a0 > Math.PI ? 1 : 0;
  return `M${polar(cx, cy, r, a0)}A${r},${r} 0 ${lg} 1 ${polar(cx, cy, r, a1)}`;
}
export function rbar(x: number, y: number, w: number, h: number, r = 4, side = 't') {
  r = Math.max(0, Math.min(r, 2, w / 2, h / 2)); // Liniqo look: 2px corners at most
  if (w <= 0 || h <= 0) return '';
  if (!r || side === 'n') return `M${x},${y}h${w}v${h}h${-w}Z`;
  if (side === 't') return `M${x},${y + h}V${y + r}q0,${-r} ${r},${-r}h${w - 2 * r}q${r},0 ${r},${r}V${y + h}Z`;
  if (side === 'b') return `M${x},${y}V${y + h - r}q0,${r} ${r},${r}h${w - 2 * r}q${r},0 ${r},${-r}V${y}Z`;
  if (side === 'r') return `M${x},${y}H${x + w - r}q${r},0 ${r},${r}v${h - 2 * r}q0,${r} ${-r},${r}H${x}Z`;
  if (side === 'l') return `M${x + w},${y}H${x + r}q${-r},0 ${-r},${r}v${h - 2 * r}q0,${r} ${r},${r}H${x + w}Z`;
  return `M${x + r},${y}h${w - 2 * r}a${r},${r} 0 0 1 ${r},${r}v${h - 2 * r}a${r},${r} 0 0 1 ${-r},${r}h${-(w - 2 * r)}a${r},${r} 0 0 1 ${-r},${-r}v${-(h - 2 * r)}a${r},${r} 0 0 1 ${r},${-r}Z`;
}

/* ── tooltip + frame ──────────────────────────────────── */
export type Row = { k: string; v: string | number; c?: string };
/* Charts call useM()/useTip() above the <Chart> they render, so the tooltip is resolved
   from the event target at interaction time instead of through context. */
const APIS = new WeakMap<Element, any>();
let current: any = null;
const tipApi = {
  show(e: any, title: string, rows: Row[]) { const el = (e.currentTarget as Element).closest('.ch'); current = el && APIS.get(el); current?.show(e, title, rows); },
  hide() { current?.hide(); },
};
export const useTip = () => tipApi;
/** returns a prop-factory: spread onto any mark to give it a tooltip + hover dimming */
export function useM() {
  return (title: string, v: any, c?: string, cls = '') => ({
    className: 'm ' + cls,
    onPointerMove: (e: any) => tipApi.show(e, title, Array.isArray(v) ? v : [{ k: '', v, c }]),
    onPointerLeave: tipApi.hide,
  });
}
export function Chart({ children, h = H, label, legend }: { children: any; h?: number; label?: string; legend?: string[] | { n: string; c: string }[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<any>(null);
  const api = useMemo(() => ({
    show(e: any, title: string, rows: Row[]) {
      const r = ref.current!.getBoundingClientRect();
      setTip({ x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, title, rows });
    },
    hide() { setTip(null); },
  }), []);
  const pid = 'lqd' + useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <div className={'ch' + (tip ? ' on' : '')} style={{ ['--track-fill' as any]: `url(#${pid})` }} ref={(el) => { (ref as any).current = el; if (el) APIS.set(el, api); }} onPointerLeave={api.hide}>
        <svg viewBox={`0 0 ${W} ${h}`} role="img" aria-label={label}>
          {/* empty parts of bars, rings and tracks: a quiet square-dot fill */}
          <defs><pattern id={pid} width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="var(--track)" /><rect x="1.5" y="1.5" width="1" height="1" fill="var(--dot)" /></pattern></defs>
          {children}
        </svg>
        {tip && <><i className="xh xv" style={{ left: tip.x }} /><i className="xh xx" style={{ top: tip.y }} /><i className="xp" style={{ left: tip.x, top: tip.y }} /></>}
        {legend && legend.length > 1 && (
          <div className="lg">{legend.map((l: any, i) => <span key={i}><i style={{ background: l.c ?? C(i) }} />{l.n ?? l}</span>)}</div>
        )}
        {tip && (
          <div className={'tip' + (tip.y < 64 ? ' below' : '')} style={{ left: Math.min(Math.max(tip.x, 64), tip.w - 64), top: tip.y }}>
            {tip.title && <b>{tip.title}</b>}
            {tip.rows.map((r: Row, i: number) => (
              <div key={i}>{r.c && <i style={{ background: r.c }} />}{r.k && <span>{r.k}</span>}<em>{r.v}</em></div>
            ))}
          </div>
        )}
      </div>
  );
}

/* ── axes ─────────────────────────────────────────────── */
export const YAxis = ({ b, tk, y, grid = true, f = fmt }: any) => (
  <g>{tk.map((t: number, i: number) => (
    <g key={i}>
      {grid && <line x1={b.x0} x2={b.x1} y1={y(t)} y2={y(t)} className={t === 0 ? 'base' : 'grid'} />}
      <text x={b.x0 - 6} y={y(t) + 3.5} textAnchor="end">{f(t)}</text>
    </g>
  ))}</g>
);
export const XAxis = ({ labels, x, y, every = 1 }: any) => (
  <g>{labels.map((l: string, i: number) => i % every === 0 && <text key={i} x={x(i)} y={y + 14} textAnchor="middle">{l}</text>)}</g>
);
export const Grad = ({ id, c, a = 1, b = 0.42, h }: any) => (
  <linearGradient id={id} x1={h ? 1 : 0} y1="0" x2="0" y2={h ? 0 : 1}>
    <stop offset="0" stopColor={c} stopOpacity={a} /><stop offset="1" stopColor={c} stopOpacity={b} />
  </linearGradient>
);
export const I = (i: number) => ({ ['--i' as any]: i });
