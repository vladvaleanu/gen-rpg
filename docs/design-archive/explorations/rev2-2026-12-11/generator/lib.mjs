// Shared helpers for the exploration canvas generator.
export const C = {
  bg: '#0B0A10', sky: '#0E0C16', panel: '#15111D', raised: '#1E1A28', border: '#3A3145',
  borderS: '#6F5D99', text: '#F1ECE2', muted: '#A69CB8', gold: '#E2B65C', hp: '#C8403F',
  mana: '#6FA8FF', ok: '#7BD88F',
};
export const FIRE = { id: 'F', core: '#FFE2A8', main: '#FF9A4D', deep: '#FF7A3D', name: 'foc' };
export const FROST = { id: 'I', core: '#E3F4FF', main: '#7CC8FF', deep: '#2E5A7A', name: 'ger' };
export const PAL = { F: FIRE, I: FROST };

export const DIRS = {
  A: { id: 'A', name: 'Geometric plat', short: 'A · Geometric plat' },
  B: { id: 'B', name: 'Linie gravată', short: 'B · Linie gravată' },
  C: { id: 'C', name: 'Siluetă și lumină', short: 'C · Siluetă și lumină' },
};

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Shared SVG defs; identical on every board, so ids may repeat safely.
export function defs() {
  const rim = (id, col, x1, x2) =>
    `<linearGradient id="${id}" x1="${x1}" y1="0" x2="${x2}" y2="0.25"><stop offset="0" stop-color="${col}" stop-opacity="1"></stop><stop offset=".55" stop-color="${col}" stop-opacity="0"></stop></linearGradient>`;
  const pool = (id, col, o) =>
    `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${o}"></stop><stop offset="1" stop-color="${col}" stop-opacity="0"></stop></radialGradient>`;
  const halo = (id, p) =>
    `<radialGradient id="${id}"><stop offset="0" stop-color="${p.core}" stop-opacity=".95"></stop><stop offset=".35" stop-color="${p.main}" stop-opacity=".55"></stop><stop offset="1" stop-color="${p.deep}" stop-opacity="0"></stop></radialGradient>`;
  const hatch = (id, col, gap, ang, w) =>
    `<pattern id="${id}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(${ang})"><line x1="0" y1="0" x2="0" y2="${gap}" stroke="${col}" stroke-width="${w}"></line></pattern>`;
  return `<svg width="0" height="0" aria-hidden="true" style="position: absolute"><defs>
<filter id="xGlow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="6" result="b"></feGaussianBlur><feMerge><feMergeNode in="b"></feMergeNode><feMergeNode in="SourceGraphic"></feMergeNode></feMerge></filter>
<filter id="xB4" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"></feGaussianBlur></filter>
<filter id="xB10" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="10"></feGaussianBlur></filter>
<filter id="xSoft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16"></feGaussianBlur></filter>
${rim('xRimFR', FIRE.main, 1, 0)}${rim('xRimFL', FIRE.main, 0, 1)}${rim('xRimIR', FROST.main, 1, 0)}${rim('xRimIL', FROST.main, 0, 1)}
${pool('xPoolF', FIRE.deep, 0.5)}${pool('xPoolI', FROST.main, 0.38)}${pool('xPoolFs', FIRE.deep, 0.85)}${pool('xPoolIs', FROST.main, 0.7)}
${halo('xHaloF', FIRE)}${halo('xHaloI', FROST)}
${hatch('xHatch', '#6E6286', 4, 45, 1)}${hatch('xHatchX', '#6E6286', 4, -45, 1)}${hatch('xHatchF', FIRE.deep, 3.5, 45, 1.2)}${hatch('xHatchI', FROST.main, 3.5, 45, 1.2)}
<clipPath id="xHalfL" clipPathUnits="objectBoundingBox"><rect x="0" y="0" width=".5" height="1"></rect></clipPath>
<clipPath id="xHalfR" clipPathUnits="objectBoundingBox"><rect x=".5" y="0" width=".5" height="1"></rect></clipPath>
<linearGradient id="xFadeR" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${C.gold}" stop-opacity=".9"></stop><stop offset="1" stop-color="${C.gold}" stop-opacity="0"></stop></linearGradient>
<linearGradient id="xFadeL" x1="1" x2="0" y1="0" y2="0"><stop offset="0" stop-color="${C.gold}" stop-opacity=".9"></stop><stop offset="1" stop-color="${C.gold}" stop-opacity="0"></stop></linearGradient>
</defs></svg>`;
}

// ---------- styled shapes ----------
const A_FILL = {
  cloth: ['#2A2340', '#4A3E66'], cloth2: ['#221B35', '#4A3E66'], metal: ['#262B36', '#4A5468'],
  metal2: ['#2E3442', '#4A5468'], stone: ['#25222D', '#3E3848'], stone2: ['#2B2833', '#3E3848'],
  steel: ['#4E5666', '#6A7486'], sack: ['#3A3026', '#5A4A38'], wood2: ['#4A3826', '#6B4E2E'],
  void: ['#0B0A10', '#0B0A10'], fur: ['#2C3340', '#4A5468'], ash: ['#2A2433', '#4A3E66'],
};

function attrs(el) {
  const { tag, r, ...rest } = el;
  return Object.entries(rest)
    .filter(([k]) => !['lit', 'el', 'w', 'noHatch'].includes(k))
    .map(([k, v]) => `${k === 'rad' ? 'r' : k}="${v}"`)
    .join(' ');
}

// style: 'A' | 'B' | 'C'; lit: 'L'|'R' side facing the magic; el: 'F'|'I' element of the light.
export function shape(style, el, lit = 'R', light = 'F') {
  const r = el.r;
  const a = attrs(el);
  const t = el.tag;
  if (style === 'R') return r === 'void' || r === 'trim' ? '' : `<${t} ${a} fill="none" stroke="url(#xRim${light}${lit})" stroke-width="${r === 'wood' ? 1.6 : 2.6}" stroke-linejoin="round" stroke-linecap="round"></${t}>`;
  if (r === 'wood' || r === 'trim') {
    const w = el.w ?? (r === 'wood' ? 5 : 2);
    if (style === 'A') return `<${t} ${a} fill="none" stroke="${r === 'wood' ? '#6B4E2E' : '#6E5E94'}" stroke-width="${w}" stroke-linecap="round" stroke-opacity="${r === 'trim' ? 0.8 : 1}"></${t}>`;
    if (style === 'B') return r === 'wood'
      ? `<${t} ${a} fill="none" stroke="${C.muted}" stroke-width="${w}" stroke-linecap="round"></${t}><${t} ${a} fill="none" stroke="${C.sky}" stroke-width="${Math.max(1, w - 2.8)}" stroke-linecap="round"></${t}>`
      : `<${t} ${a} fill="none" stroke="${C.muted}" stroke-width="1" stroke-opacity=".7"></${t}>`;
    // C
    return r === 'wood'
      ? `<${t} ${a} fill="none" stroke="#06050A" stroke-width="${w}" stroke-linecap="round"></${t}><${t} ${a} fill="none" stroke="url(#xRim${light}${lit})" stroke-width="1.5" stroke-linecap="round"></${t}>`
      : '';
  }
  const [f, s] = A_FILL[r] ?? A_FILL.cloth;
  if (style === 'A') return `<${t} ${a} fill="${f}" stroke="${s}" stroke-width="2" stroke-linejoin="round"></${t}>`;
  if (style === 'B') {
    const base = `<${t} ${a} fill="${r === 'void' ? C.bg : C.sky}" stroke="${C.muted}" stroke-width="1.4" stroke-linejoin="round"></${t}>`;
    if (r === 'void' || el.noHatch) return base;
    const full = r === 'cloth2' || r === 'stone2' || r === 'metal2' || r === 'fur';
    const clip = full ? '' : ` clip-path="url(#xHalf${lit === 'R' ? 'L' : 'R'})"`;
    return `${base}<${t} ${a} fill="url(#${r === 'cloth2' || r === 'fur' ? 'xHatchX' : 'xHatch'})" stroke="none"${clip}></${t}>`;
  }
  if (r === 'void') return `<${t} ${a} fill="#000"></${t}>`;
  return `<${t} ${a} fill="#06050A" stroke="url(#xRim${light}${lit})" stroke-width="2.2" stroke-linejoin="round"></${t}>`;
}

export const shapes = (style, list, lit, light) => list.map((e) => shape(style, e, lit, light)).join('');

// Polygon of width w between two points (a limb or a stick).
export function limb([x1, y1], [x2, y2], w1, w2 = w1) {
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  const p = (x, y, w, s) => `${(x + nx * w * s / 2).toFixed(1)},${(y + ny * w * s / 2).toFixed(1)}`;
  return `${p(x1, y1, w1, 1)} ${p(x2, y2, w2, 1)} ${p(x2, y2, w2, -1)} ${p(x1, y1, w1, -1)}`;
}

// Light pool on the ground under a figure.
export function pool(x, y, rx, el, style, strong = false) {
  const id = `xPool${el}${strong || style === 'C' ? 's' : ''}`;
  return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.16}" fill="url(#${id})"></ellipse>`;
}

// Glow halo (no filter: safe to animate).
export const halo = (x, y, r, el, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#xHalo${el})" opacity="${o}"></circle>`;

// ---------- board chrome ----------
const FONTS = '<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&amp;family=Inter:wght@400;500;600&amp;family=JetBrains+Mono:wght@500&amp;display=swap" rel="stylesheet">';

export function header({ kicker, title, sub, x = 48, y = 36, w = 980 }) {
  return `<header style="position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; display: flex; flex-direction: column; gap: 6px">
<p style="margin: 0; font-size: 13px; font-weight: 500; color: ${C.muted}">${kicker}</p>
<h1 style="margin: 0; font-family: Cinzel, serif; font-size: 32px; line-height: 1.1; font-weight: 700; color: ${C.text}">${title}</h1>
${sub ? `<p style="margin: 0; font-size: 15px; line-height: 1.45; color: ${C.muted}">${sub}</p>` : ''}
</header>`;
}

// Note panel: what a direction implies. items: [[label, text], ...]
export function note({ x, y, w, h, title = 'Ce implică', items, verdict, extra = '' }) {
  const rows = items.map(([l, t]) => `<div style="display: flex; flex-direction: column; gap: 3px"><h3 style="margin: 0; font-size: 13px; font-weight: 600; color: ${C.gold}">${l}</h3><p style="margin: 0; font-size: 14px; line-height: 1.45; color: ${C.text}">${t}</p></div>`).join('');
  return `<aside style="position: absolute; left: ${x}px; top: ${y}px; width: ${w}px; ${h ? `height: ${h}px; ` : ''}box-sizing: border-box; padding: 20px 22px; display: flex; flex-direction: column; gap: 14px; background: ${C.panel}; border: 1px solid ${C.border}; border-radius: 14px">
<h2 style="margin: 0; font-family: Cinzel, serif; font-size: 18px; font-weight: 700; color: ${C.text}">${title}</h2>
${rows}
${extra}
${verdict ? `<p style="margin: 0; padding-top: 12px; border-top: 1px solid ${C.border}; font-size: 14px; line-height: 1.45; color: ${C.muted}">${verdict}</p>` : ''}
</aside>`;
}

export const label = (x, y, text, { size = 13, color = C.muted, anchor = 'middle', weight = 500, family = 'Inter, sans-serif' } = {}) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}" font-family="${family}" font-size="${size}" font-weight="${weight}">${text}</text>`;

export const tag = (text, color = C.muted) =>
  `<span style="display: inline-block; padding: 3px 8px; border: 1px solid ${color === C.muted ? C.border : color}; border-radius: 6px; font-size: 12px; font-weight: 600; color: ${color}">${text}</span>`;

// A board = { file, title, page, css, body }. Returns { dc, preview }.
export function board({ title, css = '', body, w = 1440, h = 900 }) {
  const style = `body{margin:0;background:${C.bg}}
a{color:${C.gold}}a:hover{color:#F3D48F}
${css}`;
  const root = `<div style="position: relative; width: ${w}px; height: ${h}px; overflow: hidden; background: ${C.bg}; color: ${C.text}; font-family: Inter, system-ui, sans-serif">
${defs()}
${body}
</div>`;
  const dc = `<!doctype html>
<html lang="ro">
<head>
<meta charset="utf-8">
<title>${title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
${FONTS}
<style>
${style}
</style>
</helmet>
${root}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${w},"height":${h}}}'>
class Component extends DCLogic {
  renderVals() {
    return {};
  }
}
</script>
</body>
</html>
`;
  const preview = `<!doctype html><html lang="ro"><head><meta charset="utf-8"><title>${title}</title>${FONTS}<style>${style}</style></head><body>${root}</body></html>`;
  return { dc, preview };
}
