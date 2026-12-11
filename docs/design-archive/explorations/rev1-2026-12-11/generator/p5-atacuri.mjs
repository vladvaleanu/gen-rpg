import { C, DIRS, FIRE, FROST, header, note, label, board, pool, halo } from './lib.mjs';
import { mag, cav } from './figures.mjs';
import { FORMS, IMPACTS, flame } from './vfx.mjs';

const T = (x, y, t, o = {}) => label(x, y, t, { anchor: 'start', ...o });
const num = (x, y, t, col, size = 22) => `<text x="${x}" y="${y}" text-anchor="middle" fill="${col}" font-family="Cinzel, serif" font-size="${size}" font-weight="700" stroke="${C.bg}" stroke-width="${size / 10}" paint-order="stroke">${t}</text>`;

// ----- mini scene geometry (frame 204 x 170, ground y=140) -----
const P = { magCr: [85, 44], magHit: [64, 96], magTop: [50, 30], cavHit: [146, 90], cavTop: [160, 18], cavCast: [112, 56], magFeet: [50, 140], cavFeet: [160, 140] };
const MAG = (pose, s = 'A') => `<g transform="translate(10 24) scale(.4)">${mag(s, pose, { noPool: true })}</g>`;
const CAV = (pose, s = 'A') => `<g transform="translate(116 24) scale(.4)">${cav(s, pose, { noPool: true })}</g>`;
const form = (k, pal, [x, y], left = false, s = 0.3, st = 'A') => left
  ? `<g transform="translate(${x + 182 * s} ${y - 55 * s}) scale(${-s} ${s})">${FORMS[k](st, pal)}</g>`
  : `<g transform="translate(${x - 182 * s} ${y - 55 * s}) scale(${s})">${FORMS[k](st, pal)}</g>`;
const imp = (k, pal, [x, y], ground = false, s = 0.42, st = 'A') => `<g transform="translate(${x - 100 * s} ${ground ? 140 - 100 * s : y - 58 * s}) scale(${s})">${IMPACTS[k](st, pal)}</g>`;
const path = (a, b, col, curve = 0) => `<path d="M${a[0]} ${a[1]} Q${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 - curve} ${b[0]} ${b[1]}" stroke="${col}" stroke-dasharray="2 6" stroke-linecap="round" fill="none" stroke-width="1.6"></path>`;
const domeF = (cx, w = 46, h = 96) => `<path d="M${cx - w} 140 Q${cx - w} ${140 - h} ${cx} ${140 - h - 4} Q${cx + w} ${140 - h} ${cx + w} 140" fill="${FIRE.deep}" fill-opacity=".14" stroke="${FIRE.main}" stroke-width="1.6"></path><ellipse cx="${cx}" cy="${140 - h * 0.35}" rx="${w}" ry="8" fill="none" stroke="${FIRE.main}" stroke-width="1.4"></ellipse>${[[-w, 0], [w * 0.6, 6], [w * 0.2, -7]].map(([dx, dy]) => `<circle cx="${cx + dx}" cy="${140 - h * 0.35 + dy}" r="2.6" fill="${FIRE.core}"></circle>`).join('')}`;
const domeI = (cx, w = 48, h = 100) => `<polygon points="${cx - w},140 ${cx - w},${140 - h * 0.55} ${cx - w * 0.55},${140 - h} ${cx + w * 0.55},${140 - h} ${cx + w},${140 - h * 0.55} ${cx + w},140" fill="${FROST.deep}" fill-opacity=".45" stroke="${FROST.main}" stroke-width="1.6" stroke-linejoin="round"></polygon><path d="M${cx - w} ${140 - h * 0.55} H${cx + w} M${cx - w * 0.55} ${140 - h} L${cx} ${140 - h * 0.55} L${cx + w * 0.55} ${140 - h}" stroke="${FROST.core}" stroke-opacity=".6" fill="none"></path>`;
const ring = (cx, cy, pal, rx = 50) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx * 0.26}" fill="none" stroke="${pal.deep}" stroke-width="5" opacity=".5"></ellipse><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx * 0.26}" fill="none" stroke="${pal.main}" stroke-width="1.6"></ellipse>${[[-rx, 0], [rx * 0.7, rx * 0.18], [rx * 0.3, -rx * 0.24]].map(([dx, dy]) => `<circle cx="${cx + dx}" cy="${cy + dy}" r="3" fill="${pal.core}"></circle>`).join('')}`;
const freeze = `<rect x="3" y="3" width="198" height="164" rx="10" fill="none" stroke="${C.text}" stroke-opacity=".35" stroke-dasharray="6 6"></rect>`;
const frostHands = (x, y) => [[-5, -0.5, 10], [0, 0, 13], [5, 0.5, 9]].map(([dx, a, h]) => `<g transform="translate(${x + dx} ${y}) rotate(${a * 57})"><polygon points="-2,0 -2,${-h + 2} 0,${-h} 2,${-h + 2} 2,0" fill="${FROST.main}"></polygon></g>`).join('');

function frame(x, y, parts, i) {
  return `<g transform="translate(${x} ${y})"><defs><clipPath id="kf${x}-${y}"><rect width="204" height="170" rx="10"></rect></clipPath></defs><rect width="204" height="170" rx="10" fill="${C.sky}" stroke="${C.border}"></rect><g clip-path="url(#kf${x}-${y})"><line x1="0" y1="140" x2="204" y2="140" stroke="#2A2433"></line>${parts}</g></g>`;
}

const chipR = (t, col = C.text) => `<span style="display: inline-block; padding: 3px 8px; background: ${C.raised}; border-radius: 6px; font-size: 12px; font-weight: 500; color: ${col}">${t}</span>`;

// strip: info + 5 keyframes
function strip(y, a) {
  const pal = a.el === 'F' ? FIRE : FROST;
  const frames = a.frames.map(([t, cap, parts], i) => {
    const x = 324 + i * 214;
    return `${frame(x, y, parts, i)}${T(x, y + 190, t, { size: 12, color: C.text, family: 'JetBrains Mono, monospace' })}${T(x, y + 207, cap, { size: 12 })}`;
  }).join('');
  const info = `<div style="position: absolute; left: 48px; top: ${y}px; width: 256px; display: flex; flex-direction: column; gap: 8px">
<h2 style="margin: 0; font-family: Cinzel, serif; font-size: 20px; line-height: 1.2; font-weight: 700; color: ${pal.core}">${a.name}</h2>
${a.quote ? `<p style="margin: 0; font-size: 13px; line-height: 1.4; color: ${C.muted}">„${a.quote}”</p>` : ''}
<div style="display: flex; flex-wrap: wrap; gap: 6px">${a.runes.map((r) => chipR(r, r === 'Foc' ? FIRE.main : r === 'Ger' ? FROST.main : C.text)).join('')}</div>
<p style="margin: 0; font-size: 13px; line-height: 1.4; color: ${C.text}">${a.result}</p>
<p style="margin: 0; font-size: 12px; line-height: 1.4; color: ${C.muted}">${a.layers}</p>
</div>`;
  return { svg: frames, html: info };
}

const A_MAG = [
  { name: 'Minge de foc', el: 'F', runes: ['Proiectil', 'Foc'], result: '20 damage · 2 mană · reîncărcare 1', layers: 'Sferă · dreaptă rapidă · inel de șoc (fără Explozie)', frames: [
    ['0–240 ms', 'Lansare: cristalul pulsează', MAG('cast') + CAV('idle') + halo(...P.magCr, 22, 'F') + form('sfera', FIRE, [96, 48], false, 0.22)],
    ['240–840 ms', 'Zbor, dreaptă rapidă', MAG('cast') + CAV('idle') + path(P.magCr, P.cavHit, FIRE.main) + pool(118, 140, 34, 'F', 'A', true) + form('sfera', FIRE, [122, 70], false, 0.26)],
    ['840–900 ms', 'Contact: oprire 60 ms', MAG('cast') + CAV('idle') + form('sfera', FIRE, [146, 88], false, 0.26) + freeze],
    ['900–1140 ms', 'Inel de șoc, recul, flash', MAG('idle') + CAV('hit') + imp('inel', FIRE, P.cavHit, true)],
    ['910–1810 ms', 'Cifra urcă și se stinge', MAG('idle') + CAV('idle') + num(160, 32, '−20', FIRE.core)],
  ] },
  { name: 'Scut de cenușă', el: 'F', runes: ['Orbită', 'Foc', 'Scut'], result: '8 damage · scut 25 pe tine · 3 mană', layers: 'Inel orbital · spirală · scut vizibil pe tine', frames: [
    ['faza 1 · apărare', 'Inelul se formează în jurul tău', MAG('cast') + CAV('idle') + ring(50, 100, FIRE)],
    ['faza 1 · apărare', 'Scutul de foc: 10 + 15 = 25', MAG('idle') + CAV('idle') + domeF(50)],
    ['faza 2 · atac', 'Un cărbune pleacă din inel', MAG('idle') + CAV('idle') + domeF(50) + path([96, 104], P.cavHit, FIRE.main, 30) + form('sfera', FIRE, [124, 82], false, 0.16)],
    ['900–1140 ms', 'Inel de șoc mic, −8', MAG('idle') + CAV('hit') + domeF(50) + imp('inel', FIRE, P.cavHit, true, 0.3) + num(160, 32, '−8', FIRE.core)],
    ['până la finalul turei următoare', 'Scutul rămâne pe tine', MAG('idle') + CAV('idle') + domeF(50) + ring(50, 104, FIRE, 46)],
  ] },
  { name: 'Flacără lentă', el: 'F', runes: ['Puls', 'Foc'], result: '24 damage în tura următoare · 2 mană', layers: 'Sferă, apoi coloană · întârziată · inel de șoc', frames: [
    ['tura 1 · lansare', 'Sfera urcă deasupra ta', MAG('cast') + CAV('idle') + halo(...P.magCr, 20, 'F') + `<g transform="translate(70 4) scale(.5)">${FORMS.sfera('A', FIRE).replace(/<path[^>]*><\/path>/, '')}</g>`],
    ['tura 1 · final', 'Puls în așteptare: adversarul îl vede', MAG('idle') + CAV('idle') + `<g transform="translate(-18 -16) scale(.5)">${FORMS.sfera('A', FIRE).replace(/<path[^>]*><\/path>/, '')}</g><ellipse cx="50" cy="12" rx="20" ry="5" fill="none" stroke="${FIRE.main}" stroke-dasharray="3 4"></ellipse>`],
    ['tura 2 · faza de atac', 'Pulsurile lovesc primele', MAG('idle') + CAV('idle') + `<g transform="translate(118 -4) scale(.42 1.1)">${FORMS.coloana('A', FIRE)}</g>`],
    ['impact 300 ms', 'Inel de șoc, recul', MAG('idle') + CAV('hit') + imp('inel', FIRE, P.cavHit, true)],
    ['cifra', '−24, apoi vrăjile noi', MAG('idle') + CAV('idle') + num(160, 32, '−24', FIRE.core)],
  ] },
];

const A_CAV = [
  { name: 'Lovitură de gheață', el: 'I', runes: ['Proiectil', 'Ger'], result: '20 damage · 2 mană · reîncărcare 1', layers: 'Lance · dreaptă rapidă · îngheț (fără Explozie)', frames: [
    ['0–240 ms', 'Lansare: muchia sabiei se aprinde', MAG('idle') + CAV('cast') + halo(114, 58, 22, 'I')],
    ['240–840 ms', 'Zbor, dreaptă rapidă', MAG('idle') + CAV('cast') + path([108, 52], P.magHit, FROST.main) + pool(84, 140, 34, 'I', 'A', true) + form('lance', FROST, [82, 76], true, 0.3)],
    ['840–900 ms', 'Contact: oprire 60 ms', MAG('idle') + CAV('cast') + form('lance', FROST, [66, 92], true, 0.3) + freeze],
    ['900–1140 ms', 'Îngheț pe țintă, recul', MAG('hit') + CAV('idle') + imp('inghet', FROST, P.magHit, true, 0.5)],
    ['910–1810 ms', 'Cifra urcă și se stinge', MAG('idle') + CAV('idle') + num(50, 30, '−20', FROST.core)],
  ] },
  { name: 'Zid de brumă', el: 'I', runes: ['Orbită', 'Ger', 'Scut'], result: '8 damage · scut de gheață 25 · 3 mană', layers: 'Inel orbital · lentă cu accelerare · scut de gheață pe tine', frames: [
    ['faza 1 · apărare', 'Inelul de cioburi se formează', MAG('idle') + CAV('cast') + ring(160, 100, FROST)],
    ['faza 1 · apărare', 'Scutul de gheață: stinge arsura', MAG('idle') + CAV('idle') + domeI(158, 40, 100)],
    ['faza 2 · atac', 'Un ciob pleacă spre țintă', MAG('idle') + CAV('idle') + domeI(158, 40, 100) + path([110, 100], P.magHit, FROST.main, 24) + form('cioburi', FROST, [86, 88], true, 0.22)],
    ['900–1140 ms', 'Spargere în cioburi, −8', MAG('hit') + CAV('idle') + domeI(158, 40, 100) + imp('cioburi', FROST, P.magHit, false, 0.3) + num(50, 30, '−8', FROST.core)],
    ['până la finalul turei următoare', 'Scutul de gheață rămâne', MAG('idle') + CAV('idle') + domeI(158, 40, 100)],
  ] },
  { name: 'Lamă rece', el: 'I', runes: ['Val', 'Ger', 'Străpungere'], result: '16 damage, ignoră scutul · 3 mană', layers: 'Val · lentă cu accelerare · spargere în cioburi · trece prin scut', frames: [
    ['0–300 ms', 'Lansare: sabia mătură', MAG('idle') + domeF(50) + CAV('cast') + halo(114, 58, 22, 'I')],
    ['300–1000 ms', 'Valul accelerează', MAG('idle') + domeF(50) + CAV('cast') + `<g transform="translate(140 52) scale(-.36 .7)">${FORMS.val('A', FROST)}</g>`],
    ['contact', 'Trece prin scutul de foc', MAG('idle') + domeF(50) + `<path d="M96 60 L100 96 M92 104 L98 136" stroke="${C.bg}" stroke-width="5"></path>` + CAV('idle') + `<g transform="translate(118 52) scale(-.36 .7)">${FORMS.val('A', FROST)}</g>`],
    ['impact 300 ms', 'Spargere în cioburi pe țintă', MAG('hit') + domeF(50) + CAV('idle') + imp('cioburi', FROST, P.magHit, false, 0.36)],
    ['cifra', '−16; scutul rămâne neatins', MAG('idle') + domeF(50) + CAV('idle') + num(50, 30, '−16', FROST.core)],
  ] },
];

const A_EX = [
  { name: 'Lance de foc', el: 'F', quote: 'Lance de foc care erupe în lavă', runes: ['Proiectil', 'Foc', 'Explozie', 'Bazin'], result: '26 damage, apoi 4 pe tură, 3 ture · 4 mană', layers: '„erupe”: erupție din pământ; „în lavă”: bazin persistent', frames: [
    ['0–240 ms', 'Lansare', MAG('cast') + CAV('idle') + halo(...P.magCr, 22, 'F')],
    ['240–840 ms', 'Lancea, dreaptă rapidă', MAG('cast') + CAV('idle') + path(P.magCr, P.cavHit, FIRE.main) + pool(118, 140, 34, 'F', 'A', true) + form('lance', FIRE, [124, 72], false, 0.3)],
    ['840–900 ms', 'Contact: oprire 60 ms', MAG('cast') + CAV('idle') + form('lance', FIRE, [146, 88], false, 0.3) + freeze],
    ['900–1140 ms', 'Erupție din pământ, −26', MAG('idle') + CAV('hit') + imp('eruptie', FIRE, P.cavFeet, true, 0.5) + num(118, 32, '−26', FIRE.core)],
    ['final de tură', 'Bazinul rămâne: 4 pe tură, 3 ture', MAG('idle') + imp('bazin', FIRE, P.cavFeet, true, 0.6) + CAV('idle')],
  ] },
  { name: 'Ploaie de cioburi', el: 'I', quote: 'Ploaie de cioburi de gheață', runes: ['Proiectil', 'Ger', 'Rafală'], result: '20 + 8 damage, două lovituri · 3 mană', layers: '„ploaie de” cheamă Rafala: a doua lovitură se vede separat', frames: [
    ['0–240 ms', 'Lansare', MAG('idle') + CAV('cast') + halo(114, 58, 22, 'I')],
    ['240–840 ms', 'Șuvoi de cioburi, în arc', MAG('idle') + CAV('cast') + path([108, 52], P.magHit, FROST.main, 50) + `<g transform="translate(118 10) scale(-.3 .3) rotate(-20)">${FORMS.cioburi('A', FROST)}</g>`],
    ['prima lovitură', 'Spargere în cioburi, −20', MAG('hit') + CAV('idle') + imp('cioburi', FROST, P.magHit, false, 0.36) + num(50, 30, '−20', FROST.core)],
    ['a doua lovitură', 'Rafala: încă un impact, −8', MAG('hit') + CAV('idle') + imp('cioburi', FROST, [58, 112], false, 0.24) + num(84, 46, '−8', FROST.core, 18)],
    ['final', 'Scutul ar absorbi fiecare lovitură separat', MAG('idle') + CAV('idle')],
  ] },
  { name: 'Val de brumă', el: 'I', quote: 'Val de brumă care trece prin armură și îi amorțește mâinile', runes: ['Val', 'Ger', 'Străpungere', 'Încetinire'], result: '16 damage, ignoră scutul, −1 mană în tura următoare · 4 mană', layers: '„trece prin armură” cheamă Străpungerea; „îi amorțește mâinile”, Încetinirea', frames: [
    ['0–300 ms', 'Lansare', MAG('idle') + domeF(50) + CAV('cast') + halo(114, 58, 22, 'I')],
    ['300–1000 ms', 'Valul de brumă', MAG('idle') + domeF(50) + CAV('cast') + `<g transform="translate(140 52) scale(-.36 .7)">${FORMS.val('A', FROST)}</g>`],
    ['contact', 'Trece prin scut', MAG('idle') + domeF(50) + `<path d="M96 60 L100 96 M92 104 L98 136" stroke="${C.bg}" stroke-width="5"></path>` + CAV('idle') + `<g transform="translate(118 52) scale(-.36 .7)">${FORMS.val('A', FROST)}</g>`],
    ['impact', '−16, scutul nu contează', MAG('hit') + domeF(50) + CAV('idle') + imp('cioburi', FROST, P.magHit, false, 0.32) + num(50, 30, '−16', FROST.core)],
    ['tura următoare', 'Brumă pe mâini: −1 mană', MAG('idle') + CAV('idle') + frostHands(68, 106) + frostHands(56, 112)],
  ] },
];

function sheet(list, title, sub, kicker) {
  const s = list.map((a, i) => strip(160 + i * 244, a));
  const body = `<svg width="1440" height="900" viewBox="0 0 1440 900" aria-hidden="true" style="position: absolute; inset: 0">${s.map((x) => x.svg).join('')}</svg>
${s.map((x) => x.html).join('\n')}
${header({ kicker, title, sub, w: 1340 })}`;
  return board({ title: `Atacuri · ${title}`, body });
}

// ----- pizza -----
function pizza() {
  const a = { name: 'Sferă de jar', el: 'F', runes: ['Proiectil', 'Foc'], result: '20 damage · 2 mană', layers: 'Sferă · dreaptă rapidă · inel de șoc. Pizza nu apare nicăieri în scenă.', frames: [
    ['0–240 ms', 'Lansare', MAG('cast') + CAV('idle') + halo(...P.magCr, 22, 'F')],
    ['240–840 ms', 'O sferă de foc, nu o pizza', MAG('cast') + CAV('idle') + path(P.magCr, P.cavHit, FIRE.main) + pool(118, 140, 34, 'F', 'A', true) + form('sfera', FIRE, [122, 70], false, 0.26)],
    ['840–900 ms', 'Contact: oprire 60 ms', MAG('cast') + CAV('idle') + form('sfera', FIRE, [146, 88], false, 0.26) + freeze],
    ['900–1140 ms', 'Inel de șoc, recul', MAG('idle') + CAV('hit') + imp('inel', FIRE, P.cavHit, true)],
    ['cifra', '−20, ca orice proiectil', MAG('idle') + CAV('idle') + num(160, 32, '−20', FIRE.core)],
  ] };
  const s = strip(486, a);
  const card = (x, w, title, inner) => `<section style="position: absolute; left: ${x}px; top: 160px; width: ${w}px; box-sizing: border-box; padding: 18px 20px; display: flex; flex-direction: column; gap: 10px; background: ${C.panel}; border: 1px solid ${C.border}; border-radius: 14px"><h2 style="margin: 0; font-size: 13px; font-weight: 600; color: ${C.gold}">${title}</h2>${inner}</section>`;
  const author = card(48, 520, 'Ce vede autorul, în Grimoar', `<p style="margin: 0; padding: 12px 14px; background: ${C.bg}; border: 1px solid ${C.borderS}; border-radius: 10px; font-size: 16px; line-height: 1.5; color: ${C.text}">Aruncă cu o pizza în flăcări în ochiul adversarului</p>
<div style="display: grid; grid-template-columns: 150px 1fr; gap: 6px 12px; font-size: 13px; line-height: 1.4"><span style="color: ${FIRE.core}">„Aruncă”</span><span>→ Proiectil</span><span style="color: ${C.muted}">clasa</span><span>→ Foc (implicit)</span><span style="color: ${FIRE.core}">„în flăcări”</span><span style="color: ${C.muted}">descrie obiectul: cheamă doar Focul</span><span style="color: ${FIRE.core}">„în ochiul”</span><span style="color: ${C.muted}">precizia nu cheamă nicio rună</span></div>
<p style="margin: 0; font-size: 13px; line-height: 1.4; color: ${C.muted}">Numele propus nu e din lume, deci se folosește generatorul de rezervă: <span style="font-family: Cinzel, serif; font-weight: 700; color: ${FIRE.core}">Sferă de jar</span>.</p>`);
  const opp = card(600, 380, 'Ce vede adversarul', `<div style="display: flex; flex-direction: column; gap: 8px; padding: 12px 14px; background: ${C.raised}; border-radius: 10px"><span style="font-family: Cinzel, serif; font-size: 16px; font-weight: 600; color: ${FIRE.core}">Sferă de jar</span><div style="display: flex; gap: 6px">${chipR('Proiectil')}${chipR('Foc', FIRE.main)}</div><span style="font-size: 13px; color: ${C.text}">Te lovește pentru 20.</span></div>
<p style="margin: 0; font-size: 13px; line-height: 1.4; color: ${C.muted}">Numele și runele, niciodată textul. Gluma rămâne a autorului; aspectul rămâne în lume.</p>`);
  const body = `<svg width="1440" height="900" viewBox="0 0 1440 900" aria-hidden="true" style="position: absolute; inset: 0">${s.svg}</svg>
${s.html}
${author}${opp}
${note({ x: 1012, y: 160, w: 388, title: 'Regula', items: [
    ['Obiectele din afara lumii sunt decor', 'O pizza, un telefon sau un pistol se interpretează normal, de regulă ca Proiectil. Puterea vine doar din efectele descrise.'],
    ['Aspectul urmează runele', 'Proiectil fără Explozie: sferă, lance sau cioburi; impact inel de șoc sau cioburi. Biblioteca nu are pizza și nici nu primește.'],
  ] })}
${header({ kicker: 'Atacuri · exemplu din DESIGN.md', title: 'Pizza în flăcări devine sferă de jar', sub: '„Aruncă cu o pizza în flăcări în ochiul adversarului” (Mag): Proiectil + Foc, 20 damage, 2 mană, nume de rezervă.', w: 1340 })}`;
  return board({ title: 'Atacuri · pizza în flăcări', body });
}

// ----- same attack, three directions -----
function treiDirectii() {
  const big = (d) => {
    const fig = `<g transform="translate(10 24) scale(.4)">${mag(d, 'idle', { noPool: true })}</g><g transform="translate(116 24) scale(.4)">${cav(d, 'hit', { noPool: true })}</g>`;
    const light = pool(160, 140, 60, 'F', d, true);
    return `<rect width="204" height="170" rx="10" fill="${d === 'C' ? '#07060B' : C.sky}"></rect><line x1="0" y1="140" x2="204" y2="140" stroke="${d === 'B' ? C.muted : '#2A2433'}" stroke-opacity="${d === 'B' ? 0.5 : 1}"></line>${light}${imp('bazin', FIRE, P.cavFeet, true, 0.6, d)}${fig}${imp('eruptie', FIRE, P.cavFeet, true, 0.5, d)}${num(118, 32, '−26', FIRE.core)}`;
  };
  const N = {
    A: 'Erupția și bazinul se citesc separat; cifra stă deasupra, fără să lupte cu efectul.',
    B: 'Erupția devine desen cu peniță; bazinul hașurat e clar, dar efectul pare mai puțin cald.',
    C: 'Erupția luminează tot: ținta apare doar prin contur. Cel mai dramatic, cel mai greu de citit.',
  };
  const cols = ['A', 'B', 'C'].map((d, i) => {
    const x = 48 + i * 452;
    return { svg: `<g transform="translate(${x} 170) scale(2.1)"><defs><clipPath id="td${d}"><rect width="204" height="170" rx="10"></rect></clipPath></defs><g clip-path="url(#td${d})">${big(d)}</g></g>`,
      html: `<div style="position: absolute; left: ${x}px; top: 540px; width: 428px; display: flex; flex-direction: column; gap: 6px"><h2 style="margin: 0; font-family: Cinzel, serif; font-size: 18px; font-weight: 700">${DIRS[d].short}</h2><p style="margin: 0; font-size: 14px; line-height: 1.45; color: ${C.text}">${N[d]}</p></div>` };
  });
  const body = `<svg width="1440" height="900" viewBox="0 0 1440 900" aria-hidden="true" style="position: absolute; inset: 0">${cols.map((c) => c.svg).join('')}</svg>
${cols.map((c) => c.html).join('\n')}
${note({ x: 48, y: 660, w: 1344, title: 'Ce rămâne la fel în toate trei', items: [
    ['Mecanica și ritmul', 'Aceleași rune, aceiași timpi, aceeași ordine: Explozia cheamă erupția, Bazinul lasă balta. Direcția schimbă doar desenul.'],
  ] })}
${header({ kicker: 'Atacuri · comparație', title: 'Lance de foc care erupe în lavă, în trei direcții', sub: 'Cadrul de impact, la 900 ms: erupție din pământ, bazinul care începe, ținta lovită, cifra.', w: 1340 })}`;
  return board({ title: 'Atacuri · aceeași vrajă în trei direcții', body });
}

export const PAGE = {
  id: 'atacuri', name: 'Atacuri', boards: [
    ['Atacuri-mag.dc.html', 'Atacuri · abilitățile Magului', () => sheet(A_MAG, 'Abilitățile Magului de Cenușă', 'Cadre-cheie, desenate în direcția A. Lumina de pe sol vine din document, comună tuturor direcțiilor.', 'Atacuri · fișe de cadre-cheie')],
    ['Atacuri-cavaler.dc.html', 'Atacuri · abilitățile Cavalerului', () => sheet(A_CAV, 'Abilitățile Cavalerului de Ger', 'Cavalerul aruncă de la dreapta spre stânga. Lamă rece trece prin scutul de foc al Magului.', 'Atacuri · fișe de cadre-cheie')],
    ['Atacuri-exemple.dc.html', 'Atacuri · exemplele din document', () => sheet(A_EX, 'Exemplele din DESIGN.md', 'Fiecare rună are o urmă vizibilă: nicio mecanică fără imagine, nicio imagine fără mecanică.', 'Atacuri · fișe de cadre-cheie')],
    ['Atacuri-pizza.dc.html', 'Atacuri · pizza în flăcări', pizza],
    ['Atacuri-directii.dc.html', 'Atacuri · aceeași vrajă în trei direcții', treiDirectii],
  ],
};
