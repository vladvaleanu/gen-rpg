// Procedural VFX library drawings, three rendering directions.
import { C, FIRE, FROST, shape } from './lib.mjs';

// Paint for a layer: outer (deep), mid (main), core.
export function fx(style, p, layer, o = {}) {
  const anim = o.anim;
  if (style === 'A') {
    if (layer === 'outer') return `fill="${p.deep}" fill-opacity=".55"`;
    if (layer === 'mid') return `fill="${p.main}"`;
    return `fill="${p.core}"${anim ? '' : ' filter="url(#xGlow)"'}`;
  }
  if (style === 'B') {
    if (layer === 'outer') return `fill="url(#xHatch${p.id})" stroke="${p.deep}" stroke-width="1.3"`;
    if (layer === 'mid') return `fill="none" stroke="${p.main}" stroke-width="1.8" stroke-linejoin="round"`;
    return `fill="${p.core}"`;
  }
  if (layer === 'outer') return `fill="${p.deep}" fill-opacity=".5"${anim ? '' : ' filter="url(#xB10)"'}`;
  if (layer === 'mid') return `fill="${p.main}" fill-opacity=".8"${anim ? '' : ' filter="url(#xB4)"'}`;
  return `fill="${p.core}"${anim ? '' : ' filter="url(#xGlow)"'}`;
}
const st = (style, p, layer, w = 2) => style === 'B'
  ? `fill="none" stroke="${layer === 'core' ? p.core : layer === 'mid' ? p.main : p.deep}" stroke-width="${w * 0.8}" stroke-linecap="round"`
  : `fill="none" stroke="${layer === 'core' ? p.core : layer === 'mid' ? p.main : p.deep}" stroke-width="${w}" stroke-linecap="round"${style === 'C' && layer !== 'core' ? ' filter="url(#xB4)"' : ''}`;

// ---------- forms: local tile 200 x 110, travelling to the right ----------
export const FORMS = {
  lance: (s, p, o) => `<g ${st(s, p, 'mid', 2)} opacity=".7"><path d="M18 49 L112 52"></path><path d="M30 62 L112 58"></path></g>
<polygon points="6,55 148,47 166,55 148,63" ${fx(s, p, 'outer', o)}></polygon>
<polygon points="118,45 190,55 118,65 132,55" ${fx(s, p, 'mid', o)}></polygon>
<polygon points="136,51 182,55 136,59 146,55" ${fx(s, p, 'core', o)}></polygon>`,
  sfera: (s, p, o) => `<path d="M8 55 Q70 34 128 36 A20 20 0 0 1 128 74 Q70 76 8 55Z" ${fx(s, p, 'outer', o)}></path>
<circle cx="136" cy="55" r="22" ${fx(s, p, 'mid', o)}></circle>
<circle cx="139" cy="54" r="11" ${fx(s, p, 'core', o)}></circle>`,
  val: (s, p, o) => `<g ${st(s, p, 'outer', 3)} opacity=".8"><path d="M16 34 L78 34"></path><path d="M6 55 L84 55"></path><path d="M16 76 L78 76"></path></g>
<path d="M70 6 Q150 55 70 104 L88 104 Q170 55 88 6Z" ${fx(s, p, 'outer', o)}></path>
<path d="M94 14 Q164 55 94 96 L102 96 Q174 55 102 14Z" ${fx(s, p, 'mid', o)}></path>
<path d="M108 22 Q168 55 108 88" ${st(s, p, 'core', 3)}></path>`,
  cioburi: (s, p, o) => [[40, 40, 5], [64, 70, 6], [92, 30, 7], [112, 60, 9], [138, 38, 6], [150, 74, 7], [176, 52, 8]]
    .map(([x, y, k], i) => `<polygon points="${x - k * 2.4},${y - k * 0.7} ${x + k * 1.7},${y} ${x - k * 2.4},${y + k * 0.7}" ${fx(s, p, ['outer', 'mid', 'core'][i % 3], o)}></polygon>`).join(''),
  inel: (s, p, o) => `<rect x="92" y="28" width="22" height="58" rx="11" fill="${C.borderS}" opacity=".5"></rect>
<ellipse cx="103" cy="66" rx="78" ry="22" ${st(s, p, 'outer', 9)} opacity=".55"></ellipse>
<ellipse cx="103" cy="66" rx="78" ry="22" ${st(s, p, 'mid', 2.5)}></ellipse>
${[[30, 58], [150, 84], [168, 52]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" ${fx(s, p, 'core', o)}></circle>`).join('')}`,
  coloana: (s, p, o) => `<polygon points="84,0 124,0 120,96 88,96" ${fx(s, p, 'outer', o)}></polygon>
<polygon points="94,0 114,0 111,96 97,96" ${fx(s, p, 'mid', o)}></polygon>
<polygon points="101,0 107,0 106,96 102,96" ${fx(s, p, 'core', o)}></polygon>
<ellipse cx="104" cy="98" rx="44" ry="8" ${fx(s, p, 'mid', o)} opacity=".7"></ellipse>`,
};
export const FORM_NAMES = { lance: 'Lance', sfera: 'Sferă', val: 'Val', cioburi: 'Șuvoi de cioburi', inel: 'Inel orbital', coloana: 'Coloană' };

// ---------- impacts: local tile 200 x 120, ground y=100, center x=100 ----------
const burstPts = (cx, cy, r1, r2, n, rot = 0) => Array.from({ length: n * 2 }, (_, i) => {
  const a = (Math.PI * i) / n + rot, r = i % 2 ? r2 : r1 + ((i * 7) % 5);
  return `${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`;
}).join(' ');
const shard = (x, y, ang, k, attrs) => {
  const c = Math.cos(ang), s = Math.sin(ang);
  const P = (a, b) => `${(x + c * a - s * b).toFixed(1)},${(y + s * a + c * b).toFixed(1)}`;
  return `<polygon points="${P(-k * 1.6, -k * 0.6)} ${P(k * 1.8, 0)} ${P(-k * 1.6, k * 0.6)}" ${attrs}></polygon>`;
};
export const flame = (x, y, h, attrs) => `<path d="M${x} ${y} C${x - h * 0.45} ${y - h * 0.25} ${x - h * 0.2} ${y - h * 0.7} ${x} ${y - h} C${x + h * 0.2} ${y - h * 0.7} ${x + h * 0.45} ${y - h * 0.25} ${x} ${y}Z" ${attrs}></path>`;

export const IMPACTS = {
  explozie: (s, p, o) => `<circle cx="100" cy="58" r="46" ${fx(s, p, 'outer', o)}></circle>
<polygon points="${burstPts(100, 58, 33, 27, 9, 0.2)}" ${fx(s, p, 'mid', o)} stroke-linejoin="round"></polygon>
<circle cx="100" cy="58" r="13" ${fx(s, p, 'core', o)}></circle>
<circle cx="100" cy="58" r="56" ${st(s, p, 'mid', 2)} stroke-dasharray="16 12"></circle>`,
  eruptie: (s, p, o) => `<ellipse cx="100" cy="100" rx="74" ry="12" ${fx(s, p, 'outer', o)}></ellipse>
<path d="M62 100 Q70 54 76 34 Q82 54 90 100Z" ${fx(s, p, 'mid', o)}></path>
<path d="M88 100 Q98 34 104 6 Q110 34 120 100Z" ${fx(s, p, 'mid', o)}></path>
<path d="M118 100 Q126 62 132 46 Q138 62 144 100Z" ${fx(s, p, 'mid', o)}></path>
<path d="M98 100 Q102 54 104 34 Q106 54 110 100Z" ${fx(s, p, 'core', o)}></path>
<circle cx="66" cy="30" r="5" ${fx(s, p, 'core', o)}></circle><circle cx="140" cy="22" r="6" ${fx(s, p, 'core', o)}></circle>`,
  cioburi: (s, p, o) => `<circle cx="100" cy="58" r="12" ${fx(s, p, 'core', o)}></circle>
${Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * Math.PI * 2 + 0.3 + ((i * 37) % 7) * 0.05, r = 24 + ((i * 5) % 4) * 9; return shard(100 + Math.cos(a) * r, 60 + Math.sin(a) * r * 0.7, a + ((i % 3) - 1) * 0.5, 4 + ((i * 3) % 4) * 1.6, fx(s, p, i % 3 ? 'mid' : 'outer', o)); }).join('')}`,
  inel: (s, p, o) => `<ellipse cx="100" cy="96" rx="84" ry="16" ${st(s, p, 'outer', 6)} opacity=".6"></ellipse>
<ellipse cx="100" cy="96" rx="58" ry="11" ${st(s, p, 'mid', 3)}></ellipse>
<ellipse cx="100" cy="96" rx="30" ry="6" ${st(s, p, 'core', 2)}></ellipse>
<ellipse cx="100" cy="70" rx="12" ry="22" ${fx(s, p, 'mid', o)} opacity=".6"></ellipse>`,
  inghet: (s, p, o) => [[-38, 40, -0.5, 9], [-16, 70, -0.18, 11], [8, 86, 0.05, 12], [30, 60, 0.3, 10], [50, 36, 0.6, 8]]
    .map(([dx, h, a, w]) => `<g transform="translate(${100 + dx} 100) rotate(${(a * 180) / Math.PI})"><polygon points="${-w / 2},0 ${-w / 2},${-h + w} 0,${-h} ${w / 2},${-h + w} ${w / 2},0" ${fx(s, p, h > 60 ? 'mid' : 'outer', o)}></polygon><path d="M0 -6 L0 ${-h + 4}" stroke="${p.core}" stroke-width="1.6"></path></g>`).join('')
    + `<ellipse cx="100" cy="100" rx="64" ry="8" ${fx(s, p, 'outer', o)}></ellipse>`,
  bazin: (s, p, o) => `<ellipse cx="100" cy="98" rx="80" ry="14" ${fx(s, p, 'outer', o)}></ellipse>
<ellipse cx="100" cy="98" rx="52" ry="8" ${fx(s, p, 'mid', o)}></ellipse>
${flame(64, 96, 18, fx(s, p, 'mid', o))}${flame(104, 96, 26, fx(s, p, 'mid', o))}${flame(138, 98, 16, fx(s, p, 'mid', o))}
${flame(104, 96, 12, fx(s, p, 'core', o))}<circle cx="84" cy="88" r="3" fill="${p.core}"></circle><circle cx="124" cy="90" r="2.5" fill="${p.core}"></circle>`,
};
export const IMPACT_NAMES = { explozie: 'Explozie', eruptie: 'Erupție din pământ', cioburi: 'Spargere în cioburi', inel: 'Inel de șoc', inghet: 'Îngheț', bazin: 'Bazin persistent' };

// ---------- neutral target and status marks: local 150 x 170, ground y=160 ----------
export function target(style, o = {}) {
  return shape(style, { tag: 'path', r: o.role ?? 'ash', d: 'M60 76 Q75 66 90 76 L104 160 L46 160Z' }, 'R', o.light ?? 'F')
    + shape(style, { tag: 'circle', r: o.role ?? 'ash', cx: 75, cy: 54, rad: 15 }, 'R', o.light ?? 'F');
}
const TGT = 'M60 76 Q75 66 90 76 L104 160 L46 160Z M60 54 a15 15 0 1 0 30 0 a15 15 0 1 0 -30 0';

export const STATUS = {
  arsura: (s, o) => `${target(s)}${[[62, 80, 18], [90, 80, 16], [75, 40, 22]].map(([x, y, h]) => flame(x, y, h, fx(s, FIRE, 'mid', o)) + flame(x, y, h * 0.5, fx(s, FIRE, 'core', o))).join('')}`,
  bazin: (s, o) => `<ellipse cx="75" cy="160" rx="66" ry="11" ${fx(s, FIRE, 'outer', o)}></ellipse><ellipse cx="75" cy="160" rx="40" ry="6" ${fx(s, FIRE, 'mid', o)}></ellipse>${target(s)}${flame(26, 162, 14, fx(s, FIRE, 'mid', o))}${flame(124, 162, 12, fx(s, FIRE, 'mid', o))}${flame(112, 166, 9, fx(s, FIRE, 'core', o))}`,
  incetinire: (s, o) => `${target(s, { light: 'I' })}${[[52, 118], [98, 118]].map(([x, y]) => [[-6, 0, -0.6, 14], [0, 0, 0, 18], [6, 0, 0.6, 13]].map(([dx, dy, a, h]) => `<g transform="translate(${x + dx} ${y + dy}) rotate(${(a * 180) / Math.PI})"><polygon points="-3,0 -3,${-h + 3} 0,${-h} 3,${-h + 3} 3,0" ${fx(s, FROST, 'mid', o)}></polygon></g>`).join('')).join('')}
<path d="M48 160 L56 136 L64 160 M86 160 L94 140 L102 160" ${st(s, FROST, 'core', 1.6)} opacity=".8"></path>`,
  scutFoc: (s, o) => `${target(s)}<path d="M18 160 Q18 34 75 26 Q132 34 132 160" fill="${FIRE.deep}" fill-opacity=".14" ${s === 'B' ? `stroke="${FIRE.main}" stroke-width="1.6" stroke-dasharray="2 4"` : `stroke="${FIRE.main}" stroke-width="2.2"`}></path><ellipse cx="75" cy="112" rx="64" ry="14" ${st(s, FIRE, 'mid', 2)}></ellipse>${[[16, 110], [120, 122], [96, 99]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" ${fx(s, FIRE, 'core', o)}></circle>`).join('')}`,
  scutGer: (s, o) => `${target(s, { light: 'I' })}<polygon points="16,160 16,84 40,36 110,36 134,84 134,160" fill="${FROST.deep}" fill-opacity="${s === 'C' ? 0.45 : 0.4}" stroke="${FROST.main}" stroke-width="2.2" stroke-linejoin="round"></polygon><path d="M16 84 L134 84 M40 36 L75 84 L110 36 M75 84 L75 160 M16 122 L134 122" stroke="${FROST.core}" stroke-width="1" stroke-opacity=".6" fill="none"></path>`,
  eschiva: (s, o) => `<path d="${TGT}" fill="none" stroke="${C.muted}" stroke-opacity=".5" stroke-width="1.4" stroke-dasharray="2 5"></path>
<g transform="translate(26 0)">${[66, 86, 106, 126, 146].map((y, i) => `<rect x="${44 + (i % 2) * 6}" y="${y - 6}" width="${58 - (i % 2) * 10}" height="9" fill="${s === 'B' ? 'url(#xHatch)' : s === 'C' ? '#06050A' : '#2A2433'}" stroke="${s === 'C' ? FIRE.main : C.borderS}" stroke-width="1" opacity="${0.9 - i * 0.12}"></rect>`).join('')}<circle cx="75" cy="50" r="14" fill="${s === 'C' ? '#06050A' : '#2A2433'}" stroke="${s === 'C' ? FIRE.main : C.borderS}" stroke-dasharray="4 3"></circle></g>`,
  puls: (s, o) => `${target(s)}<circle cx="75" cy="8" r="20" ${fx(s, FIRE, 'outer', o)}></circle><circle cx="75" cy="8" r="10" ${fx(s, FIRE, 'mid', o)}></circle><circle cx="75" cy="8" r="5" ${fx(s, FIRE, 'core', o)}></circle>
<ellipse cx="75" cy="8" rx="30" ry="7" ${st(s, FIRE, 'mid', 1.6)} stroke-dasharray="3 5"></ellipse>
<path d="M75 38 L75 30 M52 30 L60 22 M98 30 L90 22" ${st(s, FIRE, 'core', 1.6)}></path>`,
};
export const STATUS_INFO = {
  arsura: ['Arsură', 'arsura', FIRE, '2', 'flăcări mici pe umeri și pe cap'],
  bazin: ['Bazin', 'bazin', FIRE, '3', 'balta rămâne pe teren, sub țintă'],
  incetinire: ['Încetinire', 'incetinire', FROST, '1', 'brumă pe mâini; −1 mană în tura următoare'],
  scutFoc: ['Scut de foc', 'scutFoc', FIRE, '1', 'cupolă cu jar care se rotește'],
  scutGer: ['Scut de gheață', 'scutGer', FROST, '1', 'cupolă fațetată; stinge arsura'],
  eschiva: ['Eschivă', 'eschiva', C, '', 'conturul se destramă și reapare'],
  puls: ['Puls în așteptare', 'puls', FIRE, '1', 'sfera stă deasupra celui care a aruncat'],
};

// ---------- rune glyphs, 24-px grid, 1.8 stroke ----------
const burst = Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2 + 0.2, r1 = 5.5, r2 = i % 2 ? 8.5 : 10; return `M${(12 + Math.cos(a) * r1).toFixed(1)} ${(12 + Math.sin(a) * r1).toFixed(1)} L${(12 + Math.cos(a) * r2).toFixed(1)} ${(12 + Math.sin(a) * r2).toFixed(1)}`; }).join(' ');
export const GLYPHS = {
  proiectil: '<path d="M4 20 L18 6 M11 6 H18 V13"></path>',
  val: '<path d="M2 10 Q6 5 10 10 Q14 15 18 10 Q20 8 22 9 M2 16 Q6 11 10 16 Q14 21 18 16 Q20 14 22 15"></path>',
  puls: '<circle cx="16" cy="8" r="3.5"></circle><path d="M13 11 L5 19 M11 8 L5 14 M16 13 L10 19"></path>',
  orbita: '<ellipse cx="12" cy="12" rx="9.5" ry="4.5"></ellipse><circle cx="12" cy="12" r="2.2"></circle><circle cx="20" cy="14.3" r="1.2"></circle>',
  foc: '<path d="M12 21c4 0 7-3 7-7 0-4-3-6-4-10-2 3-3 4-3 6-1-1-2-2-2-4-3 3-5 5-5 8 0 4 3 7 7 7z"></path>',
  ger: '<path d="M12 3 V21 M4.2 7.5 L19.8 16.5 M4.2 16.5 L19.8 7.5 M9.6 4.6 L12 7 L14.4 4.6 M9.6 19.4 L12 17 L14.4 19.4"></path>',
  explozie: `<circle cx="12" cy="12" r="2"></circle><path d="${burst}"></path>`,
  arsura: '<path d="M6 21 v-2.5 a6 6 0 0 1 12 0 V21"></path><path d="M12 12.5 c-2.2 0-3.6-1.5-3.6-3.4 0-2 1.8-3 2.4-5.6 1.2 1.6 1.6 2.4 1.6 3.4 .6-.4 1-1 1.2-1.9 1.3 1.3 2 2.6 2 4.1 0 1.9-1.4 3.4-3.6 3.4z"></path>',
  bazin: '<path d="M3 18.5 Q12 14.5 21 18.5 Q12 22.5 3 18.5Z M8 14 q-1.5-2 0-4.5 M12 13 q-1.5-3 0-7 M16 14 q-1.5-2 0-4.5"></path>',
  incetinire: '<path d="M7 21 v-6 M7 15 V9 a1.3 1.3 0 0 1 2.6 0 V13 M9.6 12 V7 a1.3 1.3 0 0 1 2.6 0 v5 M12.2 12 V8.5 a1.3 1.3 0 0 1 2.6 0 V15 q0 4.5-4 6"></path><path d="M19.5 3 v6 M16.9 4.5 l5.2 3 M16.9 7.5 l5.2-3"></path>',
  scut: '<path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"></path>',
  strapungere: '<path d="M11 3 V8.5 M11 15.5 V21 M2 12 H21 M17 8 L21 12 L17 16"></path>',
  rafala: '<path d="M3 8 H17 M14 5 L17 8 L14 11 M7 16 H21 M18 13 L21 16 L18 19"></path>',
  eschiva: '<g stroke-dasharray="2 2.6"><circle cx="12" cy="7" r="3.2"></circle><path d="M5.5 21 v-3 a6.5 6.5 0 0 1 13 0 v3"></path></g>',
  scutFoc: '<path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"></path><path d="M12 16.5 c-1.8 0-2.8-1.1-2.8-2.6 0-1.5 1.3-2.3 1.8-4.3 .9 1.2 1.3 1.8 1.3 2.6 .5-.3.8-.8.9-1.4 1 1 1.6 2 1.6 3.1 0 1.5-1.1 2.6-2.8 2.6z"></path>',
  scutGer: '<path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"></path><path d="M12 7.5 V17 M8 10 L16 14.5 M8 14.5 L16 10"></path>',
};
export const RUNES = [
  ['proiectil', 'Proiectil', 'formă'], ['val', 'Val', 'formă'], ['puls', 'Puls', 'formă'], ['orbita', 'Orbită', 'formă'],
  ['foc', 'Foc', 'element'], ['ger', 'Ger', 'element'],
  ['explozie', 'Explozie', 'efect'], ['arsura', 'Arsură', 'efect'], ['bazin', 'Bazin', 'efect'], ['incetinire', 'Încetinire', 'efect'],
  ['scut', 'Scut', 'efect'], ['strapungere', 'Străpungere', 'efect'], ['rafala', 'Rafală', 'efect'], ['eschiva', 'Eschivă', 'efect'],
];

// Glyph inside an SVG at x,y (top-left), size px.
export const glyph = (id, x, y, size, color, sw = 1.8) =>
  `<g transform="translate(${x} ${y}) scale(${size / 24})" fill="none" stroke="${color}" stroke-width="${((sw * 24) / size).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round">${GLYPHS[id]}</g>`;

// Status chip as HTML (DS StatusChip: raised bg, 6 px, icon + name + turns).
export function chip(id, name, color, turns, gray = false) {
  const col = gray ? C.text : color;
  return `<span style="display: inline-flex; align-items: center; gap: 6px; height: 28px; padding: 0 9px; background: ${C.raised}; border: 1px solid ${C.border}; border-radius: 6px; font-size: 13px; font-weight: 500; color: ${col}; white-space: nowrap"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="${col}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${GLYPHS[id]}</svg>${name}${turns ? `<span style="font-family: 'JetBrains Mono', monospace; font-size: 12px; color: ${C.muted}">${turns}</span>` : ''}</span>`;
}
