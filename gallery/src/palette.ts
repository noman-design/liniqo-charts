// Custom chart colours. People pick one or more brand colours; every series slot (--c1 … --c8) gets a
// shade of one of them, so neighbouring series stay easy to tell apart. Mixing happens in OKLab so tints
// and shades keep their hue. With no colours picked the charts keep the default monochrome palette.

type RGB = [number, number, number];
type Lab = [number, number, number];

const hexRgb = (h: string): RGB => {
  let s = h.replace('#', '').trim();
  if (s.length === 3) s = s.split('').map((c) => c + c).join('');
  const n = parseInt(s.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const toLin = (c: number) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
const fromLin = (c: number) => { const v = c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055; return Math.round(Math.min(1, Math.max(0, v)) * 255); };

const toLab = (hex: string): Lab => {
  const [r, g, b] = hexRgb(hex).map(toLin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};
const fromLab = ([L, a, b]: Lab): string => {
  const l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3);
  const m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3);
  const s = Math.pow(L - 0.0894841775 * a - 1.291485548 * b, 3);
  const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map(fromLin);
  return '#' + rgb.map((v) => v.toString(16).padStart(2, '0')).join('');
};
const mix = (a: string, b: string, t: number) => { const x = toLab(a), y = toLab(b); return fromLab([x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]); };
export const lightness = (hex: string) => toLab(hex)[0];
export const isHex = (s: string) => /^#?[0-9a-f]{6}$/i.test(s.trim());

const LIGHT = { bg: '#ffffff', ink: '#18181b' }, DARK = { bg: '#141416', ink: '#f4f4f5' };
// shade ladder: + moves toward the page background (lighter on light pages), - toward the ink
const ONE = [0, 0.5, -0.4, 0.75, 0.25, -0.2, 0.62, -0.55];
const MANY = [0, 0.5, -0.35, 0.75];

/** CSS variables for a palette built from `colors`, for the light or dark theme. */
export function paletteVars(colors: string[], theme: 'light' | 'dark'): Record<string, string> {
  if (!colors.length) return {};
  const T = theme === 'dark' ? DARK : LIGHT, n = colors.length;
  const shade = (c: string, k: number) => (k === 0 ? c : k > 0 ? mix(c, T.bg, k) : mix(c, T.ink === '#18181b' ? '#000000' : '#ffffff', -k * 0.8));
  const v: Record<string, string> = {};
  for (let i = 0; i < 8; i++) {
    const c = shade(colors[i % n], n === 1 ? ONE[i] : MANY[Math.floor(i / n) % MANY.length]);
    v['--c' + (i + 1)] = c;
    v['--on' + (i + 1)] = lightness(c) > 0.66 ? '#18181b' : '#fafafa';
  }
  const a = colors[0], b = colors[1] || shade(a, -0.35);
  Object.assign(v, {
    '--seq-hi': a, '--seq-lo': mix(a, T.bg, 0.9), '--seq2-hi': b, '--seq2-lo': mix(b, T.bg, 0.9),
    '--seq-on-hi': lightness(a) > 0.66 ? '#18181b' : '#fafafa',
    '--div-neg': colors[1] || mix(a, T.bg, 0.55),
    '--s-good': a, '--s-warn': mix(a, T.bg, 0.45), '--s-crit': colors[1] || mix(a, T.bg, 0.72), '--good-ink': a,
    '--dot': mix(a, T.bg, theme === 'dark' ? 0.55 : 0.6),
  });
  return v;
}

/** CSS to paste next to charts.css so the downloaded charts use the same colours. */
export function paletteCss(colors: string[]): string {
  if (!colors.length) return '';
  const rule = (o: Record<string, string>) => Object.entries(o).map(([k, x]) => `  ${k}: ${x};`).join('\n');
  return `/* Liniqo Charts palette: ${colors.join(', ')}. Add after charts.css. */\n.ch {\n${rule(paletteVars(colors, 'light'))}\n}\n.dark .ch,\n[data-theme="dark"] .ch {\n${rule(paletteVars(colors, 'dark'))}\n}\n`;
}

export const PRESETS: [string, string[]][] = [
  ['Mono', []], ['Indigo', ['#4f46e5']], ['Emerald', ['#059669']], ['Ocean', ['#0284c7']], ['Rose', ['#e11d48']],
  ['Indigo + amber', ['#4f46e5', '#f59e0b']], ['Teal + coral', ['#0d9488', '#f97362']], ['Violet + lime', ['#7c3aed', '#84cc16']],
];
