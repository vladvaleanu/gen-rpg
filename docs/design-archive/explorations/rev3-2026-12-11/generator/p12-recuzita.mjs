import fs from 'node:fs';
import { C, FIRE, FROST, header, note, label, board, pool, halo } from './lib.mjs';
import { rig } from './rig.mjs';
import { IMPACTS, FORMS } from './vfx.mjs';
import { rng, row, arcPts } from './crowd.mjs';
import { PROPS, PIZZA_LEVELS, propDefs, withElement, place, placeFire, noShadow } from './props.mjs';

const T = (x, y, t, o = {}) => label(x, y, t, { anchor: 'start', ...o });
const tile = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${C.sky}" stroke="#1E1A28"></rect>`;
const num = (x, y, t, col, size = 44, cls = '') => `<text${cls ? ` class="${cls}"` : ''} x="${x}" y="${y}" text-anchor="middle" fill="${col}" font-family="Cinzel, serif" font-size="${size}" font-weight="700" stroke="${C.bg}" stroke-width="${size / 11}" paint-order="stroke">${t}</text>`;
const items = (list) => list.map(([h, t]) => `<div style="display: flex; flex-direction: column; gap: 3px"><h3 style="margin: 0; font-size: 13px; font-weight: 600; color: ${C.gold}">${h}</h3><p style="margin: 0; font-size: 13px; line-height: 1.45; color: ${C.text}">${t}</p></div>`).join('');

// ---------- 12 · style: three detail levels ----------
const LEVELS = [
  { n: 1, name: 'Nivelul 1 · Plat', sub: 'ca personajele', items: [
    ['Lizibilitate în luptă', 'Se citește sigur și la 48 px, dar e un jeton, nu o pizza: pierde realismul cerut.'],
    ['PixiJS', 'Graphics sau o textură de 64 px (2 KB). Un apel de desen.'],
    ['Direcția A', 'Identic cu personajele; obiectul aruncat nu iese în evidență.'],
  ] },
  { n: 2, name: 'Nivelul 2 · Ilustrat', sub: 'recomandat', items: [
    ['Lizibilitate în luptă', 'Pizza se recunoaște la 80 px, în zbor și în flăcări: conturul și volumul țin forma, detaliile mici dispar fără zgomot.'],
    ['PixiJS', 'Sprite din textură de 256 px (ecrane 2×), WebP de 10–15 KB; 16 obiecte într-un atlas de 1024 × 1024. Rotația e gratuită; elementul se desenează separat, deasupra.'],
    ['Direcția A', 'Același contur de 1,5 px și aceleași plane ca personajele, plus volum și textură: mai realist, din aceeași familie.'],
  ] },
  { n: 3, name: 'Nivelul 3 · Detaliat', sub: 'cel mai realist', items: [
    ['Lizibilitate în luptă', 'Frumos la 256 px; la 80 px textura devine zgomot și pâlpâie când obiectul se rotește.'],
    ['PixiJS', 'Texturi de 512 px, 40–80 KB fiecare, cu mipmaps: biblioteca și obiectele aduse pe loc devin grele.'],
    ['Direcția A', 'Pare din alt joc lângă personajele geometrice; obiectele aduse pe loc ar trebui să egaleze nivelul, greu de ținut constant.'],
  ] },
];
function stil() {
  const cols = LEVELS.map((L, i) => {
    const x = 48 + i * 452, draw = PIZZA_LEVELS[L.n];
    const rec = L.n === 2;
    const svg = `${T(x, 172, L.name, { size: 18, color: C.text, weight: 700, family: 'Cinzel, serif' })}${rec ? `<rect x="${x + 238}" y="155" width="98" height="24" rx="6" fill="none" stroke="${C.gold}"></rect>${T(x + 248, 172, 'Recomandat', { size: 12, color: C.gold, weight: 600 })}` : T(x, 192, L.sub, { size: 13 })}
${tile(x, 206, 270, 220)}${place(x + 135, 316, 2, 0, draw())}${T(x + 10, 420, '256 px', { size: 12 })}
${tile(x + 282, 206, 146, 104)}${place(x + 355, 258, 0.8, 0, draw())}${T(x + 290, 302, '96 px', { size: 12 })}
${tile(x + 282, 322, 146, 104)}${place(x + 355, 374, 0.4, 0, draw())}${T(x + 290, 418, '48 px', { size: 12 })}
${tile(x, 440, 428, 190)}<line x1="${x}" y1="606" x2="${x + 428}" y2="606" stroke="#2A2433"></line><g transform="translate(${x + 10} ${606 - 290 * 0.62}) scale(.62)">${rig('mag', 'A', 'cast', { pool: true, rim: true })}</g>${pool(x + 300, 606, 60, 'F', 'A', true)}${placeFire('pizza', x + 300, 520, 0.47, 18, `st${L.n}`, { draw, noShadow: true })}${T(x + 252, 462, 'la mărimea din luptă', { size: 12 })}`;
    const html = `<div style="position: absolute; left: ${x}px; top: 648px; width: 428px; display: flex; flex-direction: column; gap: 10px">${items(L.items)}</div>`;
    return { svg, html };
  });
  const body = `${propDefs()}<svg width="1440" height="900" viewBox="0 0 1440 900" aria-hidden="true" style="position: absolute; inset: 0">${cols.map((c) => c.svg).join('')}</svg>
${cols.map((c) => c.html).join('\n')}
${header({ kicker: 'Recuzita · stil', title: 'Pizza, în trei niveluri de detaliu', sub: 'Același obiect, desenat de mână, de la plat la detaliat. Lumina vine doar din magie: fără element, obiectul e mat, cu umbra lui.', w: 1340 })}`;
  return board({ title: 'Recuzita · stil', body });
}

// ---------- 13 · the first set ----------
const META = {
  pizza: ['„pizza”, „o felie de pizza”', 'Proiectil'], bolovan: ['„bolovan”, „piatră”, „stâncă”', 'Proiectil, Puls'],
  paine: ['„pâine”, „franzelă”, „colac”', 'Proiectil'], carte: ['„carte”, „tom”, „volum”', 'Proiectil'],
  cana: ['„cană”, „halbă”, „ulcică”', 'Proiectil'], scaun: ['„scaun”, „taburet”', 'Proiectil'],
  peste: ['„pește”, „crap”, „știucă”', 'Proiectil'], oala: ['„oală”, „ceaun”, „vas de lut”', 'Proiectil, Puls'],
  potcoava: ['„potcoavă”', 'Proiectil'], butuc: ['„butuc”, „buștean”, „trunchi”', 'Proiectil, Puls'],
};
const streak = (x, y) => `<g stroke="${C.muted}" stroke-opacity=".35" stroke-width="1.5" stroke-linecap="round"><path d="M${x - 58} ${y - 10} L${x - 30} ${y - 8}"></path><path d="M${x - 64} ${y + 2} L${x - 32} ${y + 2}"></path><path d="M${x - 56} ${y + 14} L${x - 30} ${y + 11}"></path></g>`;
function setBoard(ids, part) {
  const heads = [['Desenul', 250], ['În flăcări', 395], ['Înghețat', 540], ['Zbor · 1', 700], ['Zbor · 2', 830], ['Zbor · 3', 960]];
  const rows = ids.map((id, i) => {
    const y = 182 + i * 138, P = PROPS[id], [syn, forms] = META[id];
    const cells = [250, 395, 540].map((x, k) => `${tile(x, y, 134, 128)}${place(x + 67, y + 62, 0.92, 0, withElement(id, [null, 'F', 'I'][k], `s${part}${i}${k}`))}`).join('');
    const flight = [0, 120, 240].map((a, k) => { const x = 700 + k * 130; return `${tile(x, y, 120, 128)}${streak(x + 64, y + 64)}${placeFire(id, x + 64, y + 66, 0.6, a, `f${part}${i}${k}`, { noShadow: true })}`; }).join('');
    return `${T(48, y + 30, P.name, { size: 18, color: C.text, weight: 700, family: 'Cinzel, serif' })}${T(48, y + 52, syn, { size: 12 })}${T(48, y + 72, `forme: ${forms}`, { size: 12, color: C.text })}${cells}${flight}`;
  }).join('');
  const svg = `<svg width="1440" height="900" viewBox="0 0 1440 900" aria-hidden="true" style="position: absolute; inset: 0">${heads.map(([t, x]) => T(x, 170, t, { size: 13, color: C.gold, weight: 600 })).join('')}${rows}</svg>`;
  const notes = part === 1 ? [
    ['Desenul', 'Nivelul 2: contur de 1,5 px, volum din două tonuri, textură și umbră proprie. Fără element, obiectul e mat.'],
    ['Elementul, procedural', 'Flăcările, bruma și cristalele vin din biblioteca VFX și se pun peste desen; desenul rămâne unul singur.'],
    ['Zborul', 'Sprite-ul se rotește (un tur în 600–900 ms); flăcările rămân în sus, gheața se rotește odată cu obiectul.'],
    ['Mecanica', 'Pizza, bolovanul și cartea sunt toate Proiectil, cu aceeași putere. Obiectul schimbă doar ce se vede și numele.'],
  ] : [
    ['Formele', 'Bolovanul, oala și butucul pot fi și Puls: ceva greu care cade din cer. Restul sunt Proiectil.'],
    ['Sinonimele', 'Cuvintele de sub nume sunt pentru grimoar: „o halbă în flăcări” găsește cana.'],
    ['Numele vrăjii', 'Primul cuvânt poate fi obiectul: „Pizza în flăcări”, „Bolovan de jar”, „Cană de brumă”.'],
    ['Lumina', 'Obiectul primește lumină doar de la elementul lui și de la vrăjile din jur; nu are lumină proprie.'],
  ];
  const body = `${propDefs()}${svg}
${note({ x: 1112, y: 150, w: 288, h: 712, title: part === 1 ? 'Cum e făcută' : 'Formele și numele', items: notes })}
${header({ kicker: `Recuzita · primul set · ${part} / 2`, title: part === 1 ? 'Pizza, bolovan, pâine, carte, cană' : 'Scaun, pește, oală, potcoavă, butuc', sub: 'Desenul de bază, în flăcări, înghețat și trei cadre de zbor. Elementul se pune peste obiect, nu se desenează în el.', w: 1040 })}`;
  return board({ title: `Recuzita · primul set ${part}`, body });
}

// ---------- 14 · in battle: HUD from the battle mockup (rev3) + scene with the pizza ----------
const MOCK = 'D:/Code/gen-rpg/.claude/worktrees/design-explorations-bd12ec/docs/design-archive/mockups/rev3-2026-12-11/Lupta-rezolvare.dc.html';
function mockParts() {
  const src = fs.readFileSync(MOCK, 'utf8');
  const style = src.slice(src.indexOf('<style>') + 7, src.indexOf('</style>')).split('\n').filter((l) => !/^\.(lance|sp\d|b\d)|^@keyframes (fly|sp|b\d|pop|hit)/.test(l)).join('\n');
  const r = src.indexOf('<div class="root">');
  const svgEnd = src.indexOf('</svg>', r) + 6;
  const rootEnd = src.lastIndexOf('</div>', src.indexOf('</x-dc>'));
  return { style, hud: src.slice(svgEnd, rootEnd) };
}
const I = (d, col, sw = 2, size = 16) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICO_PROJ = '<path d="M4 20L18 6"></path><path d="M10 6h8v8"></path>';
const ICO_FIRE = '<path d="M12 21c4 0 7-3 7-7 0-4-3-6-4-10-2 3-3 4-3 6-1-1-2-2-2-4-3 3-5 5-5 8 0 4 3 7 7 7z"></path>';
function hudPizza() {
  let { style, hud } = mockParts();
  const cut = (startMarker, endMarker, repl, keepEnd = false) => {
    const a = hud.indexOf(startMarker); const b = hud.indexOf(endMarker, a);
    if (a < 0 || b < 0) throw new Error(`marker not found: ${startMarker.slice(0, 40)}`);
    hud = hud.slice(0, a) + repl + (keepEnd ? hud.slice(b) : hud.slice(b + endMarker.length));
  };
  const chip = (ico, col, name) => `<span role="listitem" style="display: inline-flex; flex-direction: column; gap: 4px; align-items: flex-start"><span class="chip"><span class="rh">${I(ico, col)}</span><span style="color: ${col === C.muted ? C.text : col}">${name}</span></span></span>`;
  cut('<div class="glass" role="status" style="position: absolute; left: 520px', '<div role="status" style="position: absolute; left: 470px',
    `<div class="glass" role="status" style="position: absolute; left: 520px; top: 104px; width: 400px; padding: 12px 16px; display: flex; flex-direction: column; gap: 8px; align-items: center"><div style="font-size: 13px"><span style="font-weight: 600">Vlad</span> <span class="mut">aruncă</span> <span class="cz" style="font-size: 18px; color: #FFE2A8">Pizza în flăcări</span></div><span role="list" style="display: inline-flex; flex-wrap: wrap; gap: 6px; align-items: flex-start">${chip(ICO_PROJ, C.muted, 'Proiectil')}${chip(ICO_FIRE, FIRE.main, 'Foc')}</span></div>`, true);
  hud = hud.replace('Publicul se ridică pentru Lance de jar', 'Publicul se ridică pentru Pizza în flăcări');
  const entry = (who, name, col, icons, line, res, pub) => `<li style="display: flex; flex-direction: column; gap: 2px; padding: 6px 8px; border-radius: 8px; background: #1E1A28"><div style="display: flex; align-items: center; gap: 6px; font-size: 12px"><span class="mono mut">T4</span><span style="font-weight: 600">${who}</span><span class="cz" style="font-size: 15px; font-weight: 600; color: ${col}">${name}</span><span style="display: inline-flex; gap: 2px">${icons}</span></div><div style="font-size: 13px; line-height: 1.35">${line}</div><div class="mut" style="font-size: 12px">${res}</div>${pub ? `<div style="font-size: 12px; color: #E2B65C">${pub}</div>` : ''}</li>`;
  cut('<ol tabindex="0"', '</ol>', `<ol tabindex="0" style="list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 2px">${entry('Tu', 'Pizza în flăcări', FIRE.core, I(ICO_PROJ, FIRE.main, 2, 13) + I(ICO_FIRE, FIRE.main, 2, 13), 'O pizza în flăcări zboară spre Cavaler și îl lovește în piept.', '20 damage', 'Publicul: +2 favoare · improvizație, vrajă nouă în meci')}${entry('Mara', 'Colț de gheață', FROST.core, I(ICO_PROJ, FROST.main, 2, 13), 'Colț de gheață îl lovește pe Mag.', '20 damage, ignoră scutul', '')}</ol>`);
  hud = hud.replace('aria-label="Lance de jar, 4 mană, tasta 7"', 'aria-label="Pizza în flăcări, 2 mană, tasta 7"');
  const art = hud.indexOf('<article class="panel" aria-labelledby="card-name"');
  const c4 = hud.lastIndexOf('<span class="c">4</span>', art);
  if (c4 > 0) hud = hud.slice(0, c4) + '<span class="c">2</span>' + hud.slice(c4 + '<span class="c">4</span>'.length);
  const artOpenEnd = hud.indexOf('>', hud.indexOf('<article class="panel" aria-labelledby="card-name"')) + 1;
  const artOpen = hud.slice(hud.indexOf('<article class="panel" aria-labelledby="card-name"'), artOpenEnd);
  const thumb = `<svg width="40" height="40" viewBox="0 0 120 120" aria-hidden="true">${PROPS.pizza.draw()}</svg>`;
  const runeChip = (ico, col, name, pts, q) => `<span role="listitem" style="display: inline-flex; flex-direction: column; gap: 4px; align-items: flex-start"><span class="chip"><span class="rh">${I(ico, col)}</span><span style="color: ${col === C.muted ? C.text : col}">${name}</span><span class="pts">${pts}</span></span><span class="q">${q}</span></span>`;
  const card = `${artOpen}<div style="display: flex; justify-content: space-between; align-items: center; gap: 10px"><h3 id="card-name" class="cz" style="margin: 0; font-size: 20px; color: #FFE2A8">Pizza în flăcări</h3><span class="badge" style="border-color: #7BD88F; color: #7BD88F">${I('<path d="M5 12l5 5 9-10"></path>', C.ok, 3, 13)}Pertinentă</span></div>
<p class="mut" style="margin: 0; font-size: 13px">Lovește din zbor.</p>
<div style="display: flex; align-items: flex-end; justify-content: space-between; gap: 16px"><span role="list" style="display: inline-flex; flex-wrap: wrap; gap: 8px; align-items: flex-start">${runeChip(ICO_PROJ, C.muted, 'Proiectil', '30p', '„Aruncă”')}${runeChip(ICO_FIRE, FIRE.main, 'Foc', '10p', 'implicit')}<span role="listitem" style="display: inline-flex; flex-direction: column; gap: 4px; align-items: flex-start"><span class="chip" style="height: 44px; padding: 0 10px 0 4px">${thumb}<span>Pizza</span><span class="mut" style="font-size: 12px">recuzită</span></span><span class="q">„o pizza”</span></span></span>
<div style="display: flex; align-items: center; gap: 8px; font-size: 12px; width: 200px; flex-shrink: 0"><span class="mut">Echilibru</span><div class="bal" role="meter" aria-label="Echilibru" aria-valuenow="40" aria-valuemax="100" style="flex-grow: 1"><i style="width: 40%"></i></div><span class="mono">40 / 100</span></div></div>
<div style="display: flex; justify-content: space-between; align-items: center; gap: 12px"><div style="display: flex; flex-direction: column; gap: 2px"><span style="font-size: 14px">20 damage</span><span style="font-size: 12px"><span class="mono" style="color: #6FA8FF">2 mană</span><span class="mut"> · Reîncărcare 1 tură</span></span></div><span class="badge" style="border-color: #F1ECE2; color: #F1ECE2; height: 32px">${I('<path d="M5 12l5 5 9-10"></path>', C.text, 3, 14)}Aleasă</span></div></article>`;
  cut('<article class="panel" aria-labelledby="card-name"', '</article>', card);
  return { style, hud };
}

function arenaScene() {
  const r = rng(31);
  const tiers = [3, 2, 1, 0].map((k) => {
    const a = 820 + k * 70, b = 170 + k * 44, s = 0.9 - k * 0.08;
    const pts = arcPts(720, 640, a, b, -20, 1460, 22 * s, s, r, 15).map(([x, y, ss]) => [x, y + 6, ss]);
    return `<ellipse cx="720" cy="640" rx="${a}" ry="${b}" fill="${['#1D1926', '#1B1724', '#191522', '#16131F'][k]}" stroke="#2A2433" stroke-width="2"></ellipse>${row(pts, { fill: ['#241E30', '#221C2D', '#201A2A', '#1E1827'][k], sources: [{ x: 720, y: 360, p: FIRE, R: 420, k: 1 }, { x: 450, y: 340, p: FIRE, R: 240, k: 0.7 }, { x: 1010, y: 470, p: FROST, R: 240, k: 0.6 }] })}`;
  }).join('');
  return `<rect width="1440" height="900" fill="${C.sky}"></rect><circle cx="1120" cy="170" r="120" fill="#E9E1CF" opacity=".05"></circle><circle cx="1120" cy="170" r="46" fill="#E9E1CF" opacity=".85"></circle>
${tiers}<rect y="520" width="1440" height="380" fill="#13101A"></rect>
<ellipse cx="720" cy="580" rx="600" ry="78" fill="#1E1A28" stroke="#3A3145" stroke-width="2"></ellipse><ellipse cx="720" cy="580" rx="470" ry="56" fill="none" stroke="#E2B65C" stroke-opacity=".18" stroke-width="2" stroke-dasharray="2 14"></ellipse>`;
}

function lupta() {
  const { style, hud } = hudPizza();
  const launch = [478, 318], fly = [720, 356], hit = [952, 418];
  const traj = `<path d="M${launch[0]} ${launch[1]} Q${fly[0]} ${fly[1] - 70} ${hit[0]} ${hit[1]}" fill="none" stroke="${FIRE.main}" stroke-opacity=".55" stroke-width="2" stroke-dasharray="2 9" stroke-linecap="round"></path>`;
  const ann = (x, y, n, t1, t2, ax, ay) => `<path d="M${x} ${y + 6} L${ax} ${ay}" stroke="${C.muted}" stroke-opacity=".7" stroke-dasharray="3 4"></path><circle cx="${x - 14}" cy="${y - 4}" r="10" fill="${C.gold}"></circle><text x="${x - 14}" y="${y}" text-anchor="middle" fill="${C.bg}" font-family="Inter, sans-serif" font-size="12" font-weight="700">${n}</text>${T(x, y, t1, { size: 13, color: C.text, weight: 600 })}${T(x, y + 17, t2, { size: 12 })}`;
  const scene = `${arenaScene()}
${pool(fly[0], 586, 150, 'F', 'A', true)}
<g transform="translate(262 284)">${rig('mag', 'A', 'cast', { pool: true, rim: true })}</g>
<g transform="translate(970 284)">${rig('cav', 'A', 'hit', { pool: true, rim: true, rimLight: 'FL' })}</g>
${traj}
<g opacity=".38">${placeFire('pizza', launch[0], launch[1], 0.42, -20, 'l1', { noHalo: true, noShadow: true })}</g>
<g stroke="${FIRE.main}" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"><path d="M${fly[0] - 120} ${fly[1] + 10} L${fly[0] - 64} ${fly[1] + 6}"></path><path d="M${fly[0] - 108} ${fly[1] + 26} L${fly[0] - 60} ${fly[1] + 20}"></path></g>
${placeFire('pizza', fly[0], fly[1], 0.82, 28, 'l2', { noShadow: true })}
<g transform="translate(${hit[0] - 30} ${418 - 60}) scale(.55)" opacity=".85">${IMPACTS.cioburi('A', FIRE)}</g>
<g transform="translate(${1080 - 100 * 0.9} ${574 - 100 * 0.9 + 6}) scale(.9)">${IMPACTS.inel('A', FIRE)}</g>
<g opacity=".55">${place(hit[0], hit[1], 0.5, 64, noShadow(PROPS.pizza.draw()))}</g>
${num(1112, 330, '−20', FIRE.core)}
${ann(560, 284, 1, 'Lansare', '0–240 ms, pizza apare la cristal', 470, 300)}
${ann(640, 470, 2, 'Zbor', '240–840 ms, se rotește; flăcările rămân în sus', 700, 400)}
${ann(1176, 540, 3, 'Impact', '840 ms: oprire, inel de șoc, −20', 990, 440)}`;
  const css = `${style}`;
  const body = `<div class="root" style="position: relative; width: 1440px; height: 900px">${propDefs()}<svg width="1440" height="900" viewBox="0 0 1440 900" aria-hidden="true" style="position: absolute; inset: 0">${scene}</svg>${hud}</div>`;
  return board({ title: 'Recuzita · în luptă', css, body });
}

function luptaBucla() {
  const { style, hud } = hudPizza();
  const start = [478, 318], end = [944, 420];
  const dx = end[0] - start[0], dy = end[1] - start[1];
  const P = 2.4;
  const scene = `${arenaScene()}
<g class="mi"><g transform="translate(262 284)">${rig('mag', 'A', 'idle', { pool: true })}</g></g>
<g class="mc"><g transform="translate(262 284)">${rig('mag', 'A', 'cast', { pool: true, rim: true })}</g></g>
<g class="rc"><g transform="translate(970 284)">${rig('cav', 'A', 'idle', { pool: true })}</g></g>
<g transform="translate(${start[0]} 586)"><g class="pp">${pool(0, 0, 110, 'F', 'A', true)}</g></g>
<g transform="translate(${start[0]} ${start[1]})"><g class="pz"><circle r="54" fill="url(#xHaloF)" opacity=".55"></circle><g class="spin">${place(0, 0, 0.8, 0, `${noShadow(PROPS.pizza.draw())}<defs><clipPath id="bz"><path d="${PROPS.pizza.sil}"></path></clipPath></defs><rect width="120" height="120" fill="url(#fxF)" clip-path="url(#bz)"></rect><path d="${PROPS.pizza.sil}" fill="none" stroke="url(#xRimFR)" stroke-width="2.4"></path>`)}</g>${[[-26, -18, 22], [0, -26, 28], [24, -18, 20]].map(([x, y, h]) => `<path d="M${x} ${y} C${x - h * 0.45} ${y - h * 0.25} ${x - h * 0.2} ${y - h * 0.7} ${x} ${y - h} C${x + h * 0.2} ${y - h * 0.7} ${x + h * 0.45} ${y - h * 0.25} ${x} ${y}Z" fill="${FIRE.main}"></path><path d="M${x} ${y} C${x - h * 0.22} ${y - h * 0.12} ${x - h * 0.1} ${y - h * 0.35} ${x} ${y - h * 0.5} C${x + h * 0.1} ${y - h * 0.35} ${x + h * 0.22} ${y - h * 0.12} ${x} ${y}Z" fill="${FIRE.core}"></path>`).join('')}</g></g>
<g transform="translate(${end[0] - 55} ${end[1] - 33}) scale(.55)"><g class="imp">${IMPACTS.cioburi('A', FIRE, { anim: true })}</g></g>
<g transform="translate(990 496)"><g class="ring">${IMPACTS.inel('A', FIRE, { anim: true })}</g></g>
${num(1112, 330, '−20', FIRE.core, 44, 'dmg')}
<g class="pzr">${placeFire('pizza', end[0], end[1], 0.6, 40, 'rz', { noShadow: true })}</g>`;
  const css = `${style}
.mi{animation:a1mi ${P}s infinite}.mc{animation:a1mc ${P}s infinite}
.pz{animation:pz ${P}s infinite}.pp{animation:pp ${P}s infinite}
.spin{transform-box:fill-box;transform-origin:center;animation:sp ${P}s linear infinite}
.imp{transform-box:fill-box;transform-origin:center;animation:im ${P}s infinite}.ring{opacity:0;animation:rg ${P}s infinite}
.rc{animation:rc ${P}s infinite}.dmg{opacity:0;animation:nm ${P}s infinite}
@keyframes a1mi{0%,1%{opacity:1}2%,48%{opacity:0}52%,100%{opacity:1}}
@keyframes a1mc{0%,1%{opacity:0}2%,48%{opacity:1}52%,100%{opacity:0}}
@keyframes pz{0%,9%{opacity:0;transform:translate(0,0)}10%{opacity:1;transform:translate(0,0);animation-timing-function:cubic-bezier(.3,.7,.4,1)}35%,37.5%{opacity:1;transform:translate(${dx}px,${dy}px)}40%,100%{opacity:0;transform:translate(${dx}px,${dy}px)}}
@keyframes pp{0%,9%{opacity:0;transform:translate(0,0)}10%{opacity:1;animation-timing-function:cubic-bezier(.3,.7,.4,1)}35%,37.5%{opacity:1;transform:translate(${dx}px,0)}45%,100%{opacity:0;transform:translate(${dx}px,0)}}
@keyframes sp{0%,10%{transform:rotate(0)}35%,100%{transform:rotate(300deg)}}
@keyframes im{0%,37.5%{opacity:0;transform:scale(.3)}38%{opacity:1;transform:scale(.5)}46%{opacity:.9;transform:scale(1.1)}50%,100%{opacity:0;transform:scale(1.2)}}
@keyframes rg{0%,37.5%{opacity:0}39%,50%{opacity:1}58%,100%{opacity:0}}
@keyframes rc{0%,37.5%{transform:translateX(0)}40%{transform:translateX(7px)}47%,100%{transform:translateX(0)}}
@keyframes nm{0%,38%{opacity:0;transform:translateY(0)}39%{opacity:1;transform:translateY(0)}70%{opacity:1;transform:translateY(-16px)}76%,100%{opacity:0;transform:translateY(-16px)}}
.pzr{display:none}
@media (prefers-reduced-motion: reduce){.mc,.pz,.pp,.imp{opacity:0}.ring,.dmg{opacity:1}.pzr{display:inline}}`;
  const body = `<div class="root" style="position: relative; width: 1440px; height: 900px">${propDefs()}<svg width="1440" height="900" viewBox="0 0 1440 900" aria-hidden="true" style="position: absolute; inset: 0">${scene}</svg>${hud}</div>`;
  return board({ title: 'Recuzita · în luptă, buclă', css, body });
}

// ---------- 15 · a new object ----------
function obiectNou() {
  const flow = [
    ['0 s', 'Incantezi', '„Arunc un ceainic în flăcări”. Grimoarul nu găsește ceainicul în recuzită: obiect nou, „ceainic”.'],
    ['0–10 s', 'Ritualul', 'Runele se așază ca de obicei. În același timp, ceainicul se aduce în arenă, cu șablonul de stil fix.'],
    ['gata la timp', 'Ceainicul apare', 'Vraja zboară cu ceainicul în flăcări. Intră în grimoar pentru toți; primul care l-a adus a plătit.'],
    ['nu e gata', 'Forma cea mai apropiată', 'De data asta zboară o sferă de foc. Ceainicul se vede de la următoarea aruncare. Lupta nu așteaptă.'],
  ];
  const flowHtml = `<ol style="position: absolute; left: 48px; top: 560px; width: 640px; margin: 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px">${flow.map(([t, h, d], i) => `<li style="display: flex; flex-direction: column; gap: 4px; padding: 12px 14px; background: ${C.panel}; border: 1px solid ${C.border}; border-radius: 10px"><span style="font: 500 12px 'JetBrains Mono', monospace; color: ${C.muted}">${i + 1} · ${t}</span><span style="font-size: 14px; font-weight: 600">${h}</span><span style="font-size: 13px; line-height: 1.4; color: ${C.text}">${d}</span></li>`).join('')}</ol>`;
  const svg = `<svg width="1440" height="900" viewBox="0 0 1440 900" aria-hidden="true" style="position: absolute; inset: 0">
${T(48, 172, 'Din recuzită', { size: 16, color: C.text, weight: 700, family: 'Cinzel, serif' })}${T(48, 192, 'desenat de mână', { size: 12 })}
${tile(48, 204, 300, 240)}${placeFire('pizza', 198, 330, 1.4, 0, 'on1')}
${T(388, 172, 'Adus în arenă', { size: 16, color: C.text, weight: 700, family: 'Cinzel, serif' })}${T(388, 192, 'exemplu de țintă de stil, desenat de mână', { size: 12 })}
${tile(388, 204, 300, 240)}${placeFire('ceainic', 538, 330, 1.4, 0, 'on2')}
${T(48, 476, 'Lângă personaje, în luptă: trebuie să nu se deosebească', { size: 13, color: C.gold, weight: 600 })}
${T(48, 536, 'Ce se întâmplă', { size: 16, color: C.text, weight: 700, family: 'Cinzel, serif' })}
${T(740, 172, 'Forma de rezervă', { size: 16, color: C.text, weight: 700, family: 'Cinzel, serif' })}${T(740, 192, 'când obiectul nu e gata sau a fost respins', { size: 12 })}
${tile(740, 204, 300, 240)}<g transform="translate(${890 - 136 * 1.1} ${324 - 55 * 1.1}) scale(1.1)">${FORMS.sfera('A', FIRE)}</g>${T(756, 430, 'Proiectil + Foc: sfera de foc din biblioteca VFX', { size: 12 })}
</svg>`;
  const card = (state) => `<div style="display: flex; flex-direction: column; gap: 8px; padding: 14px 16px; background: ${C.panel}; border: 1px solid ${C.border}; border-radius: 12px">
<div style="display: flex; justify-content: space-between; align-items: center"><span style="font-family: Cinzel, serif; font-size: 18px; font-weight: 700; color: ${FIRE.core}">Ceainic în flăcări</span><span style="font-size: 12px; color: ${C.muted}">${state === 'ok' ? 'nou în arenă' : state === 'wait' ? 'se aduce în arenă' : 'formă de rezervă'}</span></div>
<div style="display: flex; gap: 8px; align-items: center">${state === 'ok' ? `<svg width="44" height="44" viewBox="0 0 120 120" aria-hidden="true">${PROPS.ceainic.draw()}</svg>` : `<svg width="44" height="44" viewBox="0 0 120 120" aria-hidden="true"><path d="${PROPS.ceainic.sil}" fill="none" stroke="${C.borderS}" stroke-width="3" stroke-dasharray="6 6"></path></svg>`}<span style="font-size: 13px; line-height: 1.4; color: ${C.text}">${state === 'ok' ? 'Ceainicul a intrat în grimoar. Îl poate arunca oricine.' : state === 'wait' ? 'Ceainicul se aduce în arenă cât canalizezi.' : 'Ceainicul nu e gata. Zboară o sferă de foc; ceainicul se vede de la următoarea aruncare.'}</span></div></div>`;
  const right = `<div style="position: absolute; left: 1080px; top: 160px; width: 320px; display: flex; flex-direction: column; gap: 12px">
<h2 style="margin: 0; font-size: 13px; font-weight: 600; color: ${C.gold}">În cardul vrăjii</h2>
${card('wait')}${card('ok')}${card('late')}
<div style="display: flex; flex-direction: column; gap: 8px; padding: 14px 16px; background: ${C.panel}; border: 1px solid ${C.border}; border-radius: 12px"><span style="font-size: 13px; font-weight: 600">Fără credite</span><span style="font-size: 14px; line-height: 1.45">Grimoarul nu cunoaște încă acest obiect. Ai nevoie de 1 credit ca să-l aduci în arenă.</span></div>
</div>`;
  const tmpl = `<div style="position: absolute; left: 740px; top: 470px; width: 300px; display: flex; flex-direction: column; gap: 8px; padding: 16px 18px; background: ${C.panel}; border: 1px solid ${C.border}; border-radius: 12px">
<h2 style="margin: 0; font-size: 13px; font-weight: 600; color: ${C.gold}">Șablonul de stil, fix</h2>
<ul style="margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 4px; font-size: 13px; line-height: 1.4">
<li>nivelul 2: contur închis de 1,5 px, volum din două tonuri, textură și umbră</li><li>o singură vedere, trei sferturi, fundal transparent</li><li>culori de noapte, mate; fără lumină proprie</li><li>fără text, mărci, logo-uri, oameni sau personaje cunoscute</li><li>fără element: flăcările și gheața le pune jocul</li></ul></div>`;
  const body = `${propDefs()}${svg}${flowHtml}${tmpl}${right}
${header({ kicker: 'Recuzita · obiect nou', title: 'Un obiect adus pe loc, lângă unul din recuzită', sub: 'Obiectul nou trebuie să arate ca restul recuzitei; dacă nu e gata la finalul ritualului, zboară forma cea mai apropiată.', w: 1000 })}`;
  return board({ title: 'Recuzita · obiect nou', body });
}

export const PAGES_REC = [
  { id: 'recuzita-stil', name: 'Recuzita · stil', boards: [['Recuzita-stil.dc.html', 'Recuzita · stil · trei niveluri de detaliu', stil]] },
  { id: 'recuzita-set', name: 'Recuzita · primul set', boards: [['Recuzita-set-1.dc.html', 'Recuzita · primul set · 1 / 2', () => setBoard(['pizza', 'bolovan', 'paine', 'carte', 'cana'], 1)], ['Recuzita-set-2.dc.html', 'Recuzita · primul set · 2 / 2', () => setBoard(['scaun', 'peste', 'oala', 'potcoava', 'butuc'], 2)]] },
  { id: 'recuzita-lupta', name: 'Recuzita · în luptă', boards: [['Recuzita-lupta.dc.html', 'Recuzita · în luptă · pizza în flăcări', lupta], ['Recuzita-lupta-bucla.dc.html', 'Recuzita · în luptă · buclă vie', luptaBucla]] },
  { id: 'recuzita-nou', name: 'Recuzita · obiect nou', boards: [['Recuzita-obiect-nou.dc.html', 'Recuzita · obiect nou și forma de rezervă', obiectNou]] },
];
