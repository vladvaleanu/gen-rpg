import { C, FIRE, FROST, label, board, pool } from './lib.mjs';
import { rig } from './rig.mjs';
import { FORMS } from './vfx.mjs';
import { rng, row, arcPts, bandPath, hoodPath, DUEL_LIGHT } from './crowd.mjs';

const T = (x, y, t, o = {}) => label(x, y, t, { anchor: 'start', ...o });

function hud() {
  const box = (x, y, w, h, t) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="none" stroke="${C.muted}" stroke-opacity=".55" stroke-dasharray="6 6"></rect>${T(x + 14, y + 24, t, { size: 12 })}`;
  return `${box(24, 24, 430, 92, 'NamePlate · tu')}${box(570, 24, 300, 70, 'TurnTimer')}${box(986, 24, 430, 92, 'NamePlate · adversarul')}`;
}

// duel in front of the tribunes: Mag casts a fireball, the light reaches the crowd
function duel() {
  return `<rect y="540" width="1440" height="360" fill="#13101A"></rect>
<ellipse cx="720" cy="590" rx="600" ry="74" fill="#1E1A28" stroke="#3A3145" stroke-width="2"></ellipse>
<ellipse cx="720" cy="590" rx="470" ry="54" fill="none" stroke="${C.borderS}" stroke-opacity=".5" stroke-width="2" stroke-dasharray="2 14"></ellipse>
${pool(720, 590, 160, 'F', 'A', true)}
<g transform="translate(262 294)">${rig('mag', 'A', 'cast', { pool: true, rim: true })}</g>
<g transform="translate(970 294)">${rig('cav', 'A', 'idle', { pool: true, rim: true, rimLight: 'FL' })}</g>
<g transform="translate(${720 - 182 * 0.5} ${380 - 55 * 0.5}) scale(.5)">${FORMS.sfera('A', FIRE)}</g>`;
}
const sky = `<rect width="1440" height="900" fill="${C.sky}"></rect><circle cx="1180" cy="168" r="110" fill="#E9E1CF" opacity=".04"></circle><circle cx="1180" cy="168" r="40" fill="#E9E1CF" opacity=".8"></circle>`;

function v1() {
  const r = rng(11);
  const tiers = [4, 3, 2, 1, 0].map((k) => {
    const a = 820 + k * 70, b = 150 + k * 48, s = 1 - k * 0.09;
    const pts = arcPts(720, 610, a, b, -20, 1460, 24 * s, s, r, 14).map(([x, y, ss]) => [x, y + 6, ss]);
    return `<ellipse cx="720" cy="610" rx="${a}" ry="${b}" fill="${['#211C2B', '#1E1A28', '#1B1725', '#191522', '#16131F'][k]}" stroke="#2A2433" stroke-width="2"></ellipse>${row(pts, { fill: ['#262033', '#241E30', '#221C2D', '#201A2A', '#1E1827'][k], sources: DUEL_LIGHT(), faces: k < 2 })}`;
  }).join('');
  return `${sky}${tiers}${duel()}`;
}

function v2() {
  const r = rng(23);
  const xs = [150, 380, 610, 830, 1060, 1290];
  const arches = xs.map((cx) => {
    const back = Array.from({ length: 5 }, (_, i) => [cx - 52 + i * 26 + (r() - 0.5) * 4, 484, 0.72]);
    const front = Array.from({ length: 4 }, (_, i) => [cx - 40 + i * 27 + (r() - 0.5) * 4, 532, 0.9]);
    return `<path d="M${cx - 76} 540 L${cx - 76} 430 A76 76 0 0 1 ${cx + 76} 430 L${cx + 76} 540 Z" fill="#0A0910"></path>${row(back, { fill: '#1E1A28', sources: DUEL_LIGHT() })}${row(front, { fill: '#241E30', sources: DUEL_LIGHT(), faces: true })}<path d="M${cx - 76} 540 L${cx - 76} 430 A76 76 0 0 1 ${cx + 76} 430 L${cx + 76} 540" fill="none" stroke="#2E2839" stroke-width="3"></path>`;
  }).join('');
  return `${sky}<polygon points="0,420 160,340 330,400 520,330 720,390 920,320 1120,380 1300,330 1440,370 1440,420" fill="#16131F"></polygon>
<rect x="0" y="330" width="1440" height="220" fill="#1B1726"></rect><rect x="0" y="326" width="1440" height="8" fill="#26202F"></rect>
${arches}${duel()}`;
}

function v3() {
  const r = rng(37);
  const rows = [3, 2, 1, 0].map((k) => {
    const a = 820 + k * 70, b = 150 + k * 48, s = 1 - k * 0.09;
    const pts = arcPts(720, 610, a, b, -20, 1460, 15 * s, s, r).map(([x, y, ss]) => [x, y + 6, ss]);
    const d = bandPath(pts);
    return `<path d="${d}" fill="none" stroke="url(#v3edge)" stroke-width="3"></path><path d="${d}" fill="#08070B"></path><rect x="0" y="${610 - b + 5}" width="1440" height="${b}" fill="#08070B"></rect>`;
  }).join('');
  const grad = `<defs><linearGradient id="v3edge" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1440" y2="0"><stop offset="0" stop-color="${FIRE.main}" stop-opacity="0"></stop><stop offset=".2" stop-color="${FIRE.main}" stop-opacity=".55"></stop><stop offset=".5" stop-color="${FIRE.core}" stop-opacity="1"></stop><stop offset=".64" stop-color="${FIRE.main}" stop-opacity=".35"></stop><stop offset=".74" stop-color="${FROST.main}" stop-opacity=".6"></stop><stop offset="1" stop-color="${FROST.main}" stop-opacity="0"></stop></linearGradient></defs>`;
  return `${sky}<rect x="0" y="230" width="1440" height="320" fill="#1B1726"></rect><rect x="0" y="226" width="1440" height="6" fill="#26202F"></rect>${grad}${rows}${duel()}`;
}

const VARIANTS = {
  1: { name: 'Treptele cercului', scene: v1, items: [
    ['Lizibilitate', 'Tribunele umplu fundalul, dar rămân mate; se aprind doar rândurile de lângă vrajă, deci privirea rămâne pe duel.'],
    ['60 fps', '5 rânduri, aproape 250 de spectatori, desenați o dată în 5 texturi. Lumina: 2–3 sprite-uri aditive, mascate de rânduri. Reacțiile mută rânduri, nu oameni.'],
    ['Anti-slop', 'Siluete identice, fără fețe, fără steaguri, fără lumini proprii. Mulțimea e o masă, nu o colecție de personaje.'],
    ['Favoarea', 'Rândurile din față reacționează primele; ovația urcă din față spre spate.'],
  ] },
  2: { name: 'Balcoanele de piatră', scene: v2, items: [
    ['Lizibilitate', 'Zidul cu arcade încadrează duelul și lasă cerul liber; publicul e puțin și grupat, nu concurează cu personajele.'],
    ['60 fps', 'Cel mai puțin desen (aproape 55 de spectatori), dar fiecare arcadă e un grup separat: 6 grupuri de animat și de luminat.'],
    ['Anti-slop', 'Arhitectura poate aluneca spre decor de castel; arcadele rămân simple, fără ornamente și fără drapele.'],
    ['Favoarea', 'Arcadele pot reacționa separat: întâi cele de lângă vraja care a adus favoarea.'],
  ] },
  3: { name: 'Zidul de umbre', scene: v3, items: [
    ['Lizibilitate', 'Publicul e o singură masă întunecată; se vede doar conturul aprins de vrajă. Cel mai liniștit fundal.'],
    ['60 fps', 'Cel mai ieftin: o formă pe rând (4 în total) și un gradient de lumină pe contur. Reacția mută conturul.'],
    ['Anti-slop', 'Nimic de citit în afară de lumină. Riscul: fără mișcare, publicul pare un munte.'],
    ['Favoarea', 'Reacțiile se văd doar ca mișcare a conturului; ovația trebuie să ridice clar linia.'],
  ] },
};

function tribune(n) {
  const V = VARIANTS[n];
  const dock = `<section style="position: absolute; left: 24px; top: 628px; width: 1392px; height: 248px; box-sizing: border-box; padding: 18px 22px; display: flex; flex-direction: column; gap: 12px; background: rgba(21,17,29,.9); border: 1px dashed rgba(166,156,184,.55); border-radius: 16px">
<div style="display: flex; justify-content: space-between; align-items: baseline; gap: 16px"><h1 style="margin: 0; font-family: Cinzel, serif; font-size: 24px; font-weight: 700; color: ${C.text}">Tribune ${n} · ${V.name}</h1><span style="font-size: 12px; color: ${C.muted}">Lumina vine doar din duel: mingea de foc, cristalul Magului, muchia sabiei.</span></div>
<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 20px">${V.items.map(([l, t]) => `<div style="display: flex; flex-direction: column; gap: 4px"><h3 style="margin: 0; font-size: 13px; font-weight: 600; color: ${C.gold}">${l}</h3><p style="margin: 0; font-size: 14px; line-height: 1.45; color: ${C.text}">${t}</p></div>`).join('')}</div>
</section>`;
  const body = `<svg width="1440" height="900" viewBox="0 0 1440 900" aria-hidden="true" style="position: absolute; inset: 0">${V.scene()}${hud()}</svg>
${dock}`;
  return board({ title: `Publicul · ${V.name}`, body });
}

// ---------- reactions: four live loops + reduced motion ----------
const REACT = [
  { id: 'li', name: 'Liniște', when: 'Tura n-a schimbat favoarea: Pas, vrăji deja văzute.', line: '„Tribunele tac. Magul trece tura.”' },
  { id: 'mu', name: 'Murmur', when: 'Favoarea scade: aceeași vrajă, a treia oară în meci.', line: '„Un murmur prin tribune: aceeași vrajă, a treia oară.”' },
  { id: 'ov', name: 'Ovație', when: 'Favoarea crește cu 1: improvizație, vrajă nouă, foc contra gheață.', line: '„Publicul aplaudă improvizația Cavalerului.”' },
  { id: 'ri', name: 'Se ridică', when: 'Favoarea crește cu 2 într-o tură sau ajunge la 5 / 5.', line: '„Tribunele se ridică pentru Magul de Cenușă.”' },
];
function crowdCell(x0, y0, w, h, id, opts = {}) {
  const r = rng(5);
  const src = [{ x: x0 + w * 0.35, y: y0 + h + 20, p: FIRE, R: 330, k: 1 }, { x: x0 + w - 20, y: y0 + h + 20, p: FROST, R: 220, k: 0.8 }];
  const rows = (opts.static ? [[0.7, 62], [0.85, 106], [1, 156]] : [[0.7, 96], [0.85, 146], [1, 204]]).map(([s, by], k) => {
    const pts = [];
    for (let x = x0 + 14; x < x0 + w - 8; x += 24 * s) pts.push([x + (r() - 0.5) * 5, y0 + by + (r() - 0.5) * 2, s * (0.94 + r() * 0.12)]);
    const raised = opts.static === 'ri';
    const arms = id === 'ov' || opts.static === 'ov';
    return `<g${raised ? ` transform="translate(0 -9)"` : ''}>${row(pts, { fill: ['#2A2433', '#302839', '#362D40'][k], sources: src, faces: k === 2, arms, armsEvery: 2, cls: opts.static ? '' : `${id}${k} ` })}</g>`;
  }).join('');
  return `<defs><clipPath id="cc${id}${opts.static ? 's' : ''}"><rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="12"></rect></clipPath></defs><rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="12" fill="${C.sky}" stroke="${C.border}"></rect><g clip-path="url(#cc${id}${opts.static ? 's' : ''})">${rows}${pool(x0 + w * 0.35, y0 + h + 6, 150, 'F', 'A', true)}</g>`;
}
function reactii() {
  const cells = REACT.map((R, i) => {
    const x = 48 + i * 340;
    return `${crowdCell(x, 160, 320, 250, R.id)}${T(x, 436, R.name, { size: 16, color: C.text, weight: 700, family: 'Cinzel, serif' })}`;
  }).join('');
  const reduced = REACT.map((R, i) => {
    const x = 48 + i * 340;
    return `${crowdCell(x, 640, 320, 170, R.id, { static: R.id })}`;
  }).join('');
  const texts = REACT.map((R, i) => `<div style="position: absolute; left: ${48 + i * 340}px; top: 446px; width: 320px; display: flex; flex-direction: column; gap: 6px"><p style="margin: 0; font-size: 13px; line-height: 1.4; color: ${C.muted}">${R.when}</p><p style="margin: 0; font-size: 14px; line-height: 1.4; color: ${C.text}">Crainicul: ${R.line}</p></div>`).join('');
  const css = `.li0,.li1,.li2{animation:pli 4s ease-in-out infinite alternate}
.mu0{animation:pmu 1.1s ease-in-out infinite alternate}.mu1{animation:pmu 1.3s .2s ease-in-out infinite alternate-reverse}.mu2{animation:pmu 1.2s .4s ease-in-out infinite alternate}
.ov0{animation:pov 1.1s .24s ease-out infinite}.ov1{animation:pov 1.1s .12s ease-out infinite}.ov2{animation:pov 1.1s ease-out infinite}
.ov0arms,.ov1arms,.ov2arms{animation:parm 1.1s ease-out infinite}
.ri0{animation:pri 3s .3s ease-in-out infinite}.ri1{animation:pri 3s .15s ease-in-out infinite}.ri2{animation:pri 3s ease-in-out infinite}
@keyframes pli{from{transform:translateY(0)}to{transform:translateY(1px)}}
@keyframes pmu{from{transform:translateX(-1.5px)}to{transform:translateX(1.5px)}}
@keyframes pov{0%,100%{transform:translateY(0)}30%{transform:translateY(-5px)}60%{transform:translateY(0)}}
@keyframes parm{0%,100%{opacity:.35}30%{opacity:1}}
@keyframes pri{0%,8%{transform:translateY(0)}28%,82%{transform:translateY(-9px)}100%{transform:translateY(0)}}
@media (prefers-reduced-motion: reduce){[class^="li"],[class^="mu"],[class^="ov"],[class^="ri"]{animation:none !important}}`;
  const body = `<svg width="1440" height="900" viewBox="0 0 1440 900" aria-hidden="true" style="position: absolute; inset: 0">${cells}${T(48, 626, 'Mișcare redusă: aceleași stări, fără deplasare', { size: 13, color: C.gold, weight: 600 })}${reduced}</svg>
${texts}
<p style="position: absolute; left: 48px; top: 830px; width: 1344px; margin: 0; font-size: 14px; line-height: 1.45; color: ${C.text}">Reacția vine după tură, din favoarea calculată de motor; publicul nu schimbă rezultatul. În PixiJS fiecare rând e o textură: reacția mută rânduri întregi, cu întârzieri de 120 ms între ele, iar brațele ridicate sunt o a doua textură pe rând.</p>
<header style="position: absolute; left: 48px; top: 36px; width: 1340px; display: flex; flex-direction: column; gap: 6px"><p style="margin: 0; font-size: 13px; font-weight: 500; color: ${C.muted}">Publicul arenei · bucle vii</p><h1 style="margin: 0; font-family: Cinzel, serif; font-size: 32px; line-height: 1.1; font-weight: 700">Reacțiile publicului</h1><p style="margin: 0; font-size: 15px; line-height: 1.45; color: ${C.muted}">Patru stări, legate de favoare. Replicile crainicului sunt exemple de șablon, scrise de mână, la persoana a treia.</p></header>`;
  return board({ title: 'Publicul · reacțiile', css, body });
}

export const PAGE = {
  id: 'public', name: 'Publicul arenei', boards: [
    ['Public-1.dc.html', 'Publicul · 1 · Treptele cercului', () => tribune(1)],
    ['Public-2.dc.html', 'Publicul · 2 · Balcoanele de piatră', () => tribune(2)],
    ['Public-3.dc.html', 'Publicul · 3 · Zidul de umbre', () => tribune(3)],
    ['Public-reactii.dc.html', 'Publicul · reacțiile', reactii],
  ],
};
