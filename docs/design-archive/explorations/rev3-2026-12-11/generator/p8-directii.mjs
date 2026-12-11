import { C, DIRS, FIRE, header, label, board, pool, halo } from './lib.mjs';
import { mag, cav, MAG_SIL, CAV_SIL } from './figures.mjs';
import { FORMS } from './vfx.mjs';

const T = (x, y, t, o = {}) => label(x, y, t, { anchor: 'start', ...o });

// sample duel tile, local 428 x 236, ground y=214
function duel(d, rec = false) {
  const st = rec ? 'A' : d;
  const bg = st === 'C' ? '#07060B' : C.sky;
  const rimM = rec || d === 'C' ? `<path d="${MAG_SIL}" fill="none" stroke="url(#xRimFR)" stroke-width="3" transform="translate(40 75) scale(.48)"></path>` : '';
  const rimC = rec || d === 'C' ? `<path d="${CAV_SIL}" fill="none" stroke="url(#xRimFL)" stroke-width="3" transform="translate(286 75) scale(.48)"></path>` : '';
  return `<rect width="428" height="236" rx="12" fill="${bg}" stroke="${C.border}"></rect><line x1="0" y1="214" x2="428" y2="214" stroke="${st === 'B' ? C.muted : '#2A2433'}" stroke-opacity="${st === 'B' ? 0.5 : 1}"></line>
${pool(214, 214, 70, 'F', st, true)}<g transform="translate(40 75) scale(.48)">${mag(st, 'cast')}</g>${rimM}<g transform="translate(286 75) scale(.48)">${cav(st, 'idle')}</g>${rimC}
<g transform="translate(${214 - 182 * 0.34} ${120 - 55 * 0.34}) scale(.34)">${FORMS.sfera(st, FIRE)}</g>`;
}

const bar = (x, y, n) => [0, 1, 2].map((i) => `<rect x="${x + i * 22}" y="${y}" width="18" height="6" rx="2" fill="${i < n ? C.text : C.border}"></rect>`).join('');

const COLS = {
  A: { r: [3, 3, 2, 3], pitch: 'Continuitate: limbajul mockup-ului, curățat și sistematizat.', ds: 'Aproape nimic: tokenuri de scenă pentru robă, armură și piatră; inelul arenei trece din aur în border-strong. Iconițele rămân la 1,8 px.' },
  B: { r: [2, 2, 3, 1], pitch: 'Identitate de grimoar: totul pare desenat cu peniță.', ds: 'Textură de hașură (pas 4 px, 45°) și linie de gravură (1,4 px, text-muted); iconițe cu linie dublă de la 32 px; titluri de secțiune cu linie dublă. Pozele pe cadre, nu prin deformare.' },
  C: { r: [1, 2, 2, 2], pitch: 'Dramă: scena e neagră, doar magia desenează formele.', ds: 'Tokenuri de lumină: contur pe element și intensitatea petei de pe sol; scena mai întunecată decât sky (decizie nouă în DESIGN.md); mișcare: conturul se aprinde înainte de impact.' },
};
const CRIT = ['Lizibilitate', 'Cost în PixiJS', 'Rezistență la slop', 'Aproape de stilul de acum'];

function comparatie() {
  const cols = ['A', 'B', 'C'].map((d, i) => {
    const x = 48 + i * 452, c = COLS[d];
    const svg = `<g transform="translate(${x} 160)">${duel(d)}</g>${CRIT.map((k, j) => `${T(x, 436 + j * 30, k, { size: 13, color: C.text })}${bar(x + 340, 427 + j * 30, c.r[j])}`).join('')}`;
    const html = `<div style="position: absolute; left: ${x}px; top: 552px; width: 428px; display: flex; flex-direction: column; gap: 10px">
<h2 style="margin: 0; font-family: Cinzel, serif; font-size: 20px; font-weight: 700">${DIRS[d].short}</h2>
<p style="margin: 0; font-size: 14px; line-height: 1.45; color: ${C.text}">${c.pitch}</p>
<h3 style="margin: 4px 0 0; font-size: 13px; font-weight: 600; color: ${C.gold}">Ce schimbă în design system</h3>
<p style="margin: 0; font-size: 14px; line-height: 1.45; color: ${C.text}">${c.ds}</p></div>`;
    return { svg, html };
  });
  const body = `<svg width="1440" height="900" viewBox="0 0 1440 900" aria-hidden="true" style="position: absolute; inset: 0">${cols.map((c) => c.svg).join('')}${T(48, 418, '', {})}</svg>
${cols.map((c) => c.html).join('\n')}
<p style="position: absolute; left: 48px; top: 790px; width: 1344px; margin: 0; padding-top: 14px; border-top: 1px solid ${C.border}; font-size: 14px; line-height: 1.45; color: ${C.muted}">Comun tuturor: timpii din DESIGN.md, paleta fixă pe element, biblioteca de forme și impacturi, HUD-ul din design system, regulile anti-slop. Direcția schimbă doar desenul scenei și al grimoarului.</p>
${header({ kicker: 'Direcții · comparație', title: 'Trei direcții în același stil', sub: 'Toate păstrează noaptea, piatra, aurul doar pe interfață și lumina doar din magie. Barele sunt evaluarea mea, din paginile canvasului.', w: 1340 })}`;
  return board({ title: 'Direcții · comparație', body });
}

function recomandare() {
  const tile = `<g transform="translate(48 196) scale(1.4)">${duel('A', true)}</g>`;
  const items = (list) => list.map(([h, t]) => `<div style="display: flex; flex-direction: column; gap: 3px"><h3 style="margin: 0; font-size: 13px; font-weight: 600; color: ${C.gold}">${h}</h3><p style="margin: 0; font-size: 14px; line-height: 1.45; color: ${C.text}">${t}</p></div>`).join('');
  const left = `<div style="position: absolute; left: 48px; top: 548px; width: 600px; display: flex; flex-direction: column; gap: 12px">${items([
    ['Scena: A', 'Personaje, creaturi, obiecte și arena în plăci geometrice, ca în mockup. Cel mai lizibil, cel mai ieftin la 60 fps.'],
    ['Momentele de magie: lumina lui C', 'Când o vrajă e activă, conturul personajelor se aprinde în culoarea ei și pata de pe sol merge cu vraja. Restul timpului, scena rămâne A.'],
    ['Grimoarul și runele: cerneala lui B', 'Pagina grimoarului, cercul de rune și runele mari primesc linie gravată; în chip-uri, runele rămân la 1,8 px.'],
  ])}</div>`;
  const q = [
    'Care e baza: A, B, C sau combinația recomandată?',
    'Cât de întunecată vrei scena: ca mockup-ul (A) sau neagră, cu lumina doar din vrăji (C)?',
    'Grimoarul și runele mari în linie gravată (B), chiar dacă scena rămâne geometrică?',
    'Scutul de foc și scutul de gheață primesc iconițe diferite?',
    'Tivul auriu al robei din mockup devine violet stins, ca aurul să rămână doar pe interfață?',
    'Creaturile pentru PvE rămân în foc și ger până se hotărăsc paletele pentru umbră și natură?',
  ];
  const right = `<aside style="position: absolute; left: 700px; top: 160px; width: 700px; box-sizing: border-box; padding: 22px 24px; display: flex; flex-direction: column; gap: 16px; background: ${C.panel}; border: 1px solid ${C.border}; border-radius: 14px">
<h2 style="margin: 0; font-family: Cinzel, serif; font-size: 20px; font-weight: 700">Ce schimbă în design system</h2>
${items([
    ['Tokenuri noi de scenă', 'Culorile robei, armurii și pietrei (scene.cloth, scene.metal, scene.stone), separate de tokenurile de interfață.'],
    ['Tokenuri de lumină', 'light.rim pe element (contur 2–3 px, din partea vrăjii) și light.pool (pata de pe sol). Doar pe vrăji active.'],
    ['Stil de cerneală', 'Linie gravată și hașură doar în Grimoar, RuneCircle și runele de la 32 px în sus. Componentele HUD rămân neschimbate.'],
    ['Mișcare', 'Conturul se aprinde din 600 ms, înainte de impact; sub mișcare redusă, apare fără tranziție.'],
  ])}
<h2 style="margin: 8px 0 0; font-family: Cinzel, serif; font-size: 20px; font-weight: 700">Întrebări pentru Vlad</h2>
<ol style="margin: 0; padding-left: 20px; display: flex; flex-direction: column; gap: 6px; font-size: 14px; line-height: 1.45; color: ${C.text}">${q.map((t) => `<li>${t}</li>`).join('')}</ol>
</aside>`;
  const body = `<svg width="1440" height="900" viewBox="0 0 1440 900" aria-hidden="true" style="position: absolute; inset: 0">${tile}<g transform="translate(470 360) scale(.42)" opacity=".98"></g></svg>
${left}${right}
${header({ kicker: 'Direcții · recomandarea mea', title: 'A, cu lumina lui C și cerneala lui B', sub: 'Păstrează stilul pe care îl ai, adaugă dramă doar când e magie.', w: 640 })}`;
  return board({ title: 'Direcții · recomandare', body });
}

export const PAGE = {
  id: 'directii', name: 'Direcții', boards: [
    ['Directii-comparatie.dc.html', 'Direcții · comparație', comparatie],
    ['Directii-recomandare.dc.html', 'Direcții · recomandare', recomandare],
  ],
};
