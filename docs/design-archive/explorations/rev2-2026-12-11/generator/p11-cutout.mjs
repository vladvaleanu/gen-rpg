import { C, FIRE, FROST, header, note, label, board, pool, halo } from './lib.mjs';
import { rig, CAV, MAG, POSES, pivotMark } from './rig.mjs';

const T = (x, y, t, o = {}) => label(x, y, t, { anchor: 'start', ...o });

// ---------- exploded view of the Cavalier ----------
const OFF = { coif: [0, -54], trunchi: [0, -18], bratS: [78, -22], bratF: [-70, -10], sabie: [-128, 40], sold: [0, 30], coapsaS: [40, 58], gambaS: [52, 100], coapsaF: [-36, 58], gambaF: [-48, 100] };
const NUM = { sold: 1, coapsaS: 2, gambaS: 3, coapsaF: 4, gambaF: 5, trunchi: 6, bratS: 7, coif: 8, bratF: 9, sabie: 10 };
const LBL = { coif: [150, 70, 'start'], trunchi: [176, 170, 'start'], bratS: [190, 214, 'start'], bratF: [-30, 132, 'end'], sabie: [-100, 318, 'end'], sold: [168, 238, 'start'], coapsaS: [158, 300, 'start'], gambaS: [168, 372, 'start'], coapsaF: [40, 286, 'end'], gambaF: [10, 372, 'end'] };

function exploded(x, y, s) {
  const pieces = Object.entries(CAV.pieces).map(([id, p]) => {
    const [dx, dy] = OFF[id];
    return `<g transform="translate(${dx} ${dy})">${p.draw('A', {})}${pivotMark(...p.pivot)}</g>`;
  }).join('');
  const labels = Object.entries(CAV.pieces).map(([id, p]) => {
    const [dx, dy] = OFF[id];
    const n = NUM[id], bx = p.pivot[0] + dx + 13, by = p.pivot[1] + dy - 13;
    return `<circle cx="${bx}" cy="${by}" r="${9 / s}" fill="${C.gold}"></circle><text x="${bx}" y="${by + 4 / s}" text-anchor="middle" fill="${C.bg}" font-family="Inter, sans-serif" font-size="${11 / s}" font-weight="700">${n}</text>`;
  }).join('');
  return `<g transform="translate(${x} ${y}) scale(${s})">${pieces}${labels}</g>`;
}

const TREE = [
  [0, 'Șold', 'bazinul (rădăcina)'],
  [1, 'Coapsa din spate', 'șoldul'], [2, 'Gamba din spate', 'genunchiul'],
  [1, 'Coapsa din față', 'șoldul'], [2, 'Gamba din față', 'genunchiul'],
  [1, 'Trunchi', 'mijlocul'],
  [2, 'Brațul din spate', 'umărul'], [2, 'Coif', 'gâtul'],
  [2, 'Brațul din față', 'umărul'], [3, 'Sabia', 'mâna'],
];

function piese() {
  const poses = [['idle', 'Repaus'], ['cast', 'Aruncare'], ['hit', 'Lovit'], ['ingenunchiere', 'Îngenunchere'], ['salut', 'Salut']];
  const posesSvg = poses.map(([p, n], i) => {
    const x = 700 + i * 140;
    return `<g transform="translate(${x - 4} 610) scale(.58)">${rig('cav', 'A', p, { pool: true, rim: p === 'cast' || p === 'hit', rimLight: p === 'hit' ? 'FL' : undefined })}</g>${label(x + 60, 806, n, { size: 13, color: C.text })}`;
  }).join('');
  const tree = `<div style="position: absolute; left: 700px; top: 160px; width: 330px; display: flex; flex-direction: column; gap: 4px">
<h2 style="margin: 0 0 6px; font-size: 13px; font-weight: 600; color: ${C.gold}">Piesele și ierarhia: fiecare urmează părintele</h2>
${TREE.map(([d, n, p], i) => `<div style="display: flex; gap: 8px; align-items: baseline; padding-left: ${d * 20}px; font-size: 13px; line-height: 1.5"><span style="display: inline-flex; justify-content: center; min-width: 18px; padding: 0 3px; border-radius: 9px; background: ${C.gold}; color: ${C.bg}; font-size: 11px; font-weight: 700">${i + 1}</span><span style="color: ${C.text}; font-weight: 600">${n}</span><span style="color: ${C.muted}">pivot: ${p}</span></div>`).join('')}
</div>`;
  const body = `<svg width="1440" height="900" viewBox="0 0 1440 900" aria-hidden="true" style="position: absolute; inset: 0">${exploded(250, 210, 1.45)}${posesSvg}${T(700, 600, 'Aceleași piese, cinci poze', { size: 13, color: C.gold, weight: 600 })}</svg>
${tree}
${note({ x: 1060, y: 150, w: 340, title: 'Cum se folosește', items: [
    ['10 piese', 'Șoldul e rădăcina. Picioarele au genunchi, ca Cavalerul să poată îngenunchea; trunchiul se apleacă separat de picioare.'],
    ['PixiJS', 'Fiecare piesă e un Container cu pivot. O poză e o listă de unghiuri; trecerea dintre poze e o interpolare de 150–300 ms. 10 containere pe personaj.'],
    ['Lumina', 'Conturul aprins (lumina din C) e același schelet, desenat a doua oară doar cu contur, numai cât e magie.'],
    ['Echipament', 'Un coif sau o sabie de după prototip înlocuiește o piesă; pivotul și pozele rămân.'],
  ] })}
${header({ kicker: 'Scheletul cut-out · direcția A', title: 'Cavalerul, din piese', sub: 'Zece piese vectoriale, fiecare cu pivotul ei. Animația rotește și mută piese; nu desenează cadre noi.', w: 980 })}`;
  return board({ title: 'Cut-out · Cavalerul, din piese', body });
}

// ---------- live loop: pieces really rotate ----------
function animRig(who, frames, period, pfx, o = {}) {
  const R = who === 'mag' ? MAG : CAV;
  const val = (pose, id) => ({ r: 0, x: 0, y: 0, ...((POSES[who][pose] ?? {})[id] ?? {}) });
  const css = Object.entries(R.pieces).map(([id, p]) => {
    const kf = frames.map(([pct, pose]) => { const v = val(pose, id); return `${pct}%{transform:translate(${v.x}px,${v.y}px) rotate(${v.r}deg)}`; }).join('');
    return `.${pfx}-${id}{transform-origin:${p.pivot[0]}px ${p.pivot[1]}px;animation:${pfx}-${id} ${period}s ease-in-out infinite}@keyframes ${pfx}-${id}{${kf}}`;
  }).join('\n');
  const node = (id) => {
    const p = R.pieces[id];
    const kids = (b) => p.children.filter((c) => !!R.pieces[c].behind === b).map(node).join('');
    return `<g class="${pfx}-${id}">${kids(true)}${p.draw('A', o)}${o.pivots ? pivotMark(...p.pivot) : ''}${kids(false)}</g>`;
  };
  return { svg: node(R.root), css };
}

function miscare() {
  const frames = [[0, 'idle'], [12, 'idle'], [22, 'cast'], [42, 'cast'], [52, 'idle'], [62, 'idle'], [68, 'hit'], [78, 'idle'], [100, 'idle']];
  const cav = animRig('cav', frames, 4.8, 'kc', { pivots: true });
  const mag = animRig('mag', frames, 4.8, 'km', { pivots: true });
  const G = 600;
  const stage = `<defs><clipPath id="cs"><rect x="48" y="160" width="940" height="500" rx="12"></rect></clipPath></defs><rect x="48" y="160" width="940" height="500" rx="12" fill="${C.sky}" stroke="${C.border}"></rect>
<g clip-path="url(#cs)"><line x1="48" y1="${G}" x2="988" y2="${G}" stroke="#2A2433" stroke-width="1.5"></line>
<g transform="translate(150 ${G - 290 * 1.3}) scale(1.3)">${pool(108, 290, 90, 'F', 'A')}${mag.svg}</g>
<g transform="translate(560 ${G - 290 * 1.3}) scale(1.3)">${pool(100, 290, 90, 'I', 'A')}${cav.svg}</g></g>`;
  const statics = [['idle', 'Repaus'], ['cast', 'Aruncare'], ['hit', 'Lovit']];
  const reduced = `<rect x="1060" y="160" width="340" height="220" rx="12" fill="${C.sky}" stroke="${C.border}"></rect>${statics.map(([p], i) => `<g class="rs${i}"><g transform="translate(1100 186) scale(.55)">${rig('mag', 'A', p, { pool: true })}</g><g transform="translate(1250 186) scale(.55)">${rig('cav', 'A', p, { pool: true })}</g></g>`).join('')}`;
  // 6-piece alternative: rigid legs cannot kneel
  const six = `<rect x="48" y="700" width="460" height="170" rx="12" fill="${C.panel}" stroke="${C.border}"></rect>
<g transform="translate(70 712) scale(.48)">${rig('cav', 'A', 'ingenunchiere', { pool: true })}</g>${T(180, 742, '10 piese: îngenunchează', { size: 13, color: C.text, weight: 600 })}${T(180, 762, 'coapse și gambe separate', { size: 12 })}
<g transform="translate(300 712) scale(.48)">${rig('cav', 'A', 'idle', { pool: true })}</g>${T(400, 742, '6 piese', { size: 13, color: C.text, weight: 600 })}${T(400, 762, 'picioare rigide,', { size: 12 })}${T(400, 778, 'fără îngenunchere', { size: 12 })}`;
  const css = `${cav.css}\n${mag.css}
.rs0{animation:rs0 4.8s infinite}.rs1{animation:rs1 4.8s infinite}.rs2{animation:rs2 4.8s infinite}
@keyframes rs0{0%,14%{opacity:1}20%,48%{opacity:0}54%,62%{opacity:1}66%,78%{opacity:0}84%,100%{opacity:1}}
@keyframes rs1{0%,14%{opacity:0}20%,42%{opacity:1}48%,100%{opacity:0}}
@keyframes rs2{0%,62%{opacity:0}66%,76%{opacity:1}82%,100%{opacity:0}}
@media (prefers-reduced-motion: reduce){[class^="kc-"],[class^="km-"]{animation:none !important}}`;
  const body = `<svg width="1440" height="900" viewBox="0 0 1440 900" aria-hidden="true" style="position: absolute; inset: 0">${stage}${T(1060, 150, 'Mișcare redusă: pozele se estompează una în alta', { size: 12, color: C.gold, weight: 600 })}${reduced}${six}</svg>
${note({ x: 1060, y: 404, w: 340, title: 'Ce se vede', items: [
    ['Bucla, 4,8 s', 'Repaus, aruncare (piesele se rotesc în 480 ms), repaus, lovit (tresărire 300 ms), repaus. Punctele aurii sunt pivoturile.'],
    ['Magul', 'Aceleași reguli, cu cele 4 piese din canvasul de propuneri: mantie, glugă, braț, toiag.'],
    ['De ales', '10 piese pentru Cavaler (cu genunchi) sau 6 (picioare rigide, mai simplu, fără îngenunchere).'],
  ] })}
<p style="position: absolute; left: 540px; top: 712px; width: 448px; margin: 0; font-size: 14px; line-height: 1.5; color: ${C.text}">Interpolarea dintre poze e liniară pe unghiuri, cu aceleași curbe ca în design system. Echipamentul cosmetic schimbă desenul unei piese, nu scheletul.</p>
${header({ kicker: 'Scheletul cut-out · buclă vie', title: 'Piesele în mișcare', sub: 'Cavalerul și Magul, din piese reale: fiecare piesă se rotește în jurul pivotului ei.', w: 980 })}`;
  return board({ title: 'Cut-out · piesele în mișcare', css, body });
}

export const PAGE = {
  id: 'cutout', name: 'Cavalerul, din piese', boards: [
    ['Cutout-cavaler.dc.html', 'Cut-out · Cavalerul, din piese', piese],
    ['Cutout-miscare.dc.html', 'Cut-out · piesele în mișcare', miscare],
  ],
};
