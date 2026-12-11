import { C, DIRS, header, note, label, board } from './lib.mjs';
import { mag, cav, portrait } from './figures.mjs';

export const NOTES = {
  A: [
    ['Lizibilitate', 'Siluete clare la orice mărime: conul cu glugă și armura în trepte se deosebesc și la 60 px. Fețele plate se văd bine și pe ecrane slabe.'],
    ['PixiJS', 'Cel mai ieftin: poligoane în Graphics, desenate o dată și păstrate ca textură. Doar miezurile magice primesc glow, printr-un singur filtru partajat.'],
    ['Anti-slop', 'Puține forme, desenate de mână, ușor de verificat. Riscul: fără proporții lucrate, pare un joc generic din plăci.'],
    ['Față de stilul de acum', 'E stilul mockup-ului de luptă, curățat: tivul auriu de pe robă devine violet stins, pentru că aurul e doar al interfeței.'],
  ],
  B: [
    ['Lizibilitate', 'Foarte bună de aproape (portrete, grimoar). Sub 80 px hașura se amestecă: în scenă liniile trebuie îngroșate.'],
    ['PixiJS', 'Multe segmente. Hașura se desenează o dată și se coace în textură; liniile nu se pot anima ieftin, deci pozele se schimbă prin cadre, nu prin deformare.'],
    ['Anti-slop', 'Cea mai „desenată de mână”: nu se confundă cu o imagine generată și leagă personajele de cerneala grimoarului.'],
    ['Față de stilul de acum', 'Scena trece din plăci de culoare în desen cu peniță. Paleta rămâne; textura liniilor devine noul decor.'],
  ],
  C: [
    ['Lizibilitate', 'Clasa se citește doar din contur și din punctele de lumină (ochi, cristal, muchia sabiei). Pozele trebuie exagerate ca să se distingă.'],
    ['PixiJS', 'Corpurile sunt forme negre, ieftine. Lumina de contur urmează vraja activă: un gradient pe contur pentru fiecare personaj sau un shader mic.'],
    ['Anti-slop', '„Lumina vine doar din magie”, dus până la capăt. Riscul: dramatism de afiș, dacă glow-ul scapă de sub control.'],
    ['Față de stilul de acum', 'Mai întunecat decât mockup-ul. Detaliile rămân doar în HUD, deci contrastul dintre scenă și interfață crește.'],
  ],
};

const hud = (d) => `<div style="margin-top: auto; display: flex; flex-direction: column; gap: 8px; padding-top: 14px; border-top: 1px solid ${C.border}"><h3 style="margin: 0; font-size: 13px; font-weight: 600; color: ${C.gold}">În placa de nume, la 64 px</h3><svg width="296" height="72" viewBox="0 0 296 72" aria-hidden="true"><g transform="translate(36 36) scale(.381)">${portrait(d, 'mag', 84, 'h')}</g><g transform="translate(112 36) scale(.381)">${portrait(d, 'cav', 84, 'h')}</g><text x="160" y="32" fill="${C.muted}" font-size="13" font-family="Inter, sans-serif">Aceleași desene,</text><text x="160" y="50" fill="${C.muted}" font-size="13" font-family="Inter, sans-serif">micșorate.</text></svg></div>`;

export function personaje(d) {
  const D = DIRS[d];
  const xs = [350, 600, 850];
  const poses = [['idle', 'Repaus'], ['cast', 'Aruncare'], ['hit', 'Lovit · recul 8 px']];
  const rowMag = 470, rowCav = 806;
  const ground = (y) => `<line x1="250" y1="${y}" x2="1000" y2="${y}" stroke="${d === 'B' ? C.muted : '#2A2433'}" stroke-opacity="${d === 'B' ? 0.5 : 1}" stroke-width="1.5"></line>`;
  const svg = `<svg width="1440" height="900" viewBox="0 0 1440 900" aria-hidden="true" style="position: absolute; inset: 0">
${ground(rowMag)}${ground(rowCav)}
${label(48, 212, 'Mag de Cenușă', { anchor: 'start', size: 18, color: C.text, weight: 700, family: 'Cinzel, serif' })}
${label(48, 232, 'foc · toiag cu cristal · ochi chihlimbar', { anchor: 'start', size: 13 })}
<g transform="translate(150 344)">${portrait(d, 'mag', 84)}</g>
${label(150, 456, 'Portret', {})}
${poses.map(([p, t], i) => `<g transform="translate(${xs[i] - 100} ${rowMag - 290})">${mag(d, p)}</g>${label(xs[i], rowMag + 26, t)}`).join('\n')}
${label(48, 546, 'Cavaler de Ger', { anchor: 'start', size: 18, color: C.text, weight: 700, family: 'Cinzel, serif' })}
${label(48, 566, 'ger · coif cu vizieră', { anchor: 'start', size: 13 })}${label(48, 584, 'sabie cu muchie de gheață', { anchor: 'start', size: 13 })}
<g transform="translate(150 680)">${portrait(d, 'cav', 84)}</g>
${label(150, 792, 'Portret', {})}
${poses.map(([p, t], i) => `<g transform="translate(${xs[i] - 110} ${rowCav - 290})">${cav(d, p)}</g>${label(xs[i], rowCav + 26, t)}`).join('\n')}
</svg>`;
  const body = `${svg}
${header({ kicker: `Personaje · direcția ${d}`, title: D.name, sub: 'Portret, repaus, aruncare, lovit. Lumina vine doar din cristal, din ochi și din muchia sabiei.' })}
${note({ x: 1060, y: 150, w: 340, h: 712, items: NOTES[d], extra: hud(d) })}`;
  return board({ title: `Personaje · ${D.name}`, body });
}
