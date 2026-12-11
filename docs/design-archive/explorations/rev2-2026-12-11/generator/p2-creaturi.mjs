import { C, DIRS, header, note, label, board, FIRE, FROST } from './lib.mjs';
import { golem, strigoi, salamandra, lup, corb } from './figures.mjs';

const NOTES = {
  A: [
    ['Lizibilitate', 'Siluetele diferă prin masă: golemul pătrat, strigoiul în picătură, salamandra joasă, lupul lung, corbul în V. Se recunosc dintr-o privire.'],
    ['PixiJS', 'Aceleași primitive ca personajele: o creatură are 6–10 poligoane și 2–3 puncte de lumină. Mișcarea vine din transformări, nu din cadre.'],
    ['Anti-slop', 'O singură gramatică: corp mat, lumină doar în ochi, crăpături și muchii. Un monstru nou nu cere alt stil.'],
    ['Față de stilul de acum', 'Golemul din mockup rămâne aproape neschimbat: e deja în limbajul acesta.'],
  ],
  B: [
    ['Lizibilitate', 'Hașura dă greutate golemului, dar la creaturile mici (corbul) liniile se încâlcesc: în scenă trebuie desenate mai mari decât personajele.'],
    ['PixiJS', 'Fiecare creatură se coace în textură; pozele pe cadre cresc memoria (4–6 cadre pentru fiecare creatură).'],
    ['Anti-slop', 'Arată ca un bestiar desenat de mână: identitate puternică pentru PvE, greu de confundat cu imagini generate.'],
    ['Față de stilul de acum', 'Bestiarul poate fi o pagină din grimoar: legătură firească între scenă și interfață.'],
  ],
  C: [
    ['Lizibilitate', 'Creaturile devin umbre cu ochi. Atmosferă puternică, dar golemul și strigoiul se pot confunda când stau nemișcați.'],
    ['PixiJS', 'Corpuri ieftine; conturul luminat urmează focul sau gerul din scenă, ca la personaje.'],
    ['Anti-slop', 'Cel mai aproape de clișeul „monstru în întuneric cu ochi aprinși”. Se ține în frâu prin forme neobișnuite, nu prin mai multă lumină.'],
    ['Față de stilul de acum', 'Cel mai departe de mockup: bun pentru PvE nocturn, mai slab pentru PvP, unde adversarul trebuie văzut clar.'],
  ],
};

const CREATURES = [
  { fn: strigoi, name: 'Strigoiul de cenușă', line: 'foc · plutește, se destramă în jar', ox: 0 },
  { fn: salamandra, name: 'Salamandra de jar', line: 'foc · joasă, cu creasta aprinsă', ox: 0 },
  { fn: lup, name: 'Lupul de brumă', line: 'ger · vânează în haită', ox: 16 },
  { fn: corb, name: 'Corbul de ger', line: 'ger · zboară, aripi cu vârfuri înghețate', ox: -4 },
];

function creaturi(d) {
  const D = DIRS[d];
  const tagSvg = (x, y, text, col) => `<g transform="translate(${x} ${y})"><rect x="0" y="-15" width="${Math.round(text.length * 6.4 + 18)}" height="22" rx="6" fill="none" stroke="${col}"></rect><text x="9" y="0" fill="${col}" font-family="Inter, sans-serif" font-size="12" font-weight="600">${text}</text></g>`;
  const cells = CREATURES.map((c, i) => {
    const cx = 640 + (i % 2) * 290, by = i < 2 ? 456 : 806;
    return `<line x1="${cx - 130}" y1="${by}" x2="${cx + 130}" y2="${by}" stroke="${d === 'B' ? C.muted : '#2A2433'}" stroke-opacity="${d === 'B' ? 0.4 : 1}"></line>
<g transform="translate(${cx - 112 + c.ox} ${by - 247}) scale(.85)">${c.fn(d)}</g>
${label(cx - 130, by + 26, c.name, { anchor: 'start', size: 16, color: C.text, weight: 700, family: 'Cinzel, serif' })}
${label(cx - 130, by + 46, c.line, { anchor: 'start', size: 13 })}`;
  }).join('\n');
  const svg = `<svg width="1440" height="900" viewBox="0 0 1440 900" aria-hidden="true" style="position: absolute; inset: 0">
<line x1="60" y1="770" x2="470" y2="770" stroke="${d === 'B' ? C.muted : '#2A2433'}" stroke-opacity="${d === 'B' ? 0.4 : 1}"></line>
<g transform="translate(62 335) scale(1.5)">${golem(d)}</g>
${label(60, 244, 'Golemul de Obsidian', { anchor: 'start', size: 20, color: C.text, weight: 700, family: 'Cinzel, serif' })}
${label(60, 268, 'Bot de test: 150 HP, abilități fixe, fără improvizații.', { anchor: 'start', size: 13 })}
${label(60, 290, 'Nu apare în PvP.', { anchor: 'start', size: 13 })}
${tagSvg(60, 196, 'Prototip · bot de test', C.text)}
${tagSvg(510, 196, 'După prototip · idei pentru PvE', C.muted)}
${cells}
</svg>`;
  const body = `${svg}
${header({ kicker: `Creaturi · direcția ${d}`, title: D.name, sub: 'Golemul de Obsidian, botul de test, și patru creaturi pentru PvE, după prototip. Doar foc și ger: un element nou își cere întâi paleta în DESIGN.md.' })}
${note({ x: 1060, y: 150, w: 340, h: 712, items: NOTES[d] })}`;
  return board({ title: `Creaturi · ${D.name}`, body });
}

export const PAGE = {
  id: 'creaturi', name: 'Creaturi', boards: ['A', 'B', 'C'].map((d) => [`Creaturi-${d}.dc.html`, `Creaturi · ${DIRS[d].short}`, () => creaturi(d)]),
};
