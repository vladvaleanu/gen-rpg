import { C, DIRS, FIRE, FROST, header, note, label, board, pool, halo } from './lib.mjs';
import { mag, cav, MAG_SIL, CAV_SIL } from './figures.mjs';
import { FORMS, IMPACTS, glyph, flame } from './vfx.mjs';

const SKY = (x, y, w, h, id) => `<defs><clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12"></rect></clipPath></defs><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${C.sky}" stroke="${C.border}"></rect>`;
const T = (x, y, t, o = {}) => label(x, y, t, { anchor: 'start', ...o });
const wrap = (t, n) => t.split(' ').reduce((a, w) => { const l = a[a.length - 1]; if (l && (l + ' ' + w).length <= n) a[a.length - 1] = l + ' ' + w; else a.push(w); return a; }, []);
const para = (x, y, t, n, o = {}) => wrap(t, n).map((l, i) => T(x, y + i * (o.lh ?? 17), l, { size: o.size ?? 12, color: o.color ?? C.muted })).join('');
const num = (x, y, t, col, size = 44, cls = '') => `<text${cls ? ` class="${cls}"` : ''} x="${x}" y="${y}" text-anchor="middle" fill="${col}" font-family="Cinzel, serif" font-size="${size}" font-weight="700" stroke="${C.bg}" stroke-width="${size / 11}" paint-order="stroke">${t}</text>`;

// ---------- timeline lanes (static), 0..ms mapped to x0..x0+w ----------
function lanes(x0, y0, w, ms, rows) {
  const k = w / ms;
  const ticks = Array.from({ length: Math.floor(ms / 300) + 1 }, (_, i) => i * 300).map((t) => `<line x1="${x0 + t * k}" y1="${y0 - 6}" x2="${x0 + t * k}" y2="${y0 + rows.length * 30}" stroke="${C.border}" stroke-dasharray="2 4"></line><text x="${x0 + t * k}" y="${y0 - 10}" text-anchor="middle" fill="${C.muted}" font-family="JetBrains Mono, monospace" font-size="12">${t}</text>`).join('');
  const bars = rows.map(([name, segs], r) => `${T(x0 - 112, y0 + r * 30 + 17, name, { size: 13 })}${segs.map(([a, b, t, col]) => `<rect x="${x0 + a * k}" y="${y0 + r * 30 + 3}" width="${Math.max(3, (b - a) * k)}" height="22" rx="4" fill="${col ?? C.raised}" stroke="${C.borderS}"></rect>`).join('')}${segs.map(([a, b, t, col]) => `${t ? `<text x="${x0 + a * k + 7}" y="${y0 + r * 30 + 18.5}" fill="${col && col !== C.raised && col !== FROST.deep ? C.bg : C.text}" font-family="Inter, sans-serif" font-size="12" font-weight="500">${t}</text>` : ''}`).join('')}`).join('');
  return ticks + bars;
}
const SPELL_ROWS = [
  ['Vraja', [[0, 240, 'Lansare'], [240, 840, 'Zbor 600 ms'], [840, 900, '', FIRE.main], [900, 1140, 'Impact']]],
  ['Ținta', [[900, 1000, '', FIRE.deep], [900, 1130, 'Recul 7 px']]],
  ['Ecranul', [[900, 1020, 'Tremur']]],
  ['Cifra', [[910, 1810, 'Cifra urcă 16 px, 900 ms']]],
];

// ---------- storyboard: rhythm of one spell ----------
function miniScene(x, y, s, parts) {
  return `<g transform="translate(${x} ${y})">${SKY(0, 0, 200, 170, `ms${x}${y}`)}<g clip-path="url(#ms${x}${y})"><line x1="0" y1="140" x2="200" y2="140" stroke="#2A2433"></line>${parts}</g></g>`;
}
const smallMag = (pose, dx = 0) => `<g transform="translate(${12 + dx} ${140 - 290 * 0.4}) scale(.4)">${mag('A', pose)}</g>`;
const smallCav = (pose, dx = 0) => `<g transform="translate(${112 + dx} ${140 - 290 * 0.4}) scale(.4)">${cav('A', pose)}</g>`;
const ball = (x, y, s = 0.3) => `<g transform="translate(${x - 136 * s} ${y - 55 * s}) scale(${s})">${FORMS.sfera('A', FIRE)}</g>`;

function ritm() {
  const frames = [
    ['0 ms', 'Alegerea s-a închis', smallMag('idle') + smallCav('idle')],
    ['0–240 ms', 'Lansare: cristalul pulsează', smallMag('cast') + smallCav('idle') + halo(87, 37, 26, 'F')],
    ['240–840 ms', 'Zbor, dreaptă rapidă', smallMag('cast') + smallCav('idle') + `<path d="M88 40 L150 70" stroke="${FIRE.main}" stroke-dasharray="2 6" stroke-linecap="round"></path>${pool(124, 140, 40, 'F', 'A', true)}${ball(124, 58)}`],
    ['840–900 ms', 'Contact: oprire 60 ms', smallMag('cast') + smallCav('idle') + ball(152, 72) + `<rect x="3" y="3" width="194" height="164" rx="10" fill="none" stroke="${C.text}" stroke-opacity=".35" stroke-dasharray="6 6"></rect>`],
    ['900–1140 ms', 'Impact, recul 7 px, tremur', `<g transform="translate(2 -1)">${smallMag('idle')}${smallCav('hit')}<g transform="translate(108 32) scale(.5)">${IMPACTS.cioburi('A', FIRE)}</g></g>`],
    ['910–1810 ms', 'Cifra urcă și se stinge', smallMag('idle') + smallCav('idle') + num(156, 40, '−20', FIRE.core, 26)],
  ].map(([t, cap, parts], i) => {
    const x = 48 + i * 164;
    return `<g transform="translate(${x} 170) scale(.78)">${miniScene(0, 0, 1, parts)}</g>${T(x, 318, t, { size: 12, color: C.text, family: 'JetBrains Mono, monospace' })}${T(x, 336, cap, { size: 12 })}`;
  }).join('');
  const motions = [
    ['Dreaptă rapidă', 'Proiectil, Val', Array.from({ length: 7 }, (_, i) => [10 + i * 26, 40])],
    ['Arc', 'Proiectil', Array.from({ length: 7 }, (_, i) => [10 + i * 26, 60 - Math.sin((i / 6) * Math.PI) * 44])],
    ['Spirală', 'Proiectil, Orbită', Array.from({ length: 9 }, (_, i) => [10 + i * 20 + Math.cos(i * 1.4) * 8, 40 + Math.sin(i * 1.4) * 16])],
    ['Lentă cu accelerare', 'Val, Orbită', [0, 1, 2.5, 5, 9, 15, 24, 36].map((v) => [10 + v * 4.6, 40])],
    ['Întârziată', 'Puls: cade în tura următoare', [[20, 10], [20, 10], [20, 10], [70, 12], [110, 20], [140, 40], [158, 62], [166, 80]]],
  ].map(([name, runes, pts], i) => {
    const x = 48 + i * 196, y = 600;
    const dots = pts.map(([px, py], j) => `<circle cx="${x + px}" cy="${y + py}" r="${j === pts.length - 1 ? 6 : 3.5}" fill="${j === pts.length - 1 ? FIRE.core : FIRE.main}" opacity="${0.35 + (j / pts.length) * 0.65}"></circle>`).join('');
    const wait = name === 'Întârziată' ? `<circle cx="${x + 20}" cy="${y + 10}" r="11" fill="none" stroke="${FIRE.main}" stroke-dasharray="3 3"></circle>${T(x + 8, y + 46, 'așteaptă o tură', { size: 12 })}` : '';
    return `<rect x="${x}" y="${y - 20}" width="184" height="118" rx="10" fill="${C.sky}" stroke="#1E1A28"></rect>${dots}${wait}${T(x, y + 122, name, { size: 13, color: C.text })}${T(x, y + 140, runes, { size: 12 })}`;
  }).join('');
  const svg = `<svg width="1440" height="900" viewBox="0 0 1440 900" aria-hidden="true" style="position: absolute; inset: 0">
${frames}
${lanes(160, 392, 820, 1800, SPELL_ROWS)}
${T(48, 560, 'Mișcările', { size: 18, color: C.text, weight: 700, family: 'Cinzel, serif' })}${T(170, 560, 'distanța dintre puncte arată viteza', { size: 13 })}
${motions}
</svg>`;
  const order = `<div style="display: flex; flex-direction: column; gap: 8px; margin-top: auto">${['Apărare: scuturi, eschive', 'Pulsurile din tura trecută', 'Vrăjile noi, simultan', 'Final de tură: arsură, bazin, mană'].map((t, i) => `<div style="display: flex; gap: 10px; align-items: center; padding: 8px 10px; background: ${C.raised}; border: 1px solid ${C.border}; border-radius: 6px; font-size: 13px"><span style="font-family: 'JetBrains Mono', monospace; color: ${C.muted}">${i + 1}</span>${t}</div>`).join('')}</div>`;
  const body = `${svg}
${header({ kicker: 'Animații · storyboard', title: 'Ritmul unei vrăji', sub: 'Minge de foc, cadru cu cadru, cu timpii din DESIGN.md. Aceleași timpuri în toate cele trei direcții.' })}
${note({ x: 1060, y: 150, w: 340, h: 712, title: 'Ce fixează documentul', items: [
    ['Timpii', 'Lansare 150–300 ms, zbor 400–700 ms, impact 300 ms cu oprire de 60 ms, tremur 2–4 px, recul 6–8 px, cifra 900 ms.'],
    ['Lumina', 'Pata de lumină de pe sol merge cu vraja; ținta primește un flash în culoarea elementului.'],
    ['O tură', '2–3 s de prezentare, în ordinea fazelor de rezolvare:'],
  ], extra: order })}`;
  return board({ title: 'Animații · ritmul unei vrăji', body });
}

// ---------- storyboard: incantation ritual ----------
function circle(cx, cy, r, filled = 0, col = FIRE, ids = []) {
  const slots = [0, 1, 2, 3].map((i) => {
    const a = (i / 4) * Math.PI * 2 - Math.PI / 2, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.3;
    const full = i < filled;
    return `<g transform="translate(${x} ${y})"><rect x="-10" y="-10" width="20" height="20" transform="rotate(45)" fill="${full ? C.raised : C.sky}" stroke="${full ? col.main : C.borderS}" stroke-width="1.5"></rect>${full ? glyph(ids[i], -7, -7, 14, col.main) : ''}</g>`;
  }).join('');
  return `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * 0.3}" fill="none" stroke="${col.main}" stroke-opacity=".75" stroke-width="1.5"></ellipse><ellipse cx="${cx}" cy="${cy}" rx="${r - 10}" ry="${(r - 10) * 0.3}" fill="none" stroke="${col.deep}" stroke-opacity=".6" stroke-dasharray="2 6"></ellipse>${slots}`;
}
function ritual() {
  const page = (x, y, lit) => {
    const lines = [['Lance', 'de', 'foc', 'care'], ['erupe', 'în', 'lavă']];
    let n = 0;
    const t = lines.map((ws, li) => { let cx = x + 12; return ws.map((w) => { const s = `<text x="${cx}" y="${y + 24 + li * 19}" fill="${n++ < lit ? FIRE.core : C.muted}" font-family="Inter, sans-serif" font-size="13">${w}</text>`; cx += w.length * 7.6 + 5; return s; }).join(''); }).join('');
    return `<rect x="${x}" y="${y}" width="190" height="56" rx="8" fill="${C.bg}" stroke="${C.borderS}"></rect>${t}`;
  };
  const F = [
    ['Cerneala · 0–0,8 s', 'Cuvintele se aprind de la stânga la dreapta și curg spre cerc.', `${page(10, 14, 4)}<path d="M150 60 C170 90 120 110 104 132" stroke="${FIRE.main}" stroke-width="2" fill="none" stroke-dasharray="1 5" stroke-linecap="round"></path>${circle(100, 140, 52, 0)}`],
    ['Canalizarea · buclă', 'Cercul cu 4 locașuri goale se rotește: un tur în 12 s. Cristalul pulsează. Până la 10 s.', `<g transform="translate(46 ${150 - 290 * 0.42}) scale(.42)">${mag('A', 'idle', { noPool: true })}</g>${circle(92, 150, 62, 0)}${halo(110, 34, 24, 'F')}<path d="M164 140 A 70 21 0 0 1 150 160" stroke="${C.text}" stroke-width="1.4" fill="none"></path><path d="M150 160 l8 -1 M150 160 l3 -7" stroke="${C.text}" stroke-width="1.4"></path>`],
    ['Așezarea runelor · 150 ms', 'Fiecare rună intră în locașul ei; sub ea se aprinde fragmentul care a chemat-o.', `${circle(100, 50, 66, 3, FIRE, ['proiectil', 'foc', 'explozie'])}${[['„Lance”', 'Proiectil', 1], ['implicit', 'Foc', 1], ['„erupe”', 'Explozie', 1], ['„în lavă”', 'Bazin', 0]].map(([q, r, on], i) => `${T(18, 96 + i * 17, q, { size: 12, color: on ? FIRE.core : C.muted })}${T(100, 96 + i * 17, `→ ${r}`, { size: 12, color: on ? C.text : C.muted })}`).join('')}<rect x="18" y="160" width="160" height="6" rx="3" fill="${C.bg}"></rect><rect x="18" y="160" width="120" height="6" rx="3" fill="${C.gold}"></rect>`],
    ['Gata · 180 ms', 'Cardul vrăjii se fixează în slotul de Improvizație, cu costul și butonul de aruncare.', `<rect x="10" y="12" width="180" height="150" rx="12" fill="${C.panel}" stroke="${C.border}"></rect>${T(22, 40, 'Lance de lavă', { size: 16, color: FIRE.core, weight: 700, family: 'Cinzel, serif' })}${['Proiectil', 'Foc', 'Explozie', 'Bazin'].map((r, i) => `<rect x="${22 + (i % 2) * 80}" y="${52 + Math.floor(i / 2) * 26}" width="74" height="22" rx="6" fill="${C.raised}"></rect>${T(30 + (i % 2) * 80, 67 + Math.floor(i / 2) * 26, r, { size: 12, color: r === 'Foc' ? FIRE.main : C.text })}`).join('')}<rect x="22" y="112" width="156" height="36" rx="10" fill="${FIRE.deep}"></rect>${label(100, 135, 'Aruncă · 4 mană', { size: 13, color: C.bg, weight: 600 })}`],
  ].map(([t, cap, parts], i) => {
    const x = 48 + i * 248;
    return `<g transform="translate(${x} 172)">${SKY(0, 0, 232, 176, `rt${i}`)}<g clip-path="url(#rt${i})"><g transform="translate(16 4)">${parts}</g></g></g>${T(x, 372, t, { size: 13, color: C.text, weight: 600 })}${para(x, 392, cap, 38)}`;
  }).join('');
  const B = [
    ['Risipire · 400 ms', 'Peste 10 s sau răspuns invalid: cercul crapă și se stinge.', `<g opacity=".8">${circle(100, 70, 70, 0)}</g><path d="M60 62 L74 70 L66 80 L82 86" stroke="${C.text}" stroke-width="1.6" fill="none"></path><path d="M140 62 L128 72 L138 80" stroke="${C.text}" stroke-width="1.6" fill="none"></path>${[[50, 44], [150, 50], [118, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="${FIRE.main}"></circle>`).join('')}<rect x="10" y="112" width="180" height="40" rx="10" fill="${C.panel}" stroke="${C.border}"></rect>${T(22, 137, 'Incantația s-a risipit.', { size: 13, color: C.text })}`],
    ['Respingere · 600 ms', 'Cerneala se retrage pe pagină; cuvintele care au cerut refuzul se subliniază.', `<rect x="10" y="14" width="180" height="46" rx="8" fill="${C.bg}" stroke="${C.borderS}"></rect>${T(22, 43, 'Mă vindec cu flăcări', { size: 13, color: C.text })}<path d="M22 49 H84" stroke="${C.text}" stroke-width="1.2" stroke-dasharray="2 2"></path><path d="M104 96 C110 80 130 76 140 62" stroke="${FIRE.main}" stroke-dasharray="1 5" stroke-width="2" stroke-linecap="round" fill="none"></path><path d="M134 66 l6 -4 l1 7" stroke="${FIRE.main}" fill="none" stroke-width="1.4"></path><rect x="10" y="104" width="180" height="56" rx="10" fill="${C.panel}" stroke="${C.border}"></rect>${para(20, 126, 'Focul nu știe să vindece. Încearcă un scut de cenușă.', 28, { color: C.text, lh: 16 })}`],
    ['Ce vede adversarul', 'Cercul la picioare și o aură discretă; pe placa de nume, „canalizează”. Niciodată textul.', `<g transform="translate(66 ${150 - 290 * 0.42}) scale(.42)">${mag('A', 'idle', { noPool: true })}</g>${circle(108, 150, 56, 0)}<rect x="8" y="10" width="112" height="30" rx="8" fill="${C.panel}" stroke="${C.border}"></rect>${T(18, 30, 'canalizează', { size: 12, color: C.muted })}`],
  ].map(([t, cap, parts], i) => {
    const x = 48 + i * 248;
    return `<g transform="translate(${x} 488)">${SKY(0, 0, 232, 176, `rb${i}`)}<g clip-path="url(#rb${i})"><g transform="translate(16 4)">${parts}</g></g></g>${T(x, 688, t, { size: 13, color: C.text, weight: 600 })}${para(x, 708, cap, 38)}`;
  }).join('');
  const svg = `<svg width="1440" height="900" viewBox="0 0 1440 900" aria-hidden="true" style="position: absolute; inset: 0">
${F}
${T(48, 470, 'Ramuri', { size: 18, color: C.text, weight: 700, family: 'Cinzel, serif' })}
${B}
<g transform="translate(792 488)">${SKY(0, 0, 232, 176, 'rhud')}${T(16, 30, 'În HUD', { size: 13, color: C.gold, weight: 600 })}<g transform="translate(116 88)"><circle r="44" fill="none" stroke="${FIRE.main}" stroke-opacity=".8" stroke-width="1.5"></circle><circle r="34" fill="none" stroke="${FIRE.deep}" stroke-dasharray="2 5"></circle>${[0, 1, 2, 3].map((i) => `<rect x="-8" y="-8" width="16" height="16" transform="rotate(${i * 90}) translate(0 -44) rotate(45)" fill="${C.sky}" stroke="${C.borderS}" stroke-width="1.5"></rect>`).join('')}</g>${T(16, 166, 'Clepsidra devine cercul de rune.', { size: 12 })}</g>
${T(792, 688, 'Timpul stă cât canalizezi', { size: 13, color: C.text, weight: 600 })}
${para(792, 708, 'TurnTimer oprește cele 30 s; durată minimă 1,2 s, maximă 10 s.', 38)}
</svg>`;
  const body = `${svg}
${header({ kicker: 'Animații · storyboard', title: 'Ritualul incantației', sub: 'Patru momente și trei ramuri. Fără spinner, fără procente: așteptarea e un ritual.' })}
${note({ x: 1060, y: 150, w: 340, h: 712, title: 'Ce fixează documentele', items: [
    ['Durata', 'Minimum 1,2 s, chiar dacă rezultatul e instant; maximum 10 s. Timpul de alegere stă.'],
    ['Ritmul', 'Cerneala 0–0,8 s; runele la 150 ms una de alta; bara de echilibru 450 ms; numele 30 ms pe literă; cardul 180 ms.'],
    ['Bucla', 'Fără cusătură: un tur de cerc în 12 s, ca să poată dura oricât fără să pară blocată.'],
    ['Ce variază între direcții', 'Doar desenul cercului și al cernelii: geometric (A), gravat, cu gradații (B), sau doar lumină pe sol (C). Bucla vie din direcția B e două panouri mai la dreapta.'],
  ] })}`;
  return board({ title: 'Animații · ritualul incantației', body });
}

// ---------- live loop 1: Minge de foc, direction A ----------
const NOTE_LOOP = {
  A: [
    ['Senzația', 'Precisă și rapidă: forme clare care se mișcă pe curbe simple. Lovitura se simte din oprire și tremur, nu din lumină.'],
    ['PixiJS', 'Transformări pe obiecte gata desenate; nimic nu se redesenează pe cadru. Ieftin la 60 fps.'],
    ['Mișcare redusă', 'Fără zbor, fără tremur, fără recul: impactul apare pe țintă cu un fade de 150 ms; cifra apare pe loc.'],
  ],
  B: [
    ['Senzația', 'Ritual desenat: gradațiile cercului și runele gravate se așază ca pe o pagină. Se potrivește cu grimoarul.'],
    ['PixiJS', 'Cercul se coace o dată în textură și doar se rotește; runele sunt sprite-uri. Costul hașurii dispare.'],
    ['Mișcare redusă', 'Cercul stă; locașurile pulsează doar în opacitate. Runele apar toate odată, cu fade de 150 ms; numele apare întreg.'],
  ],
  C: [
    ['Senzația', 'Lumina călătorește: pata rece de pe sol merge cu lancea și conturul Magului se aprinde înainte de impact.'],
    ['PixiJS', 'Pata de pe sol e un sprite radial care se mută; conturul luminat e un al doilea sprite cu opacitate animată. Fără blur pe cadru.'],
    ['Mișcare redusă', 'Lancea nu zboară. Îngheațul apare pe Mag cu fade de 150 ms, conturul se aprinde fără mișcare, cifra apare pe loc.'],
  ],
};

function loopBoard({ d, title, sub, css, main, reduced, timeline }) {
  const body = `<svg width="1440" height="900" viewBox="0 0 1440 900" aria-hidden="true" style="position: absolute; inset: 0">
${SKY(48, 160, 940, 500, 'stage')}<g clip-path="url(#stage)">${main}</g>
${T(1060, 150, 'Mișcare redusă', { size: 13, color: C.gold, weight: 600 })}
${SKY(1060, 160, 340, 220, 'rstage')}<g clip-path="url(#rstage)">${reduced}</g>
${timeline}
</svg>
${header({ kicker: `Animații · buclă vie · direcția ${d}`, title, sub })}
${note({ x: 1060, y: 404, w: 340, h: 458, title: DIRS[d].name, items: NOTE_LOOP[d] })}`;
  return board({ title: `Animații · ${title}`, css, body });
}

const kf = (name, frames) => `@keyframes ${name}{${frames}}`;
const FLIGHT = 'animation-timing-function:cubic-bezier(.3,.7,.4,1)';

function playhead(cls, x0, y0, h) {
  return `<g class="${cls}"><line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y0 + h}" stroke="${C.text}" stroke-width="2"></line><circle cx="${x0}" cy="${y0}" r="4" fill="${C.text}"></circle></g>`;
}

function loopMinge() {
  // Stage: ground y=600, Mag feet x=230, target feet x=800. Scale 1.
  const G = 600, MX = 230, CX = 800;
  const magT = `translate(${MX - 100} ${G - 290})`, cavT = `translate(${CX - 110} ${G - 290})`;
  const start = [MX - 100 + 188, G - 290 + 50.5], hit = [CX - 30, G - 140];
  const dx = hit[0] - start[0], dy = hit[1] - start[1];
  const sph = (o) => `<g transform="translate(-136 -55)">${FORMS.sfera('A', FIRE, o).replace(/<path[^>]*><\/path>/, (m) => m)}</g>`;
  const main = `<g class="m">
<g class="shake">
<line x1="48" y1="${G}" x2="988" y2="${G}" stroke="#2A2433" stroke-width="1.5"></line>
<g class="mi"><g transform="${magT}">${mag('A', 'idle', { anim: true })}</g></g>
<g class="mc"><g transform="${magT}">${mag('A', 'cast', { anim: true })}</g></g>
<g class="recoil"><g transform="${cavT}">${cav('A', 'idle', { anim: true })}<path class="flash" d="${CAV_SIL}" fill="${FIRE.main}"></path></g></g>
<g transform="translate(${start[0]} ${G})"><g class="bpool">${pool(0, 0, 70, 'F', 'A', true)}</g></g>
<g transform="translate(${start[0]} ${start[1]})"><g class="ball">${sph({ anim: true })}</g></g>
<g transform="translate(${hit[0] - 100} ${hit[1] - 60})"><g class="imp">${IMPACTS.cioburi('A', FIRE, { anim: true })}</g></g>
${num(CX, G - 330, '−20', FIRE.core, 44, 'dmg')}
</g></g>`;
  const s = 0.36, rx = 1044, ry = 144;
  const reduced = `<g transform="translate(${rx} ${ry}) scale(${s})"><line x1="48" y1="${G}" x2="988" y2="${G}" stroke="#2A2433" stroke-width="3"></line>
<g class="mi"><g transform="${magT}">${mag('A', 'idle', { anim: true })}</g></g><g class="mc"><g transform="${magT}">${mag('A', 'cast', { anim: true })}</g></g>
<g transform="${cavT}">${cav('A', 'idle', { anim: true })}<path class="rflash" d="${CAV_SIL}" fill="${FIRE.main}"></path></g>
<g class="rimp" transform="translate(${hit[0] - 100} ${hit[1] - 60})">${IMPACTS.cioburi('A', FIRE, { anim: true })}</g>
${num(CX, G - 330, '−20', FIRE.core, 44, 'rdmg')}</g>`;
  const x0 = 160, w = 828;
  const timeline = `${T(48, 700, 'Cronologie', { size: 13, color: C.gold, weight: 600 })}${T(150, 700, 'bucla durează 2,4 s; linia albă arată momentul curent', { size: 12 })}${lanes(x0, 734, w, 2400, SPELL_ROWS)}${playhead('head', x0, 722, 134)}`;
  const P = 2.4;
  const css = `.m *,.m{transform-box:view-box}
.mi{animation:a1mi ${P}s infinite}.mc{animation:a1mc ${P}s infinite}
.ball{animation:a1ball ${P}s infinite}.bpool{animation:a1bp ${P}s infinite}
.imp{transform-box:fill-box;transform-origin:center;animation:a1imp ${P}s infinite}
.shake{animation:a1sh ${P}s infinite}.recoil{animation:a1rc ${P}s infinite}
.flash{opacity:0;animation:a1fl ${P}s infinite}.dmg{animation:a1num ${P}s infinite}
.head{animation:a1hd ${P}s linear infinite}
.rimp{opacity:0;animation:a1ri ${P}s infinite}.rflash{opacity:0;animation:a1rf ${P}s infinite}.rdmg{opacity:0;animation:a1rn ${P}s infinite}
${kf('a1mi', '0%,1%{opacity:1}2%,48%{opacity:0}52%,100%{opacity:1}')}
${kf('a1mc', '0%,1%{opacity:0}2%,48%{opacity:1}52%,100%{opacity:0}')}
${kf('a1ball', `0%,9%{opacity:0;transform:translate(0,0)}10%{opacity:1;transform:translate(0,0);${FLIGHT}}35%,37.5%{opacity:1;transform:translate(${dx}px,${dy}px)}37.6%,100%{opacity:0;transform:translate(${dx}px,${dy}px)}`)}
${kf('a1bp', `0%,9%{opacity:0;transform:translate(0,0)}10%{opacity:1;transform:translate(0,0);${FLIGHT}}35%,37.5%{opacity:1;transform:translate(${dx}px,0)}42%,100%{opacity:0;transform:translate(${dx}px,0)}`)}
${kf('a1imp', '0%,37.5%{opacity:0;transform:scale(.3)}38%{opacity:1;transform:scale(.5)}46%{opacity:.9;transform:scale(1.1)}50%,100%{opacity:0;transform:scale(1.2)}')}
${kf('a1sh', '0%,37.5%{transform:translate(0,0)}38.5%{transform:translate(3px,-2px)}39.5%{transform:translate(-3px,2px)}40.5%{transform:translate(2px,1px)}41.5%{transform:translate(-1px,-1px)}42.5%,100%{transform:translate(0,0)}')}
${kf('a1rc', '0%,37.5%{transform:translateX(0)}40%{transform:translateX(7px)}47%,100%{transform:translateX(0)}')}
${kf('a1fl', '0%,37.5%{opacity:0}38%{opacity:.45}42%,100%{opacity:0}')}
${kf('a1num', '0%,38%{opacity:0;transform:translateY(0)}39%{opacity:1;transform:translateY(0)}70%{opacity:1;transform:translateY(-16px)}76%,100%{opacity:0;transform:translateY(-16px)}')}
${kf('a1hd', `from{transform:translateX(0)}to{transform:translateX(${w}px)}`)}
${kf('a1ri', '0%,35%{opacity:0}41.25%,47%{opacity:1}53%,100%{opacity:0}')}
${kf('a1rf', '0%,35%{opacity:0}38%{opacity:.45}44%,100%{opacity:0}')}
${kf('a1rn', '0%,37%{opacity:0}43%,70%{opacity:1}76%,100%{opacity:0}')}
@media (prefers-reduced-motion: reduce){.m *,.m,.head{animation:none !important}}`;
  return loopBoard({ d: 'A', title: 'Minge de foc', sub: 'Buclă de 2,4 s cu timpii din document: lansare, zbor, oprire de 60 ms, impact, tremur 3 px, recul 7 px, cifra.', css, main, reduced, timeline });
}

// ---------- live loop 2: channeling + rune placement, direction B ----------
function engravedCircle(r, slotsFilled, cls) {
  const ticks = Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * Math.PI * 2; const r1 = r - 14, r2 = r - (i % 4 ? 8 : 2); return `M${(Math.cos(a) * r1).toFixed(1)} ${(Math.sin(a) * r1).toFixed(1)} L${(Math.cos(a) * r2).toFixed(1)} ${(Math.sin(a) * r2).toFixed(1)}`; }).join(' ');
  const ids = ['proiectil', 'foc', 'explozie', 'bazin'];
  const slots = [0, 1, 2, 3].map((i) => { const a = (i / 4) * Math.PI * 2 - Math.PI / 2; const x = Math.cos(a) * (r - 34), y = Math.sin(a) * (r - 34);
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><rect class="${cls}s" x="-17" y="-17" width="34" height="34" transform="rotate(45)" fill="${C.sky}" stroke="${FIRE.main}" stroke-width="2"></rect>${slotsFilled ? `<g class="${cls}r${i}"><rect x="-17" y="-17" width="34" height="34" transform="rotate(45)" fill="${C.raised}" stroke="${FIRE.core}" stroke-width="2"></rect>${glyph(ids[i], -11, -11, 22, FIRE.main, 2)}</g>` : ''}</g>`; }).join('');
  return `<circle r="${r}" fill="none" stroke="${FIRE.main}" stroke-width="2"></circle><circle r="${r - 16}" fill="none" stroke="${FIRE.deep}" stroke-width="1.2"></circle><path d="${ticks}" stroke="${FIRE.main}" stroke-width="1.4"></path><circle r="${r - 54}" fill="url(#xHatchF)" stroke="${FIRE.deep}" stroke-width="1" opacity=".5"></circle>${slots}`;
}
function loopCanal() {
  const G = 560;
  const magT = `translate(${260 - 100} ${G - 290})`;
  const main = `<g class="m">
<line x1="48" y1="${G}" x2="988" y2="${G}" stroke="${C.muted}" stroke-opacity=".4"></line>
<g transform="translate(260 ${G}) scale(1 .3)"><g class="spin">${engravedCircle(150, false, 'c')}</g></g>
<g class="aura">${pool(260, G, 150, 'F', 'B', true)}</g>
<g transform="${magT}">${mag('B', 'idle', { anim: true, noPool: true })}</g>
<g transform="translate(${260 - 100 + 152} ${G - 290 + 82})"><g class="pulse">${halo(0, 0, 34, 'F')}</g></g>
<g transform="translate(720 392)"><g class="spin2">${engravedCircle(136, true, 'p')}</g></g>
${['„Lance”', 'implicit', '„erupe”', '„în lavă”'].map((q, i) => `<g class="f${i}">${T(600 + i * 0, 548 + i * 0, '', {})}</g>`).join('')}
<g transform="translate(560 560)">${[['„Lance”', 'Proiectil'], ['clasa', 'Foc'], ['„erupe”', 'Explozie'], ['„în lavă”', 'Bazin']].map(([q, r], i) => `<g class="pf${i}">${T(i * 90, 0, q, { size: 13, color: FIRE.core })}${T(i * 90, 18, r, { size: 12, color: C.text })}</g>`).join('')}</g>
<g transform="translate(560 618)">${T(0, 0, 'Lance de lavă', { size: 22, color: FIRE.core, weight: 700, family: 'Cinzel, serif' })}<rect class="pen" x="-2" y="-24" width="190" height="32" fill="${C.sky}"></rect></g>
${T(120, 200, 'Canalizarea · buclă fără cusătură', { size: 13, color: C.text })}${T(120, 218, 'un tur în 12 s; cristalul pulsează', { size: 12 })}
${T(560, 200, 'Așezarea runelor · 150 ms între rune', { size: 13, color: C.text })}${T(560, 218, 'buclă de 3 s; numele: 30 ms pe literă', { size: 12 })}
</g>`;
  const reduced = `<g transform="translate(1066 168) scale(.34)">
<g transform="translate(260 ${G}) scale(1 .3)">${engravedCircle(150, false, 'q')}</g>
<g transform="${magT}">${mag('B', 'idle', { anim: true, noPool: true })}</g>
<g transform="translate(720 392)">${engravedCircle(136, true, 'u')}</g>
<g transform="translate(560 618)">${T(0, 0, 'Lance de lavă', { size: 22, color: FIRE.core, weight: 700, family: 'Cinzel, serif' })}<rect class="rpen" x="-2" y="-24" width="190" height="32" fill="${C.sky}"></rect></g></g>`;
  const timeline = `${T(48, 700, 'Cronologie', { size: 13, color: C.gold, weight: 600 })}${T(150, 700, 'așezarea runelor, 3 s', { size: 12 })}${lanes(160, 734, 828, 3000, [
    ['Runele', [[0, 150, '', FIRE.main], [150, 300, '', FIRE.main], [300, 450, '', FIRE.main], [450, 600, '', FIRE.main], [600, 2600, 'rămân în locașuri']]],
    ['Echilibrul', [[600, 1050, 'Bara 450 ms']]],
    ['Numele', [[1050, 1440, '30 ms pe literă']]],
    ['Cardul', [[1440, 1620, '180 ms']]],
  ])}${playhead('head', 160, 722, 134)}`;
  const P = 3;
  const st = (i) => (i * 0.15 / P) * 100;
  const css = `.spin{transform-box:fill-box;transform-origin:center;animation:a2spin 12s linear infinite}
.spin2{transform-box:fill-box;transform-origin:center;animation:a2spin 12s linear infinite}
.pulse{transform-box:fill-box;transform-origin:center;animation:a2pulse 1.6s ease-in-out infinite alternate}
.aura{animation:a2aura 1.6s ease-in-out infinite alternate}
${[0, 1, 2, 3].map((i) => `.pr${i}{transform-box:fill-box;transform-origin:center;animation:a2r${i} ${P}s infinite}.pf${i}{animation:a2f${i} ${P}s infinite}`).join('')}
.pen{animation:a2pen ${P}s steps(13) infinite}.head{animation:a2hd ${P}s linear infinite}
.qs,.us{animation:a2qs 1.6s ease-in-out infinite alternate}
${[0, 1, 2, 3].map((i) => `.ur${i}{animation:a2u ${P}s infinite}`).join('')}.rpen{animation:a2rp ${P}s infinite}
${kf('a2spin', 'from{transform:rotate(0)}to{transform:rotate(360deg)}')}
${kf('a2pulse', 'from{opacity:.55;transform:scale(.85)}to{opacity:1;transform:scale(1.1)}')}
${kf('a2aura', 'from{opacity:.6}to{opacity:1}')}
${[0, 1, 2, 3].map((i) => kf(`a2r${i}`, `0%,${st(i)}%{opacity:0;transform:scale(1.6)}${st(i) + 4}%{opacity:1;transform:scale(1)}86%{opacity:1;transform:scale(1)}92%,100%{opacity:0;transform:scale(1)}`) + kf(`a2f${i}`, `0%,${st(i)}%{opacity:.25}${st(i) + 3}%,86%{opacity:1}92%,100%{opacity:.25}`)).join('\n')}
${kf('a2pen', '0%,35%{transform:translateX(0)}48%,86%{transform:translateX(190px)}92%,100%{transform:translateX(0)}')}
${kf('a2hd', 'from{transform:translateX(0)}to{transform:translateX(828px)}')}
${kf('a2qs', 'from{opacity:.4}to{opacity:1}')}
${kf('a2u', '0%{opacity:0}5%,86%{opacity:1}92%,100%{opacity:0}')}
${kf('a2rp', '0%,34%{opacity:1}35%,100%{opacity:0}')}
@media (prefers-reduced-motion: reduce){.m *,.m,.head{animation:none !important}}`;
  return loopBoard({ d: 'B', title: 'Canalizarea și runele', sub: 'Cercul gravat se rotește cât ține descifrarea; când sosește rezultatul, runele intră în locașuri la 150 ms una de alta.', css, main, reduced, timeline });
}

// ---------- live loop 3: Lovitură de gheață, direction C ----------
function loopGheata() {
  const G = 600, MX = 240, CX = 800;
  const magT = `translate(${MX - 100} ${G - 290})`, cavT = `translate(${CX - 110} ${G - 290})`;
  const start = [CX - 110 + 0, G - 290 + 70], hit = [MX + 34, G - 150];
  const dx = hit[0] - start[0], dy = hit[1] - start[1];
  const lance = `<g transform="scale(-1 1) translate(-190 -55)">${FORMS.lance('C', FROST, { anim: true })}</g>`;
  const rim = `<path d="${MAG_SIL}" fill="none" stroke="url(#xRimIR)" stroke-width="3"></path>`;
  const main = `<g class="m"><g class="shake">
<line x1="48" y1="${G}" x2="988" y2="${G}" stroke="#16131F" stroke-width="1.5"></line>
<g class="recoil"><g transform="${magT}">${mag('C', 'idle', { anim: true })}<g class="rim">${rim}</g><path class="flash" d="${MAG_SIL}" fill="${FROST.main}"></path></g>
<g transform="translate(${hit[0] - 100} ${G - 100})"><g class="ice">${IMPACTS.inghet('C', FROST, { anim: true })}</g></g></g>
<g class="ci"><g transform="${cavT}">${cav('C', 'idle', { anim: true })}</g></g>
<g class="cc"><g transform="${cavT}">${cav('C', 'cast', { anim: true })}</g></g>
<g transform="translate(${start[0]} ${G})"><g class="lpool">${pool(0, 0, 90, 'I', 'C', true)}</g></g>
<g transform="translate(${start[0]} ${start[1]})"><g class="lance">${lance}</g></g>
${num(MX, G - 320, '−20', FROST.core, 44, 'dmg')}
</g></g>`;
  const s = 0.36;
  const reduced = `<g transform="translate(1044 144) scale(${s})"><line x1="48" y1="${G}" x2="988" y2="${G}" stroke="#16131F" stroke-width="3"></line>
<g transform="${magT}">${mag('C', 'idle', { anim: true })}<g class="rrim">${rim}</g><path class="rflash" d="${MAG_SIL}" fill="${FROST.main}"></path></g>
<g class="rice" transform="translate(${hit[0] - 100} ${G - 100})">${IMPACTS.inghet('C', FROST, { anim: true })}</g>
<g class="ci"><g transform="${cavT}">${cav('C', 'idle', { anim: true })}</g></g><g class="cc"><g transform="${cavT}">${cav('C', 'cast', { anim: true })}</g></g>
${num(MX, G - 320, '−20', FROST.core, 44, 'rdmg')}</g>`;
  const rows = [
    ['Vraja', [[0, 240, 'Lansare'], [240, 840, 'Zbor 600 ms'], [840, 900, '', FROST.main], [900, 1140, 'Îngheț']]],
    ['Lumina', [[240, 840, 'Pata rece merge cu lancea'], [840, 1300, 'Contur aprins', FROST.deep]]],
    ['Ținta', [[900, 1000, '', FROST.main], [900, 1130, 'Recul 7 px']]],
    ['Cifra', [[910, 1810, 'Cifra urcă 16 px, 900 ms']]],
  ];
  const timeline = `${T(48, 700, 'Cronologie', { size: 13, color: C.gold, weight: 600 })}${T(150, 700, 'bucla durează 2,4 s; conturul Magului se aprinde din 600 ms', { size: 12 })}${lanes(160, 734, 828, 2400, rows)}${playhead('head', 160, 722, 134)}`;
  const P = 2.4;
  const css = `.ci{animation:a3ci ${P}s infinite}.cc{animation:a3cc ${P}s infinite}
.lance{animation:a3l ${P}s infinite}.lpool{animation:a3p ${P}s infinite}
.ice{transform-box:fill-box;transform-origin:50% 100%;animation:a3ice ${P}s infinite}
.rim{opacity:0;animation:a3rim ${P}s infinite}.shake{animation:a3sh ${P}s infinite}.recoil{animation:a3rc ${P}s infinite}
.flash{opacity:0;animation:a3fl ${P}s infinite}.dmg{animation:a3num ${P}s infinite}.head{animation:a3hd ${P}s linear infinite}
.rrim{opacity:0;animation:a3rr ${P}s infinite}.rice{opacity:0;animation:a3ri ${P}s infinite}.rflash{opacity:0;animation:a3rf ${P}s infinite}.rdmg{opacity:0;animation:a3rn ${P}s infinite}
${kf('a3ci', '0%,1%{opacity:1}2%,48%{opacity:0}52%,100%{opacity:1}')}
${kf('a3cc', '0%,1%{opacity:0}2%,48%{opacity:1}52%,100%{opacity:0}')}
${kf('a3l', `0%,9%{opacity:0;transform:translate(0,0)}10%{opacity:1;transform:translate(0,0);${FLIGHT}}35%,37.5%{opacity:1;transform:translate(${dx}px,${dy}px)}37.6%,100%{opacity:0;transform:translate(${dx}px,${dy}px)}`)}
${kf('a3p', `0%,9%{opacity:0;transform:translate(0,0)}10%{opacity:1;transform:translate(0,0);${FLIGHT}}35%,37.5%{opacity:1;transform:translate(${dx}px,0)}48%,100%{opacity:0;transform:translate(${dx}px,0)}`)}
${kf('a3ice', '0%,37.5%{opacity:0;transform:scaleY(0)}44%{opacity:1;transform:scaleY(1.05)}48%,80%{opacity:1;transform:scaleY(1)}90%,100%{opacity:0;transform:scaleY(1)}')}
${kf('a3rim', '0%,25%{opacity:0}35%{opacity:1}54%{opacity:.6}70%,100%{opacity:0}')}
${kf('a3sh', '0%,37.5%{transform:translate(0,0)}38.5%{transform:translate(-3px,2px)}39.5%{transform:translate(3px,-2px)}40.5%{transform:translate(-2px,-1px)}41.5%{transform:translate(1px,1px)}42.5%,100%{transform:translate(0,0)}')}
${kf('a3rc', '0%,37.5%{transform:translateX(0)}40%{transform:translateX(-7px)}47%,100%{transform:translateX(0)}')}
${kf('a3fl', '0%,37.5%{opacity:0}38%{opacity:.4}42%,100%{opacity:0}')}
${kf('a3num', '0%,38%{opacity:0;transform:translateY(0)}39%{opacity:1;transform:translateY(0)}70%{opacity:1;transform:translateY(-16px)}76%,100%{opacity:0;transform:translateY(-16px)}')}
${kf('a3hd', 'from{transform:translateX(0)}to{transform:translateX(828px)}')}
${kf('a3rr', '0%,25%{opacity:0}35%{opacity:1}54%{opacity:.6}70%,100%{opacity:0}')}
${kf('a3ri', '0%,35%{opacity:0}41.25%,80%{opacity:1}90%,100%{opacity:0}')}
${kf('a3rf', '0%,35%{opacity:0}38%{opacity:.4}44%,100%{opacity:0}')}
${kf('a3rn', '0%,37%{opacity:0}43%,70%{opacity:1}76%,100%{opacity:0}')}
@media (prefers-reduced-motion: reduce){.m *,.m,.head{animation:none !important}}`;
  return loopBoard({ d: 'C', title: 'Lovitură de gheață', sub: 'Cavalerul aruncă spre Mag. Pata rece de pe sol merge cu lancea, iar conturul Magului se aprinde înainte de impact.', css, main, reduced, timeline });
}

export const PAGE = {
  id: 'animatii', name: 'Animații', boards: [
    ['Animatii-ritm.dc.html', 'Animații · ritmul unei vrăji', ritm],
    ['Animatii-ritual.dc.html', 'Animații · ritualul incantației', ritual],
    ['Bucla-A.dc.html', 'Buclă vie · A · Minge de foc', loopMinge],
    ['Bucla-B.dc.html', 'Buclă vie · B · Canalizarea și runele', loopCanal],
    ['Bucla-C.dc.html', 'Buclă vie · C · Lovitură de gheață', loopGheata],
  ],
};
