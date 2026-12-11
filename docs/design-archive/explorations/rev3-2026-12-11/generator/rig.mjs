// Cut-out rigs: hierarchical vector pieces with pivots, posed by rotation, translation and scale.
import { C, FIRE, FROST, shapes, limb, halo, pool } from './lib.mjs';

const S = (style, list, lit, light) => shapes(style, list, lit, light);

function crystal(p1, p2, o) {
  const dx = p2[0] - p1[0], dy = p2[1] - p1[1], len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
  const cx = p2[0] + ux * 16, cy = p2[1] + uy * 16;
  const pt = (a, b) => `${(cx + ux * a + nx * b).toFixed(1)},${(cy + uy * a + ny * b).toFixed(1)}`;
  if (o.dim) return `<polygon points="${pt(-17, 0)} ${pt(0, 10)} ${pt(17, 0)} ${pt(0, -10)}" fill="#3A3145" stroke="${C.borderS}"></polygon>`;
  return `${o.noHalo ? '' : halo(cx, cy, o.big ? 52 : 26, 'F', o.big ? 1 : 0.8)}<polygon points="${pt(-17, 0)} ${pt(0, 10)} ${pt(17, 0)} ${pt(0, -10)}" fill="${FIRE.deep}"></polygon><polygon points="${pt(-8, 0)} ${pt(0, 4.5)} ${pt(8, 0)} ${pt(0, -4.5)}" fill="${FIRE.core}"></polygon>`;
}

// ---------- Mag de Cenușă: 4 pieces (as in the proposals canvas) ----------
export const MAG = {
  lit: 'R', light: 'F', root: 'mantie',
  pieces: {
    mantie: { name: 'Trunchi și mantie', pivotName: 'baza', pivot: [100, 290], children: ['brat', 'gluga'],
      draw: (st) => S(st, [
        { tag: 'path', r: 'cloth', d: 'M52 288 L76 142 Q100 120 124 142 L150 288 Q100 298 52 288Z' },
        { tag: 'path', r: 'trim', d: 'M74 288 L88 162' }, { tag: 'path', r: 'trim', d: 'M128 288 L114 162' },
      ], 'R', 'F') },
    gluga: { name: 'Glugă și cap', pivotName: 'gâtul', pivot: [100, 142], children: [],
      draw: (st, o) => S(st, [
        { tag: 'path', r: 'cloth2', d: 'M70 146 Q72 80 100 64 Q130 80 132 146 Q100 130 70 146Z' },
        { tag: 'ellipse', r: 'void', cx: 104, cy: 114, rx: 16, ry: 19 },
      ], 'R', 'F') + (st === 'R' ? '' : `<g fill="${FIRE.main}"><circle cx="98" cy="112" r="2.4"></circle><circle cx="110" cy="112" r="2.4"></circle></g>`) },
    brat: { name: 'Braț', pivotName: 'umărul', pivot: [118, 152], children: ['toiag'],
      draw: (st) => S(st, [{ tag: 'polygon', r: 'cloth2', points: limb([118, 152], [148, 196], 18, 13) }], 'R', 'F') },
    toiag: { name: 'Toiag', pivotName: 'mâna', pivot: [148, 196], behind: true, children: [],
      draw: (st, o) => S(st, [{ tag: 'line', r: 'wood', x1: 150, y1: 290, x2: 152, y2: 98, w: 5 }], 'R', 'F') + (st === 'R' ? '' : crystal([150, 290], [152, 98], o)) },
  },
};

// ---------- Cavaler de Ger: 10 pieces ----------
const sword = (st, o) => S(st, [
  { tag: 'circle', r: 'metal2', cx: 46, cy: 168, rad: 5 },
  { tag: 'line', r: 'wood', x1: 46, y1: 173, x2: 46, y2: 189, w: 5 },
  { tag: 'rect', r: 'metal2', x: 24, y: 189, width: 44, height: 6, rx: 1 },
  { tag: 'polygon', r: 'steel', points: '39,196 53,196 52,272 46,286 40,272' },
  { tag: 'path', r: 'trim', d: 'M46 202 L46 264' },
], 'L', 'I') + (st === 'R' ? '' : o.dim
  ? `<path d="M39 196 L40 272 L46 286" fill="none" stroke="#5A6272" stroke-width="2"></path>`
  : `<path d="M39 196 L40 272 L46 286" fill="none" stroke="${FROST.main}" stroke-width="2.6" stroke-linejoin="round"></path><path d="M39.5 234 L40 270" stroke="${FROST.core}" stroke-width="1.2"></path>`);

export const CAV = {
  lit: 'L', light: 'I', root: 'sold',
  pieces: {
    sold: { name: 'Șold', pivotName: 'bazinul', pivot: [110, 224], children: ['coapsaS', 'coapsaF', 'trunchi'],
      draw: (st) => S(st, [{ tag: 'polygon', r: 'metal2', points: '70,232 78,206 142,206 150,232 110,246' }], 'L', 'I') },
    coapsaS: { name: 'Coapsa din spate', pivotName: 'șoldul', pivot: [127, 224], behind: true, children: ['gambaS'],
      draw: (st) => S(st, [{ tag: 'polygon', r: 'metal', points: '116,260 116,222 138,222 140,260' }], 'L', 'I') },
    gambaS: { name: 'Gamba din spate', pivotName: 'genunchiul', pivot: [128, 258], behind: true, children: [],
      draw: (st) => S(st, [
        { tag: 'polygon', r: 'metal', points: '116,288 116,256 140,256 142,288' },
        { tag: 'polygon', r: 'metal2', points: '114,291 114,274 144,274 146,291' },
      ], 'L', 'I') },
    coapsaF: { name: 'Coapsa din față', pivotName: 'șoldul', pivot: [92, 224], behind: true, children: ['gambaF'],
      draw: (st) => S(st, [{ tag: 'polygon', r: 'metal', points: '80,260 82,222 104,222 104,260' }], 'L', 'I') },
    gambaF: { name: 'Gamba din față', pivotName: 'genunchiul', pivot: [91, 258], behind: true, children: [],
      draw: (st) => S(st, [
        { tag: 'polygon', r: 'metal', points: '78,288 79,256 104,256 104,288' },
        { tag: 'polygon', r: 'metal2', points: '72,291 74,274 106,274 106,291' },
      ], 'L', 'I') },
    trunchi: { name: 'Trunchi', pivotName: 'mijlocul', pivot: [110, 210], children: ['bratS', 'coif', 'bratF'],
      draw: (st) => S(st, [
        { tag: 'polygon', r: 'metal', points: '66,214 60,156 76,116 144,116 160,156 154,214' },
        { tag: 'path', r: 'trim', d: 'M110 122 L110 206' }, { tag: 'path', r: 'trim', d: 'M66 172 Q110 186 158 172' },
      ], 'L', 'I') },
    bratS: { name: 'Brațul din spate', pivotName: 'umărul', pivot: [152, 140], behind: true, children: [],
      draw: (st) => S(st, [
        { tag: 'polygon', r: 'metal2', points: '142,116 172,124 178,154 154,160' },
        { tag: 'polygon', r: 'metal', points: limb([152, 140], [162, 200], 16, 14) },
      ], 'L', 'I') },
    coif: { name: 'Coif', pivotName: 'gâtul', pivot: [110, 118], children: [],
      draw: (st) => S(st, [
        { tag: 'polygon', r: 'metal2', points: '86,118 84,74 96,54 124,54 136,74 134,118' },
        { tag: 'polygon', r: 'metal', points: '100,55 110,36 120,55' },
        { tag: 'polygon', r: 'void', points: '86,84 122,82 122,91 86,93' },
      ], 'L', 'I') + (st === 'R' ? '' : `<g fill="${FROST.main}"><rect x="90" y="85.5" width="8" height="3"></rect><rect x="104" y="85" width="8" height="3"></rect></g>`) },
    bratF: { name: 'Brațul din față', pivotName: 'umărul', pivot: [62, 140], children: ['sabie'],
      draw: (st) => S(st, [
        { tag: 'polygon', r: 'metal2', points: '78,116 46,124 38,158 66,166' },
        { tag: 'polygon', r: 'metal', points: limb([62, 140], [46, 194], 17, 13) },
        { tag: 'circle', r: 'metal2', cx: 46, cy: 194, rad: 8 },
      ], 'L', 'I') },
    sabie: { name: 'Sabia', pivotName: 'mâna', pivot: [46, 194], behind: true, children: [], draw: sword },
  },
};

// ---------- poses: per piece { r: degrees, x, y, sy } ----------
export const POSES = {
  mag: {
    idle: {},
    cast: { brat: { r: -93 }, toiag: { r: 110 }, gluga: { r: -4 }, _o: { big: true } },
    hit: { mantie: { r: -8, x: -8 }, brat: { r: 28 }, toiag: { r: -14 }, gluga: { r: -8 } },
    salut: { brat: { r: -137 }, toiag: { r: 135 }, gluga: { r: -10 }, _o: { big: true } },
    plecaciune: { mantie: { r: 12 }, gluga: { r: 18 }, brat: { r: 8 }, toiag: { r: -20 } },
    ingenunchiere: { mantie: { sy: 0.74 }, gluga: { r: 22 }, brat: { r: 18 }, toiag: { r: -16, y: -34 } },
    piept: { brat: { r: 60 }, toiag: { r: -56 }, gluga: { r: 12 } },
    stingere: { gluga: { r: 16 }, _o: { dim: true } },
  },
  cav: {
    idle: {},
    cast: { bratF: { r: 105 }, sabie: { r: 30 }, coif: { r: -4 }, _o: {} },
    hit: { sold: { r: 8, x: 8 }, bratF: { r: -25 }, sabie: { r: 20 }, coif: { r: 6 } },
    salut: { bratF: { r: 158 }, sabie: { r: 22 }, coif: { r: 5 } },
    plecaciune: { trunchi: { r: -14 }, coif: { r: -10 }, bratF: { r: -8 }, sabie: { r: 22 } },
    ingenunchiere: { sold: { y: 28 }, coapsaF: { r: 90 }, gambaF: { r: -90 }, coapsaS: { r: 10 }, gambaS: { r: -100 }, trunchi: { r: -6 }, coif: { r: -14 }, bratF: { r: 4 }, sabie: { r: -4 } },
    piept: { trunchi: { r: -6 }, coif: { r: -12 }, bratF: { r: -67 }, sabie: { r: -113 } },
    stingere: { trunchi: { r: -6 }, coif: { r: -14 }, bratF: { r: -10 }, sabie: { r: 40 }, _o: { dim: true } },
  },
};

function node(rig, id, style, pose, o) {
  const p = rig.pieces[id];
  const t = pose[id] ?? {};
  const [px, py] = p.pivot;
  const tr = `translate(${t.x ?? 0} ${t.y ?? 0}) rotate(${t.r ?? 0} ${px} ${py})`;
  const sy = t.sy ?? 1;
  const kids = (behind) => p.children.filter((c) => !!rig.pieces[c].behind === behind).map((c) => {
    const k = node(rig, c, style, pose, o);
    if (sy === 1) return k;
    const cy = rig.pieces[c].pivot[1];
    return `<g transform="translate(0 ${((cy - py) * (sy - 1)).toFixed(1)})">${k}</g>`;
  }).join('');
  const own = p.draw(style, o);
  const ownS = sy === 1 ? own : `<g transform="translate(0 ${py}) scale(1 ${sy}) translate(0 ${-py})">${own}</g>`;
  return `<g transform="${tr}">${kids(true)}${ownS}${kids(false)}</g>`;
}

// Render a posed rig. o: { rim: true, pool: true, flash: palette, dim }
export function rig(who, style, poseName = 'idle', o = {}) {
  const R = who === 'mag' ? MAG : CAV;
  const pose = POSES[who][poseName] ?? {};
  const opts = { ...(pose._o ?? {}), ...o };
  const body = node(R, R.root, style, pose, opts);
  const rim = o.rim ? node(R, R.root, 'R', pose, opts).replace(/xRim[FI][LR]/g, `xRim${o.rimLight ?? R.light + R.lit}`) : '';
  const ground = o.pool ? pool(who === 'mag' ? 108 : 100, 290, opts.big ? 120 : 80, R.light, style, !!opts.big) : '';
  return `${ground}${body}${rim}`;
}

// Exploded view: each piece alone at an offset, with its pivot marked. offsets: { id: [dx, dy] }
export function exploded(who, style, offsets) {
  const R = who === 'mag' ? MAG : CAV;
  return Object.entries(R.pieces).map(([id, p]) => {
    const [dx, dy] = offsets[id] ?? [0, 0];
    return `<g transform="translate(${dx} ${dy})">${p.draw(style, {})}${pivotMark(...p.pivot)}</g>`;
  }).join('');
}
export const pivotMark = (x, y) => `<circle cx="${x}" cy="${y}" r="6" fill="${C.bg}" stroke="${C.gold}" stroke-width="1.5"></circle><circle cx="${x}" cy="${y}" r="1.8" fill="${C.gold}"></circle>`;
