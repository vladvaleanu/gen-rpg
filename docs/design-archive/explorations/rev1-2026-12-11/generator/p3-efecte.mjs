import { C, DIRS, FIRE, FROST, header, note, label, board } from './lib.mjs';
import { FORMS, FORM_NAMES, IMPACTS, IMPACT_NAMES, STATUS, STATUS_INFO, chip } from './vfx.mjs';

const NOTES_FX = {
  A: [
    ['Lizibilitate', 'Contur net și trei tonuri: un impact se citește în cele 300 ms ale lui. Lancea, sfera și valul se deosebesc după formă, nu după lumină.'],
    ['PixiJS', 'Poligoane și un singur blur partajat, doar pe miez. Particulele sunt puține și mari (cioburi, bule): se țin ușor sub 300.'],
    ['Anti-slop', 'O bibliotecă mică și finită: 6 forme și 6 impacturi, desenate o dată. Paleta vine din element, nu din vrajă.'],
    ['Față de stilul de acum', 'Continuă lancea și erupția din mockup, cu aceleași trei tonuri pe element.'],
  ],
  B: [
    ['Lizibilitate', 'Liniile arată direcția mișcării, dar hașura pare slabă la viteză mare: miezul plin rămâne obligatoriu la fiecare formă.'],
    ['PixiJS', 'Hașura animată costă dacă se redesenează. Se folosește ca textură care alunecă (TilingSprite), nu ca linii noi la fiecare cadru.'],
    ['Anti-slop', 'Efectele par ilustrate, nu „particule de magazin”. Cel mai greu de confundat cu un efect generic.'],
    ['Față de stilul de acum', 'Efectele devin desen; scena se apropie de paginile grimoarului.'],
  ],
  C: [
    ['Lizibilitate', 'Cel mai spectaculos, dar formele se topesc în lumină: fără miez desenat, lancea și sfera se confundă.'],
    ['PixiJS', 'Lumina moale cere blur sau texturi radiale pregătite. Multe straturi aditive pun în pericol 60 fps pe grafică integrată.'],
    ['Anti-slop', 'Cel mai aproape de glow-ul generic. Se ține în frâu cu miez geometric și cele trei tonuri fixe.'],
    ['Față de stilul de acum', 'Luminează scena din jur (pete pe sol, contururi) mai mult decât celelalte direcții.'],
  ],
};
const NOTES_ST = {
  A: [
    ['Lizibilitate', 'Fiecare stare are un semn propriu pe țintă și o iconiță proprie în chip. Se deosebesc și fără culoare: vezi ultima celulă.'],
    ['PixiJS', 'Stările sunt obiecte mici atașate personajului, animate doar prin scară și opacitate. Cost aproape zero.'],
    ['Anti-slop', 'Nimic decorativ: fiecare semn de pe țintă vine dintr-o rună și are tooltip cu valoarea exactă.'],
    ['Propunere', 'Scutul de foc și scutul de gheață primesc iconițe diferite (flacără, fațete în scut): interacțiunile lor diferă.'],
  ],
  B: [
    ['Lizibilitate', 'Cupolele hașurate se citesc bine. Flăcările mici se pierd în hașura personajului: pe țintă au nevoie de miez plin.'],
    ['PixiJS', 'Aceeași textură coaptă; stările care se mișcă (jarul scutului) rămân geometrice, fără hașură.'],
    ['Anti-slop', 'Semnele seamănă cu notațiile dintr-un manuscris: bine pentru tooltip-uri și pentru Grimoar.'],
    ['Propunere', 'Scutul de foc și scutul de gheață primesc iconițe diferite (flacără, fațete în scut): interacțiunile lor diferă.'],
  ],
  C: [
    ['Lizibilitate', 'Stările devin surse de lumină pe țintă: foarte vizibile, dar Arsura și Bazinul luminează la fel. Forma trebuie să le deosebească.'],
    ['PixiJS', 'Fiecare stare luminoasă e încă un strat aditiv. Cu 3–4 stări pe ecran, bugetul de 300 de particule devine o constrângere reală.'],
    ['Anti-slop', 'Riscul e „aura magică” generică în jurul țintei. Cupolele rămân geometrice, cu contur, nu nori de lumină.'],
    ['Propunere', 'Scutul de foc și scutul de gheață primesc iconițe diferite (flacără, fațete în scut): interacțiunile lor diferă.'],
  ],
};

const tile = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${C.sky}" stroke="#1E1A28"></rect>`;
const h2 = (x, y, t, sub) => `${label(x, y, t, { anchor: 'start', size: 18, color: C.text, weight: 700, family: 'Cinzel, serif' })}${sub ? label(x + (t.length * 11.5) + 16, y, sub, { anchor: 'start', size: 13 }) : ''}`;

function formeImpacturi(d) {
  const keys = Object.keys(FORMS);
  const forms = keys.map((k, i) => {
    const x = 104 + i * 154;
    return `${label(x + 72, 214, FORM_NAMES[k], { size: 13, color: C.text })}
${tile(x, 224, 146, 86)}<g transform="translate(${x - 2} ${226}) scale(.74)">${FORMS[k](d, FIRE)}</g>
${tile(x, 320, 146, 86)}<g transform="translate(${x - 2} ${322}) scale(.74)">${FORMS[k](d, FROST)}</g>`;
  }).join('\n');
  const IMP = [['explozie', FIRE, 'Explozie'], ['eruptie', FIRE, 'Explozie'], ['cioburi', FIRE, 'fără Explozie'], ['cioburi', FROST, 'fără Explozie'],
    ['inel', FIRE, 'fără Explozie'], ['inel', FROST, 'fără Explozie'], ['inghet', FROST, 'fără Explozie, doar ger'], ['bazin', FIRE, 'Bazin, după impact']];
  const imps = IMP.map(([k, p], i) => {
    const x = 48 + (i % 4) * 248, y = i < 4 ? 480 : 672;
    return `${tile(x, y, 232, 132)}<g transform="translate(${x + 16} ${y + 6})">${IMPACTS[k](d, p)}</g>
${label(x, y + 150, `${IMPACT_NAMES[k]} · ${p.name}`, { anchor: 'start', size: 13, color: C.text })}${label(x, y + 168, `rune: ${IMP[i][2]}`, { anchor: 'start', size: 12 })}`;
  }).join('\n');
  const svg = `<svg width="1440" height="900" viewBox="0 0 1440 900" aria-hidden="true" style="position: absolute; inset: 0">
${h2(48, 186, 'Formele', 'șase, fiecare în paleta focului și a gerului')}
${label(48, 272, 'Foc', { anchor: 'start', size: 13, color: FIRE.main, weight: 600 })}${label(48, 368, 'Ger', { anchor: 'start', size: 13, color: FROST.main, weight: 600 })}
${forms}
${h2(48, 462, 'Impacturile', 'impactul îl alege runa: cu Explozie, fără, cu Bazin')}
${imps}
</svg>`;
  const body = `${svg}
${header({ kicker: `Efecte · direcția ${d}`, title: `${DIRS[d].name}: forme și impacturi`, sub: 'Biblioteca fixă din DESIGN.md. Trei tonuri pe element: miez, principal, adânc.' })}
${note({ x: 1060, y: 150, w: 340, h: 712, items: NOTES_FX[d] })}`;
  return board({ title: `Efecte · forme și impacturi · ${DIRS[d].name}`, body });
}

function stari(d) {
  const keys = Object.keys(STATUS);
  const cells = keys.map((k, i) => {
    const x = 48 + (i % 4) * 248, y = i < 4 ? 168 : 512;
    const [name, , p, turns, cap] = STATUS_INFO[k];
    const col = p === C ? C.text : p.main;
    return { svg: `${tile(x, y, 232, 236)}<g transform="translate(${x + 26} ${y + 20}) scale(1.2)">${STATUS[k](d)}</g>`,
      html: `<div style="position: absolute; left: ${x}px; top: ${y + 248}px; width: 232px; display: flex; flex-direction: column; gap: 6px; align-items: flex-start">${chip(k === 'scutFoc' ? 'scutFoc' : k === 'scutGer' ? 'scutGer' : k, name, col, turns)}<p style="margin: 0; font-size: 13px; line-height: 1.35; color: ${C.muted}">${cap}</p></div>` };
  });
  const gray = `<div style="position: absolute; left: ${48 + 3 * 248}px; top: 512px; width: 232px; height: 324px; box-sizing: border-box; padding: 16px; display: flex; flex-direction: column; gap: 8px; align-items: flex-start; background: ${C.panel}; border: 1px solid ${C.border}; border-radius: 10px">
<h3 style="margin: 0 0 4px; font-size: 13px; font-weight: 600; color: ${C.gold}">Fără culoare</h3>
${keys.map((k) => chip(k, STATUS_INFO[k][0], C.text, STATUS_INFO[k][3], true)).join('\n')}
</div>`;
  const svg = `<svg width="1440" height="900" viewBox="0 0 1440 900" aria-hidden="true" style="position: absolute; inset: 0">${cells.map((c) => c.svg).join('\n')}</svg>`;
  const body = `${svg}
${cells.map((c) => c.html).join('\n')}
${gray}
${header({ kicker: `Efecte · direcția ${d}`, title: `${DIRS[d].name}: stări pe țintă`, sub: 'Semnul din scenă și chip-ul din placa de nume. Fiecare stare se recunoaște după desen, nu doar după culoare.' })}
${note({ x: 1060, y: 150, w: 340, h: 712, items: NOTES_ST[d] })}`;
  return board({ title: `Efecte · stări · ${DIRS[d].name}`, body });
}

export const PAGE = {
  id: 'efecte', name: 'Efecte', boards: [
    ...['A', 'B', 'C'].map((d, i) => [`Efecte-${d}.dc.html`, `Efecte · forme și impacturi · ${DIRS[d].short}`, () => formeImpacturi(d), { row: 0, col: i }]),
    ...['A', 'B', 'C'].map((d, i) => [`Stari-${d}.dc.html`, `Efecte · stări · ${DIRS[d].short}`, () => stari(d), { row: 1, col: i }]),
  ],
};
