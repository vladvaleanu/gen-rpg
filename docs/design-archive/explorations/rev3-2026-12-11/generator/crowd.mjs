// Hooded spectators lit only by the duel's magic.
import { C, FIRE, FROST } from './lib.mjs';

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// One spectator: shoulders + hood, baseline at (x, y), scale s.
export const hoodPath = (x, y, s) => {
  const f = (n) => n.toFixed(1);
  return `M${f(x - 11 * s)} ${f(y)} Q${f(x - 11 * s)} ${f(y - 9 * s)} ${f(x - 6 * s)} ${f(y - 10 * s)} L${f(x - 7 * s)} ${f(y - 16 * s)} Q${f(x - 7 * s)} ${f(y - 26 * s)} ${f(x)} ${f(y - 29 * s)} Q${f(x + 7 * s)} ${f(y - 26 * s)} ${f(x + 7 * s)} ${f(y - 16 * s)} L${f(x + 6 * s)} ${f(y - 10 * s)} Q${f(x + 11 * s)} ${f(y - 9 * s)} ${f(x + 11 * s)} ${f(y)} Z`;
};
const armsPath = (x, y, s) => `M${(x - 8 * s).toFixed(1)} ${(y - 9 * s).toFixed(1)} L${(x - 13 * s).toFixed(1)} ${(y - 31 * s).toFixed(1)} M${(x + 8 * s).toFixed(1)} ${(y - 9 * s).toFixed(1)} L${(x + 13 * s).toFixed(1)} ${(y - 31 * s).toFixed(1)}`;

// light from sources: [{ x, y, p, R, k }]
function lightAt(x, y, sources) {
  let best = null;
  for (const L of sources) {
    const d = Math.hypot(x - L.x, (y - L.y) * 1.3);
    const I = Math.max(0, 1 - d / L.R) * (L.k ?? 1);
    if (I > 0.04 && (!best || I > best.I)) best = { I, L };
  }
  return best;
}

// A row of spectators. pts: [[x, y, s], ...]. o: { fill, sources, faces, arms, cls }
export function row(pts, o = {}) {
  const fill = o.fill ?? '#1E1A28';
  const cn = (o.cls ?? '').trim();
  const bodies = pts.map(([x, y, s]) => `<path d="${hoodPath(x, y, s)}"></path>`).join('');
  const faces = o.faces ? pts.map(([x, y, s]) => `<ellipse cx="${x.toFixed(1)}" cy="${(y - 18 * s).toFixed(1)}" rx="${(3.6 * s).toFixed(1)}" ry="${(5 * s).toFixed(1)}"></ellipse>`).join('') : '';
  const arms = o.arms ? `<g class="${cn}arms" stroke="${fill}" stroke-width="${(3.6 * pts[0][2]).toFixed(1)}" stroke-linecap="round" fill="none">${pts.filter((_, i) => i % (o.armsEvery ?? 2) === 0).map(([x, y, s]) => `<path d="${armsPath(x, y, s)}"></path>`).join('')}</g>` : '';
  const rims = (o.sources ?? []).length ? pts.map(([x, y, s]) => {
    const b = lightAt(x, y - 14 * s, o.sources);
    if (!b) return '';
    const side = b.L.x >= x ? 'R' : 'L';
    return `<path d="${hoodPath(x, y, s)}" fill="${b.L.p.deep}" fill-opacity="${(b.I * 0.16).toFixed(2)}" stroke="url(#xRim${b.L.p.id}${side})" stroke-width="${(1.7 * Math.max(0.7, s)).toFixed(1)}" opacity="${Math.min(1, b.I * 1.25).toFixed(2)}"></path>`;
  }).join('') : '';
  return `<g${cn ? ` class="${cn}"` : ''}>${arms}<g fill="${fill}">${bodies}</g>${faces ? `<g fill="#0B0A10">${faces}</g>` : ''}${rims}</g>`;
}

// Points along the top arc of an ellipse (cx, cy, a, b), between x0 and x1, every step px.
export function arcPts(cx, cy, a, b, x0, x1, step, s, r, aisle = 0) {
  const pts = [];
  let i = 0;
  for (let x = x0; x <= x1; x += step) {
    i++;
    if (aisle && i % aisle === 0) continue;
    const t = (x - cx) / a;
    if (Math.abs(t) >= 1) continue;
    const y = cy - b * Math.sqrt(1 - t * t);
    pts.push([x + (r() - 0.5) * step * 0.35, y + (r() - 0.5) * 2, s * (0.92 + r() * 0.16)]);
  }
  return pts;
}

// Single silhouette band (V3): all hoods of a row in one path.
export const bandPath = (pts) => pts.map(([x, y, s]) => hoodPath(x, y, s)).join(' ');

export const DUEL_LIGHT = (k = 1) => [
  { x: 720, y: 380, p: FIRE, R: 440 * k, k: 1 },
  { x: 430, y: 350, p: FIRE, R: 260 * k, k: 0.7 },
  { x: 1010, y: 470, p: FROST, R: 280 * k, k: 0.8 },
];
export { C };
