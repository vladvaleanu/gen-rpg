import { C, FIRE, FROST, shapes, limb, pool, halo } from './lib.mjs';

export const hitFlash = (style, d, p) => style === 'C'
  ? `<path d="${d}" fill="${p.main}" opacity=".12"></path><path d="${d}" fill="none" stroke="${p.main}" stroke-width="2.4" stroke-linejoin="round"></path>`
  : `<path d="${d}" fill="${p.main}" opacity=".2"></path>`;
const glowAttr = (anim) => (anim ? '' : ' filter="url(#xGlow)"');

// Fire crystal on a staff top. p1 bottom, p2 top.
function crystal(p1, p2, big, anim) {
  const dx = p2[0] - p1[0], dy = p2[1] - p1[1], len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
  const cx = p2[0] + ux * 16, cy = p2[1] + uy * 16;
  const pt = (a, b) => `${(cx + ux * a + nx * b).toFixed(1)},${(cy + uy * a + ny * b).toFixed(1)}`;
  return `${halo(cx, cy, big ? 52 : 26, 'F', big ? 1 : 0.8)}
<polygon points="${pt(-17, 0)} ${pt(0, 10)} ${pt(17, 0)} ${pt(0, -10)}" fill="${FIRE.deep}"${glowAttr(anim)}></polygon>
<polygon points="${pt(-8, 0)} ${pt(0, 4.5)} ${pt(8, 0)} ${pt(0, -4.5)}" fill="${FIRE.core}"></polygon>`;
}

export const MAG_SIL = 'M52 288 L76 142 Q100 120 124 142 L150 288 Q100 298 52 288Z M70 146 Q72 80 100 64 Q130 80 132 146 Q100 130 70 146Z';
export const CAV_SIL = 'M78 288 L82 222 L70 232 L66 214 L60 156 L46 124 L38 158 L66 166 L76 116 L86 118 L84 74 L96 54 L124 54 L136 74 L134 118 L144 116 L172 124 L178 154 L160 156 L154 214 L150 232 L142 288 Z';

// Mag de Cenușă, local box 0..200 x 0..300, feet at y=290, facing right.
export function mag(style, pose = 'idle', o = {}) {
  const S = (l) => shapes(style, l, 'R', 'F');
  const P = {
    idle: { staff: [[150, 290], [152, 98]], arm: [[118, 152], [148, 196]] },
    cast: { staff: [[136, 252], [184, 66]], arm: [[118, 150], [168, 112]] },
    hit: { staff: [[160, 286], [138, 94]], arm: [[118, 152], [138, 194]] },
    portrait: { staff: [[136, 290], [134, 106]], arm: [[118, 152], [132, 190]] },
  }[pose];
  const [s1, s2] = P.staff;
  const body = S([
    { tag: 'path', r: 'cloth', d: 'M52 288 L76 142 Q100 120 124 142 L150 288 Q100 298 52 288Z' },
    { tag: 'path', r: 'trim', d: 'M74 288 L88 162' },
    { tag: 'path', r: 'trim', d: 'M128 288 L114 162' },
    { tag: 'line', r: 'wood', x1: s1[0], y1: s1[1], x2: s2[0], y2: s2[1], w: 5 },
    { tag: 'polygon', r: 'cloth2', points: limb(P.arm[0], P.arm[1], 18, 13) },
    { tag: 'path', r: 'cloth2', d: 'M70 146 Q72 80 100 64 Q130 80 132 146 Q100 130 70 146Z' },
    { tag: 'ellipse', r: 'void', cx: 104, cy: 114, rx: 16, ry: 19 },
  ]);
  const eyes = `<g fill="${FIRE.main}"${glowAttr(o.anim)}><circle cx="98" cy="112" r="2.4"></circle><circle cx="110" cy="112" r="2.4"></circle></g>`;
  const cr = crystal(s1, s2, pose === 'cast', o.anim);
  const ground = o.noPool ? '' : pool(108, 290, pose === 'cast' ? 120 : 80, 'F', style, pose === 'cast');
  if (pose !== 'hit') return `${ground}${body}${eyes}${cr}`;
  const ghost = `<path d="${MAG_SIL}" fill="none" stroke="${C.muted}" stroke-opacity=".55" stroke-width="1.2" stroke-dasharray="3 4"></path>`;
  const flash = hitFlash(style, MAG_SIL, FROST);
  return `${ground}${ghost}<g transform="translate(-8 0) rotate(-8 100 290)">${body}${flash}${eyes}${cr}</g>`;
}

function sword(style, anim) {
  const S = (l) => shapes(style, l, 'L', 'I');
  return `${S([
    { tag: 'circle', r: 'metal2', cx: 0, cy: -26, rad: 5 },
  ])}${S([
    { tag: 'line', r: 'wood', x1: 0, y1: -21, x2: 0, y2: -5, w: 5 },
    { tag: 'rect', r: 'metal2', x: -22, y: -5, width: 44, height: 6, rx: 1 },
    { tag: 'polygon', r: 'steel', points: '-7,2 7,2 6,78 0,92 -6,78' },
    { tag: 'path', r: 'trim', d: 'M0 8 L0 70' },
  ])}<path d="M-7 2 L-6 78 L0 92" fill="none" stroke="${FROST.main}" stroke-width="2.6" stroke-linejoin="round"${glowAttr(anim)}></path><path d="M-6.5 40 L-6 76" stroke="${FROST.core}" stroke-width="1.2"></path>`;
}

// Cavaler de Ger, local box 0..220 x 0..300, feet at y=290, facing left.
export function cav(style, pose = 'idle', o = {}) {
  const S = (l) => shapes(style, l, 'L', 'I');
  const P = {
    idle: { hand: [46, 194], rot: 0, sh: [62, 140] },
    cast: { hand: [30, 120], rot: 135, sh: [64, 136] },
    hit: { hand: [60, 196], rot: -28, sh: [64, 142] },
    portrait: { hand: [56, 178], rot: 180, sh: [64, 142] },
  }[pose];
  const back = S([
    { tag: 'polygon', r: 'metal2', points: '142,116 172,124 178,154 154,160' },
    { tag: 'polygon', r: 'metal', points: limb([152, 140], [162, 200], 16, 14) },
    { tag: 'polygon', r: 'metal', points: '78,288 82,222 104,222 104,288' },
    { tag: 'polygon', r: 'metal', points: '116,288 116,222 138,222 142,288' },
    { tag: 'polygon', r: 'metal2', points: '72,291 74,274 106,274 106,291' },
    { tag: 'polygon', r: 'metal2', points: '114,291 114,274 144,274 146,291' },
    { tag: 'polygon', r: 'metal2', points: '70,232 78,206 142,206 150,232 110,246' },
    { tag: 'polygon', r: 'metal', points: '66,214 60,156 76,116 144,116 160,156 154,214' },
    { tag: 'path', r: 'trim', d: 'M110 122 L110 206' },
    { tag: 'path', r: 'trim', d: 'M66 172 Q110 186 158 172' },
    { tag: 'polygon', r: 'metal2', points: '86,118 84,74 96,54 124,54 136,74 134,118' },
    { tag: 'polygon', r: 'metal', points: '100,55 110,36 120,55' },
    { tag: 'polygon', r: 'void', points: '86,84 122,82 122,91 86,93' },
    { tag: 'polygon', r: 'metal2', points: '78,116 46,124 38,158 66,166' },
  ]);
  const eyes = `<g fill="${FROST.main}"${glowAttr(o.anim)}><rect x="90" y="85.5" width="8" height="3"></rect><rect x="104" y="85" width="8" height="3"></rect></g>`;
  const sw = `<g transform="translate(${P.hand[0]} ${P.hand[1]}) rotate(${P.rot})">${sword(style, o.anim)}</g>`;
  const arm = S([
    { tag: 'polygon', r: 'metal', points: limb(P.sh, P.hand, 17, 13) },
    { tag: 'circle', r: 'metal2', cx: P.hand[0], cy: P.hand[1], rad: 8 },
  ]);
  const glowSw = pose === 'cast' ? halo(P.hand[0] - 34, P.hand[1] - 34, 46, 'I', 0.9) : '';
  const ground = o.noPool ? '' : pool(100, 290, pose === 'cast' ? 120 : 76, 'I', style, pose === 'cast');
  const fig = `${back}${eyes}${glowSw}${sw}${arm}`;
  if (pose !== 'hit') return `${ground}${fig}`;
  const ghost = `<path d="${CAV_SIL}" fill="none" stroke="${C.muted}" stroke-opacity=".55" stroke-width="1.2" stroke-dasharray="3 4"></path>`;
  const flash = hitFlash(style, CAV_SIL, FIRE);
  return `${ground}${ghost}<g transform="translate(8 0) rotate(8 110 290)">${fig}${flash}</g>`;
}

// Round portrait, centered at 0,0.
export function portrait(style, who, r = 84, id = '') {
  const cid = `pc${who}${style}${id}`;
  const bg = style === 'A' ? '#1A1626' : style === 'B' ? C.sky : '#040307';
  const hatch = style === 'B' ? `<circle r="${r}" fill="url(#xHatch)" opacity=".5"></circle>` : '';
  const fig = who === 'mag'
    ? `<g transform="translate(-18 18) scale(2.1) translate(-104 -114)">${mag(style, 'portrait', { noPool: true })}</g>`
    : `<g transform="translate(28 18) scale(1.85) translate(-106 -88)">${cav(style, 'portrait', { noPool: true })}</g>`;
  return `<defs><clipPath id="${cid}"><circle r="${r}"></circle></clipPath></defs>
<g clip-path="url(#${cid})"><circle r="${r}" fill="${bg}"></circle>${hatch}${fig}</g>
<circle r="${r}" fill="none" stroke="${C.borderS}" stroke-width="2"></circle>`;
}

// ---------- creatures (local box ~0..260 x 0..300, ground y=290) ----------
export function golem(style, o = {}) {
  const S = (l) => shapes(style, l, 'R', 'F');
  const cracks = `<g fill="none" stroke="${FIRE.deep}" stroke-width="2.5" stroke-linejoin="round"${glowAttr(o.anim)}><polyline points="104,124 122,154 112,184 134,224"></polyline><polyline points="186,116 172,152 188,194"></polyline></g>`;
  const eyes = `<g fill="${FIRE.deep}"${glowAttr(o.anim)}><rect x="124" y="88" width="11" height="4"></rect><rect x="150" y="88" width="11" height="4"></rect></g>`;
  return `${o.noPool ? '' : pool(142, 290, 110, 'F', style)}${S([
    { tag: 'polygon', r: 'stone', points: '82,290 90,214 118,214 120,290' },
    { tag: 'polygon', r: 'stone', points: '164,290 166,214 194,214 202,290' },
    { tag: 'polygon', r: 'stone', points: '62,224 52,144 92,84 192,84 232,144 222,224 142,244' },
    { tag: 'polygon', r: 'stone2', points: '110,86 114,44 142,30 170,44 174,86' },
    { tag: 'polygon', r: 'stone2', points: '116,48 92,14 102,10 124,40' },
    { tag: 'polygon', r: 'stone2', points: '168,48 192,14 182,10 160,40' },
    { tag: 'polygon', r: 'stone', points: '54,150 12,184 2,264 42,274 62,214' },
    { tag: 'polygon', r: 'stone', points: '230,150 272,184 282,264 242,274 222,214' },
  ])}${cracks}${eyes}`;
}

// Strigoi de cenușă: hooded ash wraith that frays into embers (fire).
export function strigoi(style, o = {}) {
  const S = (l) => shapes(style, l, 'R', 'F');
  const embers = [[96, 262, 3], [118, 276, 2], [142, 268, 2.5], [160, 282, 2], [128, 252, 2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${FIRE.main}" opacity=".85"></circle>`).join('');
  return `${o.noPool ? '' : pool(130, 290, 70, 'F', style)}${S([
    { tag: 'path', r: 'ash', d: 'M80 250 Q70 170 96 112 Q130 70 164 112 Q190 170 180 250 L168 236 L158 258 L146 240 L132 262 L120 240 L106 258 L96 238 Z' },
    { tag: 'polygon', r: 'ash', points: limb([164, 140], [214, 176], 16, 8) },
    { tag: 'polygon', r: 'ash', points: limb([96, 140], [52, 170], 16, 8) },
    { tag: 'path', r: 'cloth2', d: 'M98 120 Q102 58 130 46 Q160 58 164 120 Q130 104 98 120Z' },
    { tag: 'ellipse', r: 'void', cx: 132, cy: 94, rx: 15, ry: 19 },
  ])}<g fill="${FIRE.core}"${glowAttr(o.anim)}><circle cx="126" cy="92" r="2.4"></circle><circle cx="138" cy="92" r="2.4"></circle></g>
<path d="M210 172 L222 178 M214 182 L224 188 M48 166 L38 170 M52 176 L42 182" stroke="${FIRE.deep}" stroke-width="2" stroke-linecap="round"></path>${embers}`;
}

// Salamandră de jar: low lizard with a glowing spine (fire).
export function salamandra(style, o = {}) {
  const S = (l) => shapes(style, l, 'R', 'F');
  const spine = [60, 84, 108, 132, 156, 180].map((x, i) => `<polygon points="${x - 7},${222 - (i % 2) * 4} ${x},${204 - (i % 2) * 6} ${x + 7},${222 - (i % 2) * 4}" fill="${i % 2 ? FIRE.main : FIRE.deep}"></polygon>`).join('');
  return `${o.noPool ? '' : pool(130, 290, 120, 'F', style)}${S([
    { tag: 'path', r: 'stone', d: 'M14 268 Q40 250 56 232 L76 222 L180 222 Q214 222 236 240 L250 254 L232 262 L206 250 L180 262 L76 262 Q50 270 14 268Z' },
    { tag: 'polygon', r: 'stone2', points: '70,258 60,290 76,290 88,262' },
    { tag: 'polygon', r: 'stone2', points: '160,258 156,290 172,290 178,262' },
    { tag: 'polygon', r: 'stone2', points: '206,252 222,288 238,288 226,250' },
  ])}<g${glowAttr(o.anim)}>${spine}</g><circle cx="234" cy="246" r="2.4" fill="${FIRE.core}"></circle><path d="M252 252 L264 250" stroke="${FIRE.main}" stroke-width="2" stroke-linecap="round"></path>`;
}

// Lup de brumă: angular wolf with frost breath (frost).
export function lup(style, o = {}) {
  const S = (l) => shapes(style, l, 'L', 'I');
  return `${o.noPool ? '' : pool(130, 290, 110, 'I', style)}${S([
    { tag: 'polygon', r: 'fur', points: '196,170 232,150 246,186 226,212' },
    { tag: 'polygon', r: 'fur', points: '64,152 88,140 190,150 214,176 200,214 88,214 58,196' },
    { tag: 'polygon', r: 'fur', points: '88,206 78,290 96,290 108,212' },
    { tag: 'polygon', r: 'fur', points: '176,206 182,290 198,290 198,206' },
    { tag: 'polygon', r: 'fur', points: '118,210 122,290 136,290 140,210' },
    { tag: 'polygon', r: 'metal2', points: '70,150 36,128 12,140 24,154 60,172' },
    { tag: 'polygon', r: 'metal2', points: '58,134 64,104 78,136' },
    { tag: 'polygon', r: 'metal2', points: '74,138 86,110 90,142' },
  ])}<circle cx="44" cy="136" r="2.4" fill="${FROST.main}"${glowAttr(o.anim)}></circle>
<g stroke="${FROST.main}" stroke-width="1.8" stroke-linecap="round" fill="none" opacity=".9"><path d="M10 148 Q-6 150 -18 160"></path><path d="M12 154 Q0 162 -8 174"></path></g>
<g fill="${FROST.core}"><polygon points="98,150 104,138 110,150"></polygon><polygon points="126,150 132,134 138,150"></polygon><polygon points="154,152 160,140 166,152"></polygon></g>`;
}

// Corb de ger: flying raven with frozen wing tips (frost).
export function corb(style, o = {}) {
  const S = (l) => shapes(style, l, 'L', 'I');
  return `${o.noPool ? '' : pool(130, 290, 60, 'I', style)}${S([
    { tag: 'polygon', r: 'fur', points: '130,140 54,92 10,104 70,128 40,138 100,150' },
    { tag: 'polygon', r: 'fur', points: '140,140 214,82 256,92 198,124 230,132 168,152' },
    { tag: 'path', r: 'cloth2', d: 'M96 150 Q120 128 160 138 Q186 150 178 166 L206 186 L170 178 Q140 184 112 170 Q96 162 96 150Z' },
    { tag: 'polygon', r: 'metal2', points: '100,146 84,150 98,156' },
  ])}<circle cx="110" cy="146" r="2.2" fill="${FROST.main}"${glowAttr(o.anim)}></circle>
<g fill="${FROST.main}"><polygon points="10,104 24,100 22,110"></polygon><polygon points="40,138 52,132 54,142"></polygon><polygon points="256,92 244,88 246,98"></polygon><polygon points="230,132 218,128 220,138"></polygon></g>
<g stroke="${FROST.core}" stroke-width="1.4" opacity=".9"><path d="M150 186 L150 204"></path><path d="M162 184 L166 198"></path></g>`;
}
