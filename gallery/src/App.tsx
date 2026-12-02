import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CATS, META, REG, TOTAL, Entry } from './registry';

import NAMES from './public-names.json';
/** the exported component name in the download (components/charts/index.ts) */
export const pub = (e: Entry) => (NAMES as Record<string, string>)[e.name] || e.tag;
const lit = (v: any): string => {
  if (Array.isArray(v) && v.length && typeof v[0] === 'object' && v[0] !== null && !Array.isArray(v[0])) return '[\n' + v.map((x) => '  ' + JSON.stringify(x)).join(',\n') + '\n]';
  if (v && typeof v === 'object' && !Array.isArray(v)) {
    const ks = Object.keys(v), one = JSON.stringify(v);
    if (one.length <= 90) return one;
    return '{\n' + ks.map((k) => '  ' + JSON.stringify(k) + ': ' + lit(v[k]).replace(/\n/g, '\n  ')).join(',\n') + '\n}';
  }
  return JSON.stringify(v);
};
export function snippet(e: Entry, props: any) {
  const all = { ...e.base, ...props }, parts: string[] = [], consts: string[] = [], name = pub(e);
  Object.entries(all).forEach(([k, v]) => {
    if (v === undefined || v === null && k !== 'delta') return;
    if (typeof v === 'object' && v !== null) { parts.push(`${k}={${k}}`); consts.push(`const ${k} = ${lit(v)}`); }
    else if (v === true) parts.push(k);
    else if (typeof v === 'string') parts.push(`${k}="${v}"`);
    else parts.push(`${k}={${String(v)}}`);
  });
  const line = `<${name} ${parts.join(' ')} />`;
  return `import { ${name} } from "@/components/charts"\n\n${consts.length ? consts.join('\n\n') + '\n\n' : ''}${line.length > 62 ? `<${name}\n  ${parts.join('\n  ')}\n/>` : line}`;
}

class Safe extends React.Component<{ children: any }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError() { return { bad: true }; }
  render() { return this.state.bad ? <p className="bad">This chart failed to render.</p> : this.props.children; }
}
function Lazy({ children, h }: { children: any; h: number }) {
  const ref = useRef<HTMLDivElement>(null), [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    if (!('IntersectionObserver' in window)) { setOn(true); return; }
    const io = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) { setOn(true); io.disconnect(); } }, { rootMargin: '500px 0px' });
    io.observe(el); return () => io.disconnect();
  }, []);
  return <div ref={ref} className="slot" style={{ aspectRatio: `320 / ${h}` }}>{on && children}</div>;
}
const slotH = (e: Entry) => (['Sparkline', 'SparkBars', 'WinLoss', 'Meter', 'DotMatrix'].includes(e.tag) ? 96 : e.tag === 'StatTile' ? 104 : e.tag === 'CalendarHeatmap' ? 124 : 226);

export default function App() {
  const [cat, setCat] = useState(() => { const h = location.hash.slice(1); return CATS.some((c) => c[0] === h) ? h : 'all'; });
  const [theme, setTheme] = useState<'light' | 'dark'>(() => { let t: any = null; try { t = localStorage.getItem('charts-theme'); } catch { /* no storage */ } t = t || document.documentElement.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); return t === 'dark' ? 'dark' : 'light'; });
  const [picked, setPicked] = useState(() => { try { return !!localStorage.getItem('charts-theme'); } catch { return false; } });
  useEffect(() => { if (picked) document.documentElement.setAttribute('data-theme', theme); }, [theme, picked]);
  const setT = (t: 'light' | 'dark') => { setTheme(t); setPicked(true); try { localStorage.setItem('charts-theme', t); } catch { /* no storage */ } };
  const [q, setQ] = useState(''), [open, setOpen] = useState<null | { e: Entry; label: string; props: any }>(null), [copied, setCopied] = useState(false);
  useEffect(() => { const f = () => { const h = location.hash.slice(1); setCat(CATS.some((c) => c[0] === h) ? h : 'all'); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  useEffect(() => { const f = (ev: KeyboardEvent) => ev.key === 'Escape' && setOpen(null); addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, []);
  const pick = (c: string) => { setCat(c); try { history.replaceState(null, '', c === 'all' ? '#all' : '#' + c); } catch { /* sandbox */ } };
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return REG.filter((e) => cat === 'all' || e.cat === cat).map((e) => ({ e, v: s && !e.name.toLowerCase().includes(s) ? e.v.filter(([l]) => l.toLowerCase().includes(s)) : e.v })).filter((x) => x.v.length);
  }, [cat, q]);
  const shown = list.reduce((a, x) => a + x.v.length, 0), count = (c: string) => REG.filter((e) => e.cat === c).reduce((a, e) => a + e.v.length, 0);
  const code = open ? snippet(open.e, open.props) : '';
  const copy = () => { try { navigator.clipboard.writeText(code).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1400); }, () => {}); } catch { /* blocked */ } };
  return (
    <div className="page">
      <header className="top">
        <p className="kick">React · TypeScript · SVG</p>
        <h1>{TOTAL} interactive charts, ready to paste.</h1>
        <p className="lede">{REG.length} chart types, each in several designed styles. No chart library underneath: download one folder of plain React files, then copy any chart's code. Hover or tap a chart to try it.</p>
        <dl className="facts">
          <div><dt>{REG.length}</dt><dd>chart types</dd></div><div><dt>{TOTAL}</dt><dd>styles</dd></div><div><dt>0</dt><dd>dependencies</dd></div><div><dt>2</dt><dd>themes, light and dark</dd></div>
        </dl>
      </header>
      <nav className="bar" aria-label="Filter charts">
        <div className="row"><input id="search" type="search" placeholder="Search charts, e.g. donut, gradient, stepped" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search charts" />
          <div className="seg" role="group" aria-label="Theme">
            <button className={theme === 'light' ? 'on' : ''} aria-pressed={theme === 'light'} onClick={() => setT('light')}>Light</button>
            <button className={theme === 'dark' ? 'on' : ''} aria-pressed={theme === 'dark'} onClick={() => setT('dark')}>Dark</button>
          </div>
        </div>
        <div className="chips">
          <button className={cat === 'all' ? 'on' : ''} onClick={() => pick('all')}>All <span>{TOTAL}</span></button>
          {CATS.map(([id, n]) => <button key={id} className={cat === id ? 'on' : ''} onClick={() => pick(id)}>{n} <span>{count(id)}</span></button>)}
        </div>
      </nav>
      <main>
        {!shown && <p className="empty">No chart matches “{q}”. Try a chart type such as “radar”, or a style such as “gradient”.</p>}
        {list.map(({ e, v }) => (
          <section key={e.name} className="type">
            <h2>{e.name}<code>{'<' + pub(e) + ' />'}</code><span>{v.length} {v.length === 1 ? 'style' : 'styles'}</span></h2>
            <div className="grid">
              {v.map(([label, props]) => (
                <article key={label} className="card">
                  {META[e.name] && <header className="kh"><small>{META[e.name][0]}</small><div><b>{META[e.name][1]}</b>{META[e.name][2] != null && <><em className={META[e.name][2]! < 0 ? 'dn' : ''}>{META[e.name][2]! < 0 ? '↓' : '↑'} {Math.abs(META[e.name][2]!)}%</em><span>vs last month</span></>}</div></header>}
                  <Lazy h={slotH(e)}><Safe><e.C {...e.base} {...props} /></Safe></Lazy>
                  <footer><span>{label}</span><button onClick={() => { setOpen({ e, label, props }); setCopied(false); }}>Code</button></footer>
                </article>
              ))}
            </div>
          </section>
        ))}
      </main>
      <p className="foot">Sample data is generated for the preview. Colours come from eight CSS variables, checked for colour-blind separation in both themes.</p>
      {open && (
        <div className="scrim" onClick={() => setOpen(null)}>
          <div className="sheet" role="dialog" aria-modal="true" aria-label={open.e.name + ' code'} onClick={(ev) => ev.stopPropagation()}>
            <div className="sheet-h"><div><b>{open.e.name}</b><span>{open.label}</span></div><button className="x" onClick={() => setOpen(null)} aria-label="Close">Close</button></div>
            <div className="demo"><open.e.C {...open.e.base} {...open.props} /></div>
            <div className="setup"><span><b>First time?</b> Add the chart files to <code>src/components/charts</code>, then import <code>charts.css</code> once.</span><a className="dl" href="liniqo-charts.zip" download>Download files</a></div>
            <pre><code>{code}</code></pre>
            <button className="copy" onClick={copy}>{copied ? 'Copied' : 'Copy code'}</button>
          </div>
        </div>
      )}
    </div>
  );
}
