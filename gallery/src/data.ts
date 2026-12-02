import { rng } from './core';
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const PLANS = ['Starter', 'Team', 'Business', 'Scale', 'Enterprise'];
export const REGIONS = ['Asia', 'Europe', 'N. America', 'S. America', 'Africa', 'Oceania'];
export const CHANNELS = ['Organic', 'Paid', 'Email', 'Social', 'Referral', 'Direct', 'Partner', 'Events'];

export const walk = (seed: number, n = 12, base = 50, vol = 14, trend = 1.5) => {
  const r = rng(seed); let v = base;
  return Array.from({ length: n }, () => { v = Math.max(base * 0.25, v + (r() - 0.45) * vol + trend); return Math.round(v); });
};
export const ts = (names: string[], seed = 3, n = 12) => ({
  labels: MONTHS.slice(0, n),
  series: names.map((name, i) => ({ name, values: walk(seed + i * 11, n, 30 + i * 9, 24, 2.6) })),
});
export const cat = (labels: string[], seed = 5, lo = 20, hi = 95) => {
  const r = rng(seed); return labels.map((label) => ({ label, value: Math.round(lo + r() * (hi - lo)) }));
};
export const multi = (labels: string[], names: string[], seed = 9, lo = 10, hi = 60) => {
  const r = rng(seed);
  return { labels, series: names.map((name) => ({ name, values: labels.map(() => Math.round(lo + r() * (hi - lo))) })) };
};
export const norm = (seed: number, n: number, mu = 50, sd = 15) => {
  const r = rng(seed);
  return Array.from({ length: n }, () => mu + sd * Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r()));
};
export const pts = (seed: number, n = 40, slope = 0.7) => {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => { const x = 8 + r() * 84; return { x, y: Math.max(4, Math.min(96, 12 + x * slope + (r() - 0.5) * 34)), r: 3 + r() * 11, label: 'Item ' + (i + 1) }; });
};
