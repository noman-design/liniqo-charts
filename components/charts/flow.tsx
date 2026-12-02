'use client';
// Liniqo Charts: https://liniqo.com/charts/  MIT licence.
import React from 'react';
import { Chart, C, I, P, W, H, SEQ, arc, fmt, lin, on, pLine, polar, rbar, rng, sum, uid, useM } from './core';

const TAU = Math.PI * 2;

export function Sankey({ data, link = 'gradient', nodeW = 8, labels = true, gap = 8 }: any) {
  const id = uid(), m = useM(), { nodes, links } = data, cols = Math.max(...nodes.map((n: any) => n.col)) + 1, x0 = labels ? 4 : 8, x1 = W - (labels ? 62 : 8), y0 = 8, hh = H - 16;
  const val = nodes.map((_: any, i: number) => Math.max(sum(links.filter((l: any) => l.s === i).map((l: any) => l.v)), sum(links.filter((l: any) => l.t === i).map((l: any) => l.v))));
  const byCol = Array.from({ length: cols }, (_, c) => nodes.map((n: any, i: number) => i).filter((i: number) => nodes[i].col === c));
  const k = Math.min(...byCol.map((ix) => (hh - gap * (ix.length - 1)) / sum(ix.map((i: number) => val[i])))), pos: any[] = [];
  byCol.forEach((ix, c) => { let y = y0 + (hh - (sum(ix.map((i: number) => val[i])) * k + gap * (ix.length - 1))) / 2; ix.forEach((i: number) => { pos[i] = { x: x0 + ((x1 - x0 - nodeW) * c) / (cols - 1), y, h: val[i] * k, o: 0, n: 0 }; y += val[i] * k + gap; }); });
  return (
    <Chart label="Sankey diagram">
      <defs>{links.map((l: any, i: number) => <linearGradient key={i} id={id + i} gradientUnits="userSpaceOnUse" x1={pos[l.s].x} x2={pos[l.t].x} y1="0" y2="0"><stop offset="0" stopColor={C(l.s)} /><stop offset="1" stopColor={C(l.t)} /></linearGradient>)}</defs>
      {links.map((l: any, i: number) => {
        const a = pos[l.s], b = pos[l.t], w = l.v * k, ya = a.y + a.o + w / 2, yb = b.y + b.n + w / 2, xa = a.x + nodeW, mx = (xa + b.x) / 2; a.o += w; b.n += w;
        return <path key={i} {...m(nodes[l.s].name + ' → ' + nodes[l.t].name, fmt(l.v), C(l.s), 'fd')} style={I(i)} d={`M${xa},${ya}C${mx},${ya} ${mx},${yb + 0.01} ${b.x},${yb + 0.01}`} fill="none" stroke={link === 'gradient' ? `url(#${id + i})` : link === 'source' ? C(l.s) : 'var(--ink)'} strokeOpacity={link === 'muted' ? 0.1 : 0.38} strokeWidth={Math.max(1, w)} />;
      })}
      {nodes.map((n: any, i: number) => <g key={i} {...m(n.name, fmt(val[i]), C(i))}><rect x={pos[i].x} y={pos[i].y} width={nodeW} height={pos[i].h} rx={Math.min(2, Math.min(3, nodeW / 2))} fill={C(i)} />
        {labels && <text x={n.col === cols - 1 ? pos[i].x + nodeW + 5 : pos[i].x + nodeW + 5} y={pos[i].y + pos[i].h / 2 + 3.5} className={n.col === cols - 1 ? '' : 'v'} pointerEvents="none">{n.name}</text>}</g>)}
    </Chart>
  );
}

export function Funnel({ data, mode = 'trap', rates, hue = 'seq', gap = 3 }: any) {
  const m = useM(), n = data.length, mx = data[0].value, x0 = 12, x1 = W - (rates ? 60 : 12), cx = (x0 + x1) / 2, full = x1 - x0, rh = (H - 16 - gap * (n - 1)) / n, hw = (v: number) => Math.max(8, (v / mx) * full) / 2;
  return (
    <Chart label="Funnel chart">
      {data.map((d: any, i: number) => {
        const y = 8 + (rh + gap) * i, a = hw(d.value), nx = hw(data[Math.min(i + 1, n - 1)].value) * (i === n - 1 ? 0.82 : 1), col = hue === 'seq' ? SEQ(1 - (i / n) * 0.72) : C(i), white = hue !== 'seq' ? on(i) : i / n < 0.5 ? 'var(--seq-on-hi)' : 'var(--seq-on-lo)';
        const dd = mode === 'bars' ? rbar(cx - a, y, a * 2, rh, 6, 'a') : mode === 'left' ? rbar(x0, y, a * 2, rh, 5, 'r') : mode === 'smooth' ? `M${cx - a},${y}H${cx + a}C${cx + a},${y + rh * 0.6} ${cx + nx},${y + rh * 0.4} ${cx + nx},${y + rh + gap}H${cx - nx}C${cx - nx},${y + rh * 0.4} ${cx - a},${y + rh * 0.6} ${cx - a},${y}Z` : `M${cx - a},${y}H${cx + a}L${cx + nx},${y + rh}H${cx - nx}Z`;
        return <g key={i} {...m(d.label, [{ k: 'Users', v: fmt(d.value), c: col }, { k: 'Of total', v: Math.round((d.value / mx) * 100) + '%' }], undefined, 'fd')} style={I(i * 3)}>
          <path d={dd} fill={col} strokeLinejoin="round" />
          <text x={mode === 'left' ? x0 + 8 : cx} y={y + rh / 2 + 3.5} textAnchor={mode === 'left' ? 'start' : 'middle'} pointerEvents="none" style={{ fill: a * 2 > 70 ? white : 'var(--ink)', fontWeight: 600 }}>{a * 2 > 70 ? d.label : ''}</text>
          {rates && <text x={x1 + 8} y={y + rh / 2 + 3.5}><tspan className="v" style={{ fill: 'var(--ink2)', fontWeight: 600 }}>{fmt(d.value)}</tspan>{i > 0 ? ` · ${Math.round((d.value / data[i - 1].value) * 100)}%` : ''}</text>}
        </g>;
      })}
    </Chart>
  );
}

function tm(items: any[], x: number, y: number, w: number, h: number, out: any[]) {
  if (items.length === 1) { out.push({ ...items[0], x, y, w, h }); return; }
  const tot = sum(items.map((d) => d.value)); let acc = 0, k = 0;
  while (k < items.length - 1 && acc + items[k].value / 2 < tot / 2) acc += items[k++].value;
  k = Math.max(1, k); acc = sum(items.slice(0, k).map((d) => d.value));
  if (w >= h) { tm(items.slice(0, k), x, y, (w * acc) / tot, h, out); tm(items.slice(k), x + (w * acc) / tot, y, w - (w * acc) / tot, h, out); }
  else { tm(items.slice(0, k), x, y, w, (h * acc) / tot, out); tm(items.slice(k), x, y + (h * acc) / tot, w, h - (h * acc) / tot, out); }
}
export function Treemap({ data, gap = 2, radius = 4, mode = 'color', values }: any) {
  const m = useM(), items = [...data].sort((a: any, b: any) => b.value - a.value).map((d: any, i: number) => ({ ...d, i })), out: any[] = [], mx = items[0].value, tot = sum(items.map((d) => d.value));
  tm(items, 8, 8, W - 16, H - 16, out);
  return (
    <Chart label="Treemap">
      {out.map((d, k) => {
        const col = mode === 'seq' ? SEQ(0.18 + (d.value / mx) * 0.82) : mode === 'group' ? C(d.group ?? 0) : C(d.i), dark = mode === 'seq' ? d.value / mx > 0.45 : true;
        return <g key={k} {...m(d.label, [{ k: fmt(d.value), v: Math.round((d.value / tot) * 100) + '%', c: col }], undefined, 'pop')} style={I(k)}>
          <rect x={d.x + gap / 2} y={d.y + gap / 2} width={Math.max(1, d.w - gap)} height={Math.max(1, d.h - gap)} rx={Math.min(2, radius)} fill={col} fillOpacity={mode === 'group' ? 1 - (k % 3) * 0.2 : 1} />
          {d.w > 44 && d.h > 20 && <text x={d.x + 7} y={d.y + 15} pointerEvents="none" style={{ fill: mode === 'seq' ? (dark ? 'var(--seq-on-hi)' : 'var(--seq-on-lo)') : on(mode === 'group' ? d.group : d.i), fontWeight: 600 }}>{d.label}</text>}
          {values && d.w > 44 && d.h > 34 && <text x={d.x + 7} y={d.y + 28} pointerEvents="none" style={{ fill: mode === 'seq' ? (dark ? 'var(--seq-on-hi)' : 'var(--seq-on-lo)') : on(mode === 'group' ? d.group : d.i), opacity: 0.8 }}>{fmt(d.value)}</text>}
        </g>;
      })}
    </Chart>
  );
}

export function CirclePack({ data, outline, mode = 'color', labels = true }: any) {
  const m = useM(), items = [...data].sort((a: any, b: any) => b.value - a.value), k = Math.sqrt((0.5 * (W - 16) * (H - 16)) / (Math.PI * sum(items.map((d: any) => d.value)))), placed: any[] = [], mx = items[0].value;
  items.forEach((d: any, i: number) => {
    const r = Math.sqrt(d.value) * k; let x = W / 2, y = H / 2;
    for (let t = 0; t < 4000; t++) { const a = t * 0.35, rad = t * 0.22; x = W / 2 + Math.cos(a) * rad * 1.5; y = H / 2 + Math.sin(a) * rad; if (x - r > 4 && x + r < W - 4 && y - r > 4 && y + r < H - 4 && placed.every((p) => Math.hypot(p.x - x, p.y - y) > p.r + r + 2)) break; }
    placed.push({ ...d, x, y, r, i });
  });
  return (
    <Chart label="Circle packing">
      {placed.map((d, i) => { const col = mode === 'seq' ? SEQ(0.2 + (d.value / mx) * 0.8) : C(i);
        return <g key={i} {...m(d.label, fmt(d.value), col, 'pop')} style={I(i)}>
          <circle cx={d.x} cy={d.y} r={d.r} fill={col} fillOpacity={outline ? 0.12 : 1} stroke={outline ? col : 'none'} strokeWidth="1.5" />
          {labels && d.r > 20 && <text x={d.x} y={d.y + 3.5} textAnchor="middle" pointerEvents="none" style={{ fill: outline ? 'var(--ink)' : mode === 'seq' ? (d.value / mx > 0.45 ? 'var(--seq-on-hi)' : 'var(--seq-on-lo)') : on(i), fontWeight: 600 }}>{d.label}</text>}
        </g>; })}
    </Chart>
  );
}

export function Tree({ data, link = 'curve', layout = 'h', sized }: any) {
  const m = useM(), nodes: any[] = [], leaves: any[] = [];
  const walk = (n: any, depth: number, parent: any, g: number) => { const o: any = { ...n, depth, parent, g }; nodes.push(o); if (n.children) { o.kids = n.children.map((c: any, i: number) => walk(c, depth + 1, o, depth === 0 ? i : g)); o.t = sum(o.kids.map((c: any) => c.t)) / o.kids.length; } else { o.t = leaves.length; leaves.push(o); } return o; };
  walk(data, 0, null, 0); const D = Math.max(...nodes.map((n) => n.depth)), L = leaves.length - 1;
  const xy = (n: any): P => layout === 'radial' ? polar(W / 2, 100, (n.depth / D) * 82, (TAU * n.t) / (L + 1)) : layout === 'v' ? [lin(0, L, 16, W - 16)(n.t), lin(0, D, 16, H - 26)(n.depth)] : [lin(0, D, 14, W - 70)(n.depth), lin(0, L, 12, H - 12)(n.t)];
  return (
    <Chart label="Tree diagram">
      {nodes.filter((n) => n.parent).map((n, i) => { const [x0, y0] = xy(n.parent), [x1, y1] = xy(n), mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
        const d = layout === 'radial' || link === 'line' ? `M${x0},${y0}L${x1},${y1}` : layout === 'v' ? (link === 'elbow' ? `M${x0},${y0}V${my}H${x1}V${y1}` : `M${x0},${y0}C${x0},${my} ${x1},${my} ${x1},${y1}`) : link === 'elbow' ? `M${x0},${y0}H${mx}V${y1}H${x1}` : `M${x0},${y0}C${mx},${y0} ${mx},${y1} ${x1},${y1}`;
        return <path key={i} className="dr" pathLength={1} d={d} fill="none" stroke="var(--axis)" strokeWidth="1.5" />; })}
      {nodes.map((n, i) => { const [x, y] = xy(n), col = n.depth === 0 ? 'var(--ink)' : C(n.g), r = sized ? 3 + Math.sqrt(n.value || 20) * 0.7 : n.kids ? 5 : 4;
        return <g key={i} {...m(n.label, n.value ? fmt(n.value) + ' files' : (n.kids?.length || 0) + ' children', col, 'pop')} style={I(n.depth * 4)}>
          <circle cx={x} cy={y} r={r} fill={n.kids ? col : 'var(--surface)'} stroke={col} strokeWidth="2" />
          {layout === 'h' && !n.kids && <text x={x + r + 5} y={y + 3.5}>{n.label}</text>}{layout === 'v' && !n.kids && n.t % 2 === 0 && <text x={x} y={y + 16} textAnchor="middle">{n.label}</text>}
        </g>; })}
    </Chart>
  );
}

export function Network({ data, layout = 'cluster', sized, curved, labels }: any) {
  const m = useM(), { nodes, links } = data, r = rng(11), G = Math.max(...nodes.map((n: any) => n.g)) + 1, deg = nodes.map((_: any, i: number) => links.filter((l: any) => l.s === i || l.t === i).length);
  const seen: number[] = [], top = [...deg].sort((a, b) => b - a)[2];
  const pos: P[] = nodes.map((n: any, i: number) => { if (layout === 'circle') return polar(W / 2, 100, 80, (TAU * i) / nodes.length); const k = (seen[n.g] = (seen[n.g] ?? -1) + 1), [gx, gy] = polar(0, 0, 54, (TAU * n.g) / G + 0.5), a = k * 2.4 + n.g, d = 13 * Math.sqrt(k + 0.4) + r() * 3; return [W / 2 + gx * 1.75 + Math.cos(a) * d * 1.35, 100 + gy + Math.sin(a) * d] as P; });
  return (
    <Chart label="Network graph" legend={['Design', 'Engineering', 'Growth'].slice(0, G)}>
      {links.map((l: any, i: number) => { const [x0, y0] = pos[l.s], [x1, y1] = pos[l.t], cx = layout === 'circle' ? W / 2 : (x0 + x1) / 2 + (y1 - y0) * 0.2, cy = layout === 'circle' ? 100 : (y0 + y1) / 2 - (x1 - x0) * 0.2;
        return <path key={i} className="fd" style={I(i)} d={curved ? `M${x0},${y0}Q${cx},${cy} ${x1},${y1}` : `M${x0},${y0}L${x1},${y1}`} fill="none" stroke="var(--ink)" strokeOpacity=".16" strokeWidth={1 + (l.w || 0)} />; })}
      {nodes.map((n: any, i: number) => { const rr = sized ? 3 + deg[i] * 1.5 : 5.5;
        return <g key={i} {...m(n.name, deg[i] + ' connections', C(n.g), 'pop')} style={I(i)}><circle cx={pos[i][0]} cy={pos[i][1]} r={rr} fill={C(n.g)} stroke="var(--surface)" strokeWidth="2" />
          {labels && deg[i] >= top && <text className="v" x={pos[i][0]} y={pos[i][1] - rr - 4} textAnchor="middle" pointerEvents="none">{n.name}</text>}</g>; })}
    </Chart>
  );
}

export function ArcDiagram({ data, both, weighted, sized, mono }: any) {
  const m = useM(), { nodes, links } = data, n = nodes.length, y = both ? 100 : 158, x = lin(0, n - 1, 20, W - 20), deg = nodes.map((_: any, i: number) => links.filter((l: any) => l.s === i || l.t === i).length);
  return (
    <Chart label="Arc diagram">
      {links.map((l: any, i: number) => { const a = x(Math.min(l.s, l.t)), b = x(Math.max(l.s, l.t)), rx = (b - a) / 2, ry = Math.min(rx, both ? 86 : 140) * (both ? 0.95 : 1), up = !both || i % 2 === 0, col = mono ? 'var(--ink)' : C(nodes[l.s].g);
        return <path key={i} {...m(nodes[l.s].name + ' ↔ ' + nodes[l.t].name, (l.w + 1) * 12 + ' messages', col, 'dr')} pathLength={1} d={`M${a},${y}A${rx},${ry} 0 0 ${up ? 1 : 0} ${b},${y}`} fill="none" stroke={col} strokeOpacity={mono ? 0.3 : 0.5} strokeWidth={weighted ? 1 + l.w * 1.6 : 1.5} />; })}
      {nodes.map((nd: any, i: number) => <g key={i} {...m(nd.name, deg[i] + ' connections', C(nd.g))}><circle cx={x(i)} cy={y} r={sized ? 2.5 + deg[i] : 4.5} fill={mono ? 'var(--ink)' : C(nd.g)} stroke="var(--surface)" strokeWidth="2" /></g>)}
      {!both && <><text x={x(0)} y={y + 20} textAnchor="middle">{nodes[0].name}</text><text x={x(n - 1)} y={y + 20} textAnchor="middle">{nodes[n - 1].name}</text></>}
    </Chart>
  );
}

export function Chord({ data, ribbon = 'source', ring = 9, labels }: any) {
  const m = useM(), { names, matrix } = data, n = names.length, tot = matrix.map((r: number[], i: number) => sum(r) + sum(matrix.map((q: number[]) => q[i]))), all = sum(tot), cx = W / 2, cy = 100, R = labels ? 76 : 88, pad = 0.05;
  let a = 0; const seg = tot.map((t: number) => { const s = a, e = a + (t / all) * (TAU - pad * n); a = e + pad; return { s, e, at: s }; }), k = (TAU - pad * n) / all, out: any[] = [];
  matrix.forEach((row: number[], i: number) => row.forEach((v, j) => { if (!v || i === j) return; const a0 = seg[i].at, a1 = a0 + v * k; seg[i].at = a1; const b0 = seg[j].at, b1 = b0 + v * k; seg[j].at = b1; out.push({ i, j, v, a0, a1, b0, b1 }); }));
  const rr = R - ring - 2;
  return (
    <Chart label="Chord diagram" legend={labels ? undefined : names}>
      {out.map((c, q) => { const A = polar(cx, cy, rr, c.a0), B = polar(cx, cy, rr, c.a1), D = polar(cx, cy, rr, c.b0), E = polar(cx, cy, rr, c.b1);
        return <path key={q} {...m(names[c.i] + ' → ' + names[c.j], fmt(c.v) + ' trips', C(c.i), 'fd')} style={I(q)} d={`M${A}A${rr},${rr} 0 0 1 ${B}Q${cx},${cy} ${D}A${rr},${rr} 0 0 1 ${E}Q${cx},${cy} ${A}Z`} fill={ribbon === 'source' ? C(c.i) : 'var(--ink)'} fillOpacity={ribbon === 'source' ? 0.45 : 0.12} />; })}
      {seg.map((s: any, i: number) => { const [lx, ly] = polar(cx, cy, R + 9, (s.s + s.e) / 2); return <g key={i} {...m(names[i], fmt(tot[i]) + ' trips', C(i))}><path d={arc(cx, cy, R - ring, R, s.s, s.e)} fill={C(i)} />{labels && <text x={lx} y={ly + 3.5} textAnchor={Math.abs(lx - cx) < 8 ? 'middle' : lx > cx ? 'start' : 'end'}>{names[i]}</text>}</g>; })}
    </Chart>
  );
}

export function Gantt({ data, pill, progress, grouped, today, milestones, weeks = 12 }: any) {
  const m = useM(), b = { x0: 70, x1: W - 18, y0: 22, y1: H - 8 }, n = data.length, rh = (b.y1 - b.y0) / n, bh = Math.min(14, rh - 6), x = lin(0, weeks, b.x0, b.x1);
  return (
    <Chart label="Gantt chart">
      {Array.from({ length: weeks / 2 + 1 }, (_, i) => <g key={i}><line x1={x(i * 2)} x2={x(i * 2)} y1={b.y0} y2={b.y1} className="grid" /><text x={x(i * 2)} y={b.y0 - 8} textAnchor="middle">W{i * 2 + 1}</text></g>)}
      {data.map((d: any, i: number) => {
        const cy = b.y0 + rh * (i + 0.5), col = grouped ? C(d.g) : C(0), w = x(d.end) - x(d.start), rx = pill ? bh / 2 : 3;
        return <g key={i} {...m(d.label, [{ k: 'Weeks', v: `${d.start + 1}–${d.end}`, c: col }, { k: 'Done', v: d.done + '%' }])}>
          <rect x="0" y={cy - rh / 2} width={W} height={rh} fill="transparent" /><text x={b.x0 - 8} y={cy + 3.5} textAnchor="end">{d.label}</text>
          {milestones && d.end - d.start <= 1 ? <path className="pop" style={I(i)} d={`M${x(d.start + 0.5)},${cy - 7}l7,7l-7,7l-7,-7Z`} fill="var(--ink)" />
            : <><rect className="gx" style={I(i)} x={x(d.start)} y={cy - bh / 2} width={w} height={bh} rx={Math.min(2, rx)} fill={col} opacity={progress ? 0.25 : 1} />{progress && <rect className="gx" style={I(i + 2)} x={x(d.start)} y={cy - bh / 2} width={(w * d.done) / 100} height={bh} rx={Math.min(2, rx)} fill={col} />}</>}
        </g>;
      })}
      {today != null && <g pointerEvents="none"><line x1={x(today)} x2={x(today)} y1={b.y0 - 4} y2={b.y1} stroke="var(--c8)" strokeWidth="1.5" /><circle cx={x(today)} cy={b.y0 - 4} r="3" fill="var(--c8)" /></g>}
    </Chart>
  );
}

export function Waffle({ data, shape = 'square', wide, gap = 2 }: any) {
  const m = useM(), cols = wide ? 20 : 10, rows = wide ? 5 : 10, cs = wide ? 14.6 : 17, ox = (W - cs * cols) / 2, oy = (H - cs * rows) / 2 + (wide ? 0 : 0), cells: number[] = [];
  data.forEach((d: any, i: number) => { for (let k = 0; k < d.value; k++) cells.push(i); });
  return (
    <Chart label="Waffle chart" legend={data.length > 1 ? data.map((d: any) => d.label + ' ' + d.value + '%') : undefined}>
      {Array.from({ length: 100 }, (_, k) => {
        const c = wide ? Math.floor(k / rows) : k % cols, r = wide ? k % rows : rows - 1 - Math.floor(k / cols), ci = cells[k], col = ci == null ? 'var(--track-fill)' : C(ci), x = ox + cs * c, y = oy + cs * r;
        const pr = { ...m(ci == null ? 'Remaining' : data[ci].label, (ci == null ? 100 - cells.length : data[ci].value) + '%', col, 'pop'), style: I(Math.floor(k / 5)), fill: col };
        return shape === 'circle' ? <circle key={k} {...pr} cx={x + cs / 2} cy={y + cs / 2} r={cs / 2 - gap / 2} /> : <rect key={k} {...pr} x={x + gap / 2} y={y + gap / 2} width={cs - gap} height={cs - gap} rx={Math.min(2, shape === 'round' ? 4.5 : gap ? 2 : 0)} />;
      })}
      {data.length === 1 && wide && <text className="big" x={W / 2} y={oy - 14} textAnchor="middle">{data[0].value}%</text>}
    </Chart>
  );
}

const PERSON = 'M0,-9a3,3 0 1 0 0.01,0ZM-4.2,-1.5q0,-2 2,-2h4.4q2,0 2,2v6.2q0,1.2 -1.2,1.2v5.2q0,1.4 -1.4,1.4h-3.2q-1.4,0 -1.4,-1.4v-5.2q-1.2,0 -1.2,-1.2Z';
export function Pictogram({ data, icon = 'person', colorful }: any) {
  const m = useM(), n = data.length, rh = (H - 16) / n, x0 = 78, st = (W - x0 - 40) / 10;
  return (
    <Chart label="Pictogram">
      {data.map((d: any, i: number) => {
        const cy = 8 + rh * (i + 0.5), col = colorful ? C(i) : C(0);
        return <g key={i} {...m(d.label, d.value + ' in 10', col)}>
          <rect x="0" y={cy - rh / 2} width={W} height={rh} fill="transparent" /><text x={x0 - 12} y={cy + 3.5} textAnchor="end">{d.label}</text>
          {Array.from({ length: 10 }, (_, k) => { const f = k < d.value ? col : 'var(--mute-fill)', cx = x0 + st * (k + 0.5), s = Math.min(1.25, rh / 28);
            return icon === 'person' ? <path key={k} className="pop" style={I(k)} d={PERSON} transform={`translate(${cx},${cy - 1}) scale(${s})`} fill={f} /> : icon === 'bar' ? <rect key={k} className="pop" style={I(k)} x={cx - 3} y={cy - rh * 0.3} width="6" height={rh * 0.6} rx="2" fill={f} /> : <circle key={k} className="pop" style={I(k)} cx={cx} cy={cy} r={Math.min(7, rh / 2 - 3)} fill={f} />; })}
          <text className="v" x={W - 10} y={cy + 3.5} textAnchor="end">{d.value}0%</text>
        </g>;
      })}
    </Chart>
  );
}

export function Segmented({ data, tall, blocks, rows }: any) {
  const m = useM(), list = rows || [{ label: '', parts: data }], n = list.length, bh = tall ? 28 : 8, x0 = rows ? 70 : 14, x1 = W - 14, rh = n > 1 ? (H - 20) / n : 0, names = list[0].parts.map((p: any) => p.label);
  return (
    <Chart label="Segmented bar" h={n > 1 ? H : 76} legend={names}>
      {list.map((row: any, r: number) => {
        const tot = sum(row.parts.map((p: any) => p.value)), cy = n > 1 ? 10 + rh * (r + 0.5) : 38, gap = blocks || tall ? 3 : 2; let xa = x0; const full = x1 - x0 - gap * (row.parts.length - 1);
        return <g key={r} className="gx" style={I(r * 2)}>{rows && <text x={x0 - 8} y={cy + 3.5} textAnchor="end">{row.label}</text>}
          {row.parts.map((p: any, i: number) => { const w = (p.value / tot) * full, x = xa, pc = Math.round((p.value / tot) * 100), first = i === 0, last = i === row.parts.length - 1; xa += w + gap;
            return <g key={i} {...m((row.label ? row.label + ' · ' : '') + p.label, [{ k: fmt(p.value), v: pc + '%', c: C(i) }])}>
              <path d={rbar(x, cy - bh / 2, w, bh, tall || blocks ? 4 : 99, tall || blocks ? 'a' : first && last ? 'a' : first ? 'l' : last ? 'r' : 'n')} fill={C(i)} />
              {tall && w > 30 && <text x={x + 7} y={cy + 3.5} pointerEvents="none" style={{ fill: on(i), fontWeight: 600 }}>{pc}%</text>}</g>; })}</g>;
      })}
    </Chart>
  );
}

export function Venn({ data, outline, three }: any) {
  const m = useM(), sets = data.sets.slice(0, three ? 3 : 2), R = three ? 52 : 62, cx = W / 2, pos: P[] = three ? [[cx - 32, 76], [cx + 32, 76], [cx, 128]] : [[cx - 40, 100], [cx + 40, 100]];
  return (
    <Chart label="Venn diagram">
      {sets.map((s: any, i: number) => <g key={i} {...m(s.label, fmt(s.value) + ' users', C(i), 'pop')} style={I(i * 3)}>
        <circle cx={pos[i][0]} cy={pos[i][1]} r={R} fill={C(i)} fillOpacity={outline ? 0 : 0.28} stroke={C(i)} strokeWidth={outline ? 2 : 1.5} /></g>)}
      {sets.map((s: any, i: number) => { const dx = three ? [-34, 34, 0][i] : [-34, 34][i], dy = three ? [-14, -14, 26][i] : 0; return <g key={i} pointerEvents="none"><text className="v" x={pos[i][0] + dx} y={pos[i][1] + dy} textAnchor="middle">{s.label}</text><text x={pos[i][0] + dx} y={pos[i][1] + dy + 13} textAnchor="middle">{fmt(s.value)}</text></g>; })}
      <text className="v" x={cx} y={three ? 96 : 104} textAnchor="middle" pointerEvents="none" style={{ fill: 'var(--ink)' }}>{fmt(data.both)}</text>
    </Chart>
  );
}
