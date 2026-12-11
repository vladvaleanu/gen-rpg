// Builds the canvas files: project/*.dc.html, project/canvas.json, preview/*.html.
import fs from 'node:fs';
import path from 'node:path';
import { personaje } from './p1-personaje.mjs';

const ROOT = path.resolve(import.meta.dirname, '../canvas');
const only = process.argv.slice(2);

// page id, page name, boards: [file, title, builder]
export const PAGES = [
  { id: 'personaje', name: 'Personaje', boards: [
    ['Main.dc.html', 'Personaje · A · Geometric plat', () => personaje('A')],
    ['Personaje-B.dc.html', 'Personaje · B · Linie gravată', () => personaje('B')],
    ['Personaje-C.dc.html', 'Personaje · C · Siluetă și lumină', () => personaje('C')],
  ] },
];

const extra = await Promise.all(
  ['p2-creaturi.mjs', 'p3-efecte.mjs', 'p4-animatii.mjs', 'p5-atacuri.mjs', 'p6-obiecte.mjs', 'p7-arena.mjs', 'p8-directii.mjs', 'p9-public.mjs', 'p10-salut.mjs', 'p11-cutout.mjs', 'p12-recuzita.mjs']
    .filter((f) => fs.existsSync(path.join(import.meta.dirname, f)))
    .map((f) => import(`./${f}`)),
);
for (const m of extra) { if (m.PAGE) PAGES.push(m.PAGE); if (m.PAGES_REC) PAGES.push(...m.PAGES_REC); }

fs.mkdirSync(path.join(ROOT, 'project'), { recursive: true });
fs.mkdirSync(path.join(ROOT, 'preview'), { recursive: true });

const boards = {}, order = [], notes = {};
const W = 1440, H = 900, GAP = 80, ROWGAP = 320;
let built = [];
PAGES.forEach((pg, pi) => {
  const y = 0;
  pg.boards.forEach(([file, title, fn, pos], i) => {
    boards[file] = { x: (pos?.col ?? i) * (W + GAP), y: y + (pos?.row ?? 0) * (H + 120), w: W, h: H, title, page: pg.id };
    order.push(file);
    if (only.length && !only.includes(pg.id)) return;
    const { dc, preview } = fn();
    fs.writeFileSync(path.join(ROOT, 'project', file), dc);
    fs.writeFileSync(path.join(ROOT, 'preview', file.replace('.dc.html', '.html')), preview);
    built.push(file);
  });
  const rowW = Math.max(...pg.boards.map((b, i) => (b[3]?.col ?? i) + 1)) * (W + GAP) - GAP;
  notes[`t-${pg.id}`] = { x: 0, y: -300, text: `${pi + 1}. ${pg.title ?? pg.name}`, kind: 'title1', maxW: rowW, page: pg.id };
});

notes['citeste'] = { x: 3 * (W + GAP), y: 0, w: 440, size: 'm', fill: 'gray', page: 'personaje', text: 'Cum citești canvasul: fiecare pagină arată același subiect în trei direcții, A · Geometric plat, B · Linie gravată, C · Siluetă și lumină. Mecanica, cifrele și timpii vin din DESIGN.md și sunt aceiași peste tot; se schimbă doar desenul. Comparația, recomandarea și întrebările sunt pe pagina 8, Direcții.' };
notes['aleasa'] = { x: 2 * (W + GAP), y: 0, w: 440, size: 'm', fill: 'green', page: 'directii', text: 'Direcția aleasă de Vlad (11 dec 2026): A · Geometric plat ca bază, lumina din C doar în momentele de magie, cerneala din B doar în Grimoar, în cercul de rune și la runele mari. E în DESIGN.md, „Direcția vizuală”. Paginile 9–11 sunt desenate în ea.' };
notes['rev2'] = { x: 4 * (W + GAP), y: 0, w: 440, size: 'm', fill: 'gray', page: 'public', text: 'Revizia 2, în direcția aleasă: publicul arenei (pagina 9), salutul de final (10) și scheletul cut-out al Cavalerului (11). Regulile favoarei și ale crainicului sunt în DESIGN.md, „Publicul arenei”. Lumina vine doar din duel.' };
notes['rev3'] = { x: W + GAP, y: 0, w: 440, size: 'm', fill: 'gray', page: 'recuzita-stil', text: 'Revizia 3, recuzita: obiectele aruncate se văd (DESIGN.md, „Recuzita”; decizia 0005). Stilul (12), primul set de zece obiecte (13), pizza în flăcări în ecranul de luptă (14) și obiectul adus pe loc (15). Mecanica nu se schimbă: pizza e tot Proiectil.' };
const canvasPath = path.join(ROOT, 'project', 'canvas.json');
const prev = fs.existsSync(canvasPath) ? JSON.parse(fs.readFileSync(canvasPath, 'utf8')) : null;
const canvas = {
  v: 3,
  createdOnFiles: prev?.createdOnFiles ?? { v: 1, at: new Date().toISOString().replace(/\.\d+Z$/, 'Z') },
  title: 'Arena de Cenușă — explorări vizuale',
  launch: { view: 'canvas', page: 'recuzita-lupta' },
  pages: PAGES.map((p) => ({ id: p.id, name: `${PAGES.indexOf(p) + 1}. ${p.name}` })),
  boards,
  order,
  notes,
  designSystems: prev?.designSystems?.length ? prev.designSystems.map((d) => ({ ...d, version: '1797023203-4ce5', copiedAt: d.version === '1797023203-4ce5' ? d.copiedAt : new Date().toISOString().replace(/\.\d+Z$/, 'Z') })) : [{ title: 'Arena de Cenușă — design system', namespace: 'arena-de-cenusa', artifact: 'https://claude.ai/artifact/MpsRM9v9ArLbkoKAtK9GPa', version: '1797019243-bda2', copiedAt: new Date().toISOString().replace(/\.\d+Z$/, 'Z') }],
};
fs.writeFileSync(canvasPath, JSON.stringify(canvas, null, 1));
console.log('built', built.length, 'boards:', built.join(', '));
