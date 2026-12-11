import { C, DIRS, FIRE, FROST, header, note, label, board, shapes, pool, halo } from './lib.mjs';
import { GLYPHS, RUNES, STATUS_INFO, chip } from './vfx.mjs';
import { portrait } from './figures.mjs';

const T = (x, y, t, o = {}) => label(x, y, t, { anchor: 'start', ...o });
const DD = ['A', 'B', 'C'];
const colX = (i) => 48 + i * 452;

// rune in a diamond, centered at cx, cy
function runeDiamond(d, id, cx, cy, kind) {
  const col = id === 'foc' ? FIRE : id === 'ger' ? FROST : null;
  const r = 30, s = 30, k = s / 24;
  const g = (stroke, w, extra = '') => `<g transform="translate(${cx - s / 2} ${cy - s / 2}) scale(${k})" fill="none" stroke="${stroke}" stroke-width="${(w / k).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"${extra}>${GLYPHS[id]}</g>`;
  const dia = (attrs) => `<rect x="${cx - r * 0.72}" y="${cy - r * 0.72}" width="${r * 1.44}" height="${r * 1.44}" transform="rotate(45 ${cx} ${cy})" ${attrs}></rect>`;
  if (d === 'A') return dia(`rx="3" fill="${C.raised}" stroke="${col ? col.main : C.borderS}" stroke-width="1.5"`) + g(col ? col.main : C.text, 1.8);
  if (d === 'B') return dia(`fill="${C.sky}" stroke="${C.muted}" stroke-width="1"`) + `<rect x="${cx - r * 0.6}" y="${cy - r * 0.6}" width="${r * 1.2}" height="${r * 1.2}" transform="rotate(45 ${cx} ${cy})" fill="url(#xHatch)" opacity=".35" stroke="${C.muted}" stroke-width=".8"></rect>` + g(col ? col.main : C.text, 2.8) + g(C.sky, 1);
  const c2 = col ? col.core : C.text;
  return dia(`fill="#07060B" stroke="url(#xRim${col ? col.id : 'F'}R)" stroke-width="1.5"`) + (col ? g(col.main, 4, ' opacity=".5" filter="url(#xB4)"') : '') + g(c2, 1.8);
}

const NOTE_RUNE = {
  A: 'Contur geometric, ca iconițele din design system: 24 px, linie de 1,8. Cel mai lizibil la 16 px, în chip-uri.',
  B: 'Linie dublă, gravată, ca în cerneala grimoarului. Frumos la 32 px și mai mult; la 16 px linia dublă se închide.',
  C: 'Rune luminate: doar elementele primesc lumină, restul rămân albe. Bine în scenă, prea grele în chip-uri mici.',
};

function rune() {
  const groups = [['Forme', RUNES.slice(0, 4)], ['Elemente', RUNES.slice(4, 6)], ['Efecte', RUNES.slice(6, 10)], ['', RUNES.slice(10, 14)]];
  const cols = DD.map((d, i) => {
    const x = colX(i);
    const cells = groups.map(([g, list], r) => {
      const y = 228 + r * 124;
      return `${g ? T(x, y - 42, g, { size: 13, color: C.gold, weight: 600 }) : ''}${list.map(([id, name], j) => `${runeDiamond(d, id, x + 50 + j * 104, y)}${label(x + 50 + j * 104, y + 50, name, { size: 13, color: C.text })}`).join('')}`;
    }).join('');
    return { svg: `${T(x, 156, DIRS[d].short, { size: 18, color: C.text, weight: 700, family: 'Cinzel, serif' })}${cells}`,
      html: `<p style="position: absolute; left: ${x}px; top: 694px; width: 420px; margin: 0; font-size: 14px; line-height: 1.45; color: ${C.text}">${NOTE_RUNE[d]}</p>` };
  });
  const body = `<svg width="1440" height="900" viewBox="0 0 1440 900" aria-hidden="true" style="position: absolute; inset: 0">${cols.map((c) => c.svg).join('')}</svg>
${cols.map((c) => c.html).join('\n')}
<p style="position: absolute; left: 48px; top: 800px; width: 1344px; margin: 0; padding-top: 14px; border-top: 1px solid ${C.border}; font-size: 14px; line-height: 1.45; color: ${C.muted}">Desenele urmează lista din design system: săgeată, val, meteor, inel; flacără, fulg; explozie, flacără pe țintă, baltă, mână înghețată, scut, vârf prin linie, două săgeți, siluetă punctată. Doar Focul și Gerul poartă culoare; restul iau culoarea elementului clasei când stau pe un card.</p>
${header({ kicker: 'Obiecte și rune · direcții', title: 'Cele 14 rune', sub: '', w: 1340 })}`;
  return board({ title: 'Obiecte · cele 14 rune', body });
}

// status icons large, three directions + grayscale
function stariIconite() {
  const keys = Object.keys(STATUS_INFO);
  const icon = (d, id, x, y, col) => {
    const s = 48, k = s / 24;
    const g = (stroke, w, extra = '') => `<g transform="translate(${x} ${y}) scale(${k})" fill="none" stroke="${stroke}" stroke-width="${(w / k).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"${extra}>${GLYPHS[id]}</g>`;
    if (d === 'A') return g(col, 1.8);
    if (d === 'B') return g(col, 3) + g(C.bg, 1.1);
    return g(col, 5, ' opacity=".45" filter="url(#xB4)"') + g(col, 1.8);
  };
  const rows = [...DD, 'G'].map((d, r) => {
    const y = 196 + r * 132;
    const name = d === 'G' ? 'Fără culoare' : DIRS[d].short;
    return `${T(48, y + 26, name, { size: d === 'G' ? 14 : 16, color: C.text, weight: 700, family: d === 'G' ? 'Inter, sans-serif' : 'Cinzel, serif' })}${keys.map((k, j) => {
      const [nm, , p, turns] = STATUS_INFO[k];
      const col = d === 'G' ? C.text : p === C ? C.text : p.main;
      const x = 300 + j * 150;
      return `<rect x="${x - 14}" y="${y - 6}" width="96" height="96" rx="10" fill="${d === 'C' ? '#07060B' : C.raised}" stroke="${C.border}"></rect>${icon(d === 'G' ? 'A' : d, k, x + 10, y + 12, col)}${turns ? `<text x="${x + 72}" y="${y + 80}" text-anchor="end" fill="${C.muted}" font-family="JetBrains Mono, monospace" font-size="13">${turns}</text>` : ''}${r === 0 ? label(x + 34, y - 18, nm, { size: 12, color: C.text }) : ''}`;
    }).join('')}`;
  }).join('');
  const plate = `<div style="position: absolute; left: 48px; top: 744px; width: 560px; box-sizing: border-box; display: flex; gap: 12px; align-items: center; padding: 12px 14px; background: ${C.panel}; border: 1px solid ${C.border}; border-radius: 14px">
<svg width="52" height="52" viewBox="-88 -88 176 176" aria-hidden="true" style="flex-shrink: 0">${portrait('A', 'cav', 84, 'pl')}</svg>
<div style="display: flex; flex-direction: column; gap: 6px; min-width: 0"><span style="font-family: Cinzel, serif; font-size: 16px; font-weight: 700">Cavaler de Ger</span><div style="display: flex; gap: 6px; flex-wrap: wrap">${chip('arsura', 'Arsură', FIRE.main, '2')}${chip('bazin', 'Bazin', FIRE.main, '3')}${chip('scutGer', 'Scut de gheață', FROST.main, '1')}</div></div></div>`;
  const body = `<svg width="1440" height="900" viewBox="0 0 1440 900" aria-hidden="true" style="position: absolute; inset: 0">${rows}</svg>
${plate}
<p style="position: absolute; left: 640px; top: 750px; width: 752px; margin: 0; font-size: 14px; line-height: 1.5; color: ${C.text}">Arsura și Bazinul sunt amândouă de foc: se deosebesc prin desen (flacără pe țintă, baltă). Scutul de foc și scutul de gheață au interacțiuni diferite, deci primesc semne diferite în scut. Cifra de ture stă mereu lângă iconiță, în mono.</p>
${header({ kicker: 'Obiecte și rune · iconițele stărilor', title: 'Stările se recunosc după desen', sub: 'Aceleași desene ca runele care le dau, plus cifra de ture. Ultimul rând e testul: fără culoare, toate rămân diferite.', w: 1340 })}`;
  return board({ title: 'Obiecte · iconițele stărilor', body });
}

// grimoire, local 0..360 x 0..240
function grimoar(d) {
  const S = (l) => shapes(d, l, 'R', 'F');
  const page = d === 'A' ? C.raised : d === 'B' ? C.sky : '#09080D';
  const lines = (x0, y0, n, w) => Array.from({ length: n }, (_, i) => `<path d="M${x0} ${y0 + i * 14} Q${x0 + w / 2} ${y0 + i * 14 - 3} ${x0 + w} ${y0 + i * 14}" stroke="${C.muted}" stroke-opacity="${d === 'C' ? 0.25 : 0.55}" stroke-width="1.2" fill="none"></path>`).join('');
  const lit = `<g fill="none" stroke="${FIRE.core}" stroke-width="1.6" stroke-linecap="round"><path d="M36 86 Q60 82 84 86"></path><path d="M92 86 Q118 82 140 86"></path><path d="M36 100 Q56 96 76 100"></path></g>`;
  const circ = `<g transform="translate(268 128)"><circle r="44" fill="none" stroke="${FIRE.main}" stroke-width="1.6"></circle><circle r="34" fill="none" stroke="${FIRE.deep}" stroke-dasharray="2 5"></circle>${[0, 1, 2, 3].map((i) => `<rect x="-7" y="-7" width="14" height="14" transform="rotate(${i * 90}) translate(0 -44) rotate(45)" fill="${page}" stroke="${i < 2 ? FIRE.core : C.borderS}" stroke-width="1.4"></rect>`).join('')}</g>`;
  const glow = d === 'C' ? `${halo(268, 128, 90, 'F', 0.55)}${halo(90, 92, 60, 'F', 0.35)}` : d === 'A' ? halo(268, 128, 54, 'F', 0.35) : '';
  return `${pool(180, 236, 200, 'F', d, d === 'C')}${S([
    { tag: 'path', r: d === 'A' ? 'cloth2' : 'cloth2', d: 'M8 40 Q180 18 352 40 L352 226 Q180 206 8 226 Z' },
  ])}${S([
    { tag: 'path', r: 'void', d: 'M22 46 Q100 32 178 50 L178 214 Q100 198 22 216 Z', noHatch: true },
    { tag: 'path', r: 'void', d: 'M182 50 Q260 32 338 46 L338 216 Q260 198 182 214 Z', noHatch: true },
  ]).replace(/fill="#0B0A10"|fill="#000"/g, `fill="${page}"`)}<line x1="180" y1="50" x2="180" y2="214" stroke="${d === 'C' ? 'url(#xRimFR)' : C.borderS}" stroke-width="1.5"></line>
${lines(36, 116, 6, 126)}${lit}${glow}${circ}<path d="M300 40 L300 8 L310 18 L320 8 L320 40" fill="${d === 'C' ? '#06050A' : '#2A2340'}" stroke="${d === 'B' ? C.muted : C.borderS}" stroke-width="1.2"></path>`;
}

function ornaments(d, x, y) {
  const g = C.gold;
  const rule = d === 'A' ? `<rect x="0" y="-3" width="6" height="6" transform="rotate(45 3 0)" fill="${g}"></rect><line x1="12" y1="0" x2="380" y2="0" stroke="${g}" stroke-opacity=".6"></line>`
    : d === 'B' ? `<line x1="0" y1="-2" x2="380" y2="-2" stroke="${g}" stroke-opacity=".55"></line><line x1="0" y1="2" x2="380" y2="2" stroke="${g}" stroke-opacity=".3"></line>`
      : `<line x1="0" y1="0" x2="380" y2="0" stroke="url(#xFadeR)" stroke-width="1.2"></line>`;
  const divider = d === 'A' ? `<line x1="0" y1="0" x2="176" y2="0" stroke="${C.border}"></line><rect x="186" y="-5" width="10" height="10" transform="rotate(45 191 0)" fill="none" stroke="${g}"></rect><line x1="206" y1="0" x2="382" y2="0" stroke="${C.border}"></line>`
    : d === 'B' ? `<line x1="0" y1="0" x2="382" y2="0" stroke="${C.border}"></line>${Array.from({ length: 20 }, (_, i) => `<line x1="${10 + i * 19}" y1="-3" x2="${10 + i * 19}" y2="3" stroke="${C.borderS}"></line>`).join('')}`
      : `<line x1="96" y1="0" x2="191" y2="0" stroke="url(#xFadeL)"></line><line x1="191" y1="0" x2="286" y2="0" stroke="url(#xFadeR)"></line>`;
  const corner = (cx, cy, sx, sy) => d === 'A' ? `<path d="M${cx} ${cy + sy * 12} V${cy} H${cx + sx * 12}" stroke="${g}" fill="none"></path>`
    : d === 'B' ? `<path d="M${cx} ${cy + sy * 14} V${cy} H${cx + sx * 14} M${cx + sx * 4} ${cy + sy * 14} V${cy + sy * 4} H${cx + sx * 14}" stroke="${g}" stroke-opacity=".6" fill="none"></path>` : '';
  const panel = `<rect x="0" y="0" width="382" height="96" rx="14" fill="${C.panel}" stroke="${C.border}"></rect>${d === 'C' ? `<line x1="14" y1="0.5" x2="368" y2="0.5" stroke="url(#xFadeR)" stroke-width="1.5"></line>` : `<line x1="14" y1="0.5" x2="368" y2="0.5" stroke="${g}"></line>`}${corner(8, 8, 1, 1)}${corner(374, 8, -1, 1)}${corner(8, 88, 1, -1)}${corner(374, 88, -1, -1)}`;
  return `<g transform="translate(${x} ${y})">
<text x="0" y="0" fill="${g}" font-family="Cinzel, serif" font-size="15" font-weight="700">Grimoar</text><g transform="translate(0 12)">${rule}</g>
<g transform="translate(0 52)">${divider}</g>
<g transform="translate(0 78)">${panel}${T(20, 40, 'Panou activ: marginea de sus', { size: 13, color: C.text })}${T(20, 62, 'unica margine colorată', { size: 12 })}</g>
</g>`;
}

const NOTE_GRIM = {
  A: 'Carte din plăci, pagini plate, cercul de rune geometric. Continuă mockup-ul Atelierului. Ornamentele: un romb mic și linii de 1 px.',
  B: 'Cel mai „grimoar”: copertă hașurată, linii duble. Ornamentele gravate sunt cel mai aproape de ramele aurii pe care DESIGN.md le interzice: se țin la o linie dublă, fără volute.',
  C: 'Cartea apare doar prin lumina paginilor; cuvintele aprinse sunt sursa de lumină. Ornamentele dispar aproape: linii care se sting spre margini.',
};

function grimoarBoard() {
  const cols = DD.map((d, i) => {
    const x = colX(i);
    return { svg: `${T(x, 156, DIRS[d].short, { size: 18, color: C.text, weight: 700, family: 'Cinzel, serif' })}<g transform="translate(${x + 20} 176) scale(1.08)">${grimoar(d)}</g>${ornaments(d, x + 10, 498)}`,
      html: `<p style="position: absolute; left: ${x}px; top: 716px; width: 410px; margin: 0; font-size: 14px; line-height: 1.45; color: ${C.text}">${NOTE_GRIM[d]}</p>` };
  });
  const body = `<svg width="1440" height="900" viewBox="0 0 1440 900" aria-hidden="true" style="position: absolute; inset: 0">${cols.map((c) => c.svg).join('')}</svg>
${cols.map((c) => c.html).join('\n')}
${header({ kicker: 'Obiecte și rune · grimoarul și ornamentele', title: 'Grimoarul și ornamentele de interfață', sub: 'Cuvintele aprinse sunt cerneala luminoasă din ritual. Ornamentele rămân sobre: aur doar pe interfață, fără rame.', w: 1340 })}`;
  return board({ title: 'Obiecte · grimoarul și ornamentele', body });
}

// staff, sword, dummy
function toiag(d) {
  const S = (l) => shapes(d, l, 'R', 'F');
  return `${pool(30, 300, 60, 'F', d)}${S([
    { tag: 'line', r: 'wood', x1: 30, y1: 300, x2: 30, y2: 62, w: 7 },
    { tag: 'path', r: 'trim', d: 'M24 170 L36 176 M24 180 L36 186 M24 190 L36 196' },
    { tag: 'path', r: 'wood2', d: 'M30 66 Q12 54 14 30 Q20 42 26 46 Z' },
    { tag: 'path', r: 'wood2', d: 'M30 66 Q48 54 46 30 Q40 42 34 46 Z' },
    { tag: 'polygon', r: 'metal2', points: '24,296 36,296 34,306 26,306' },
  ])}${halo(30, 34, 36, 'F', d === 'C' ? 1 : 0.8)}<polygon points="30,12 42,34 30,56 18,34" fill="${FIRE.deep}"${d === 'B' ? '' : ' filter="url(#xGlow)"'}></polygon><polygon points="30,22 36,34 30,46 24,34" fill="${FIRE.core}"></polygon>`;
}
function sabie(d) {
  const S = (l) => shapes(d, l, 'L', 'I');
  const ice = [70, 110, 150, 190, 230].map((y, i) => `<polygon points="30,${y} ${22 - (i % 2) * 3},${y + 6} 30,${y + 12}" fill="${FROST.main}"></polygon>`).join('');
  return `${pool(40, 300, 60, 'I', d)}${S([
    { tag: 'circle', r: 'metal2', cx: 40, cy: 18, rad: 7 },
    { tag: 'line', r: 'wood', x1: 40, y1: 26, x2: 40, y2: 64, w: 7 },
    { tag: 'rect', r: 'metal2', x: 6, y: 64, width: 68, height: 9, rx: 2 },
    { tag: 'polygon', r: 'steel', points: '30,74 50,74 48,262 40,292 32,262' },
    { tag: 'path', r: 'trim', d: 'M40 82 L40 250' },
  ])}<path d="M30 74 L32 262 L40 292" fill="none" stroke="${FROST.main}" stroke-width="3" stroke-linejoin="round"${d === 'B' ? '' : ' filter="url(#xGlow)"'}></path><path d="M31 120 L32 240" stroke="${FROST.core}" stroke-width="1.4"></path>${ice}`;
}
function manechin(d) {
  const S = (l) => shapes(d, l, 'R', 'F');
  return `${S([
    { tag: 'polygon', r: 'wood2', points: '8,300 72,300 60,288 20,288' },
    { tag: 'rect', r: 'wood2', x: 34, y: 120, width: 12, height: 172 },
    { tag: 'rect', r: 'wood2', x: -6, y: 134, width: 92, height: 10, rx: 2 },
    { tag: 'path', r: 'sack', d: 'M16 128 Q40 116 64 128 L68 214 Q40 224 12 214 Z' },
    { tag: 'circle', r: 'sack', cx: 40, cy: 96, rad: 20 },
    { tag: 'path', r: 'trim', d: 'M40 116 L40 220 M22 150 L58 150 M28 96 L52 96' },
  ])}<ellipse cx="50" cy="176" rx="11" ry="14" fill="#0B0A10" opacity=".7"></ellipse>`;
}
const NOTE_OBJ = {
  A: 'Obiectele din același set de plăci ca personajele. Cristalul și muchia sabiei sunt singurele surse de lumină.',
  B: 'Gravate, cu hașură pe partea din umbră: ca ilustrațiile dintr-un manual de arme. Arată bine mari, în Grimoar.',
  C: 'Doar contur și lumină. Manechinul, fără magie, aproape dispare: în Grimoar ar avea nevoie de o lumină de scenă.',
};
function obiecteBoard() {
  const cols = DD.map((d, i) => {
    const x = colX(i);
    return { svg: `${T(x, 156, DIRS[d].short, { size: 18, color: C.text, weight: 700, family: 'Cinzel, serif' })}
<g transform="translate(${x + 30} 190) scale(1.5)">${toiag(d)}</g><g transform="translate(${x + 140} 190) scale(1.5)">${sabie(d)}</g><g transform="translate(${x + 290} 190) scale(1.5)">${manechin(d)}</g>
${label(x + 75, 680, 'Toiag', { size: 13, color: C.text })}${label(x + 75, 698, 'cristal de foc', { size: 12 })}${label(x + 200, 680, 'Sabie lată', { size: 13, color: C.text })}${label(x + 200, 698, 'muchie de gheață', { size: 12 })}${label(x + 350, 680, 'Manechin', { size: 13, color: C.text })}${label(x + 350, 698, 'de antrenament', { size: 12 })}`,
      html: `<p style="position: absolute; left: ${x}px; top: 730px; width: 410px; margin: 0; font-size: 14px; line-height: 1.45; color: ${C.text}">${NOTE_OBJ[d]}</p>` };
  });
  const body = `<svg width="1440" height="900" viewBox="0 0 1440 900" aria-hidden="true" style="position: absolute; inset: 0">${cols.map((c) => c.svg).join('')}</svg>
${cols.map((c) => c.html).join('\n')}
${header({ kicker: 'Obiecte și rune · obiecte', title: 'Toiagul, sabia și manechinul', sub: 'Toiagul Magului cu cristal de foc, sabia lată a Cavalerului cu muchie de gheață, manechinul de antrenament din Grimoar.', w: 1340 })}`;
  return board({ title: 'Obiecte · toiag, sabie, manechin', body });
}

export const PAGE = {
  id: 'obiecte', name: 'Obiecte și rune', boards: [
    ['Obiecte-rune.dc.html', 'Obiecte · cele 14 rune', rune],
    ['Obiecte-stari.dc.html', 'Obiecte · iconițele stărilor', stariIconite],
    ['Obiecte-grimoar.dc.html', 'Obiecte · grimoarul și ornamentele', grimoarBoard],
    ['Obiecte-arme.dc.html', 'Obiecte · toiag, sabie, manechin', obiecteBoard],
  ],
};
