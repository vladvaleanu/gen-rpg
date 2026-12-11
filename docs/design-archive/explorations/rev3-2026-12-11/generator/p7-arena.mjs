import { C, DIRS, FIRE, FROST, label, board, shapes, pool, halo } from './lib.mjs';
import { mag, cav } from './figures.mjs';

const T = (x, y, t, o = {}) => label(x, y, t, { anchor: 'start', ...o });
const flameP = (x, y, s = 1, cls = '') => `<path${cls ? ` class="${cls}"` : ''} d="M${x} ${y} C${x - 14 * s} ${y - 12 * s} ${x - 8 * s} ${y - 30 * s} ${x} ${y - 44 * s} C${x + 8 * s} ${y - 30 * s} ${x + 14 * s} ${y - 12 * s} ${x} ${y}Z" fill="${FIRE.main}"></path><path d="M${x} ${y} C${x - 6 * s} ${y - 6 * s} ${x - 3 * s} ${y - 16 * s} ${x} ${y - 24 * s} C${x + 3 * s} ${y - 16 * s} ${x + 6 * s} ${y - 6 * s} ${x} ${y}Z" fill="${FIRE.core}"></path>`;

function brazier(d, x, y) {
  const S = (l) => shapes(d, l, x < 720 ? 'R' : 'L', 'F');
  return `<circle cx="${x}" cy="${y - 30}" r="60" fill="${FIRE.deep}" opacity="${d === 'C' ? 0.3 : 0.18}" filter="url(#xSoft)"></circle>${pool(x, y + 112, d === 'C' ? 190 : 120, 'F', d, d === 'C')}${S([
    { tag: 'rect', r: 'stone', x: x - 10, y: y, width: 20, height: 112 },
    { tag: 'polygon', r: 'stone2', points: `${x - 26},${y - 10} ${x + 26},${y - 10} ${x + 18},${y + 4} ${x - 18},${y + 4}` },
  ])}<g class="fl">${flameP(x, y - 10, 1.1)}</g>`;
}

function hud() {
  const box = (x, y, w, h, t) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="none" stroke="${C.muted}" stroke-opacity=".55" stroke-dasharray="6 6"></rect>${T(x + 14, y + 24, t, { size: 12 })}`;
  return `${box(24, 24, 430, 92, 'NamePlate · tu')}${box(570, 24, 300, 70, 'TurnTimer')}${box(986, 24, 430, 92, 'NamePlate · adversarul')}`;
}

function sceneA() {
  return `<rect width="1440" height="900" fill="${C.sky}"></rect>
<circle cx="1120" cy="170" r="120" fill="#E9E1CF" opacity=".04"></circle><circle cx="1120" cy="170" r="44" fill="#E9E1CF" opacity=".8"></circle>
<polygon points="0,470 120,330 230,420 380,290 520,410 640,340 780,430 920,300 1060,400 1200,320 1330,420 1440,360 1440,520 0,520" fill="#16131F"></polygon>
<polygon points="0,500 160,410 300,480 470,400 640,490 820,420 1000,490 1180,430 1340,480 1440,440 1440,560 0,560" fill="#1B1726"></polygon>
<rect y="520" width="1440" height="380" fill="#13101A"></rect>
<ellipse cx="720" cy="580" rx="600" ry="78" fill="#1E1A28" stroke="#3A3145" stroke-width="2"></ellipse>
${Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return `<line x1="${720 + Math.cos(a) * 470}" y1="${580 + Math.sin(a) * 56}" x2="${720 + Math.cos(a) * 600}" y2="${580 + Math.sin(a) * 78}" stroke="#2A2433" stroke-width="2"></line>`; }).join('')}
<ellipse cx="720" cy="580" rx="470" ry="56" fill="none" stroke="${C.borderS}" stroke-width="2" stroke-dasharray="2 14"></ellipse>
${brazier('A', 132, 470)}${brazier('A', 1308, 470)}
<g transform="translate(262 284)">${mag('A', 'idle')}</g><g transform="translate(970 284)">${cav('A', 'idle')}</g>`;
}

function sceneB() {
  const L = `stroke="${C.muted}" stroke-width="1.4" fill="${C.sky}"`;
  const col = (x, top, w = 44) => `<rect x="${x}" y="${top}" width="${w}" height="${520 - top}" ${L}></rect><rect x="${x}" y="${top}" width="${w / 2}" height="${520 - top}" fill="url(#xHatch)" opacity=".7"></rect>${Array.from({ length: 3 }, (_, i) => `<line x1="${x + 8 + i * 12}" y1="${top + 10}" x2="${x + 8 + i * 12}" y2="514" stroke="${C.muted}" stroke-opacity=".35"></line>`).join('')}<rect x="${x - 8}" y="${top - 12}" width="${w + 16}" height="12" ${L}></rect>`;
  const floor = Array.from({ length: 13 }, (_, i) => `<line x1="${720 + (i - 6) * 40}" y1="520" x2="${720 + (i - 6) * 260}" y2="900" stroke="${C.muted}" stroke-opacity=".18"></line>`).join('') + [560, 610, 680, 780].map((y) => `<line x1="0" y1="${y}" x2="1440" y2="${y}" stroke="${C.muted}" stroke-opacity=".14"></line>`).join('');
  return `<rect width="1440" height="900" fill="${C.sky}"></rect>
<circle cx="720" cy="250" r="56" fill="none" stroke="${C.muted}" stroke-width="1.4"></circle><path d="M690 210 Q676 250 690 290" stroke="${C.muted}" stroke-opacity=".5" fill="none"></path><circle cx="720" cy="250" r="56" fill="url(#xHatchX)" opacity=".25"></circle>
<path d="M560 520 L560 250 A160 160 0 0 1 880 250 L880 520 L840 520 L840 256 A120 120 0 0 0 600 256 L600 520 Z" ${L}></path><path d="M560 520 L560 250 A160 160 0 0 1 600 140 L600 520Z" fill="url(#xHatch)" opacity=".5"></path>
${col(250, 330)}${col(390, 400, 36)}${col(1040, 370, 40)}<path d="M1150 520 L1150 440 L1170 430 L1180 446 L1194 436 L1194 520Z" ${L}></path>
<line x1="0" y1="520" x2="1440" y2="520" stroke="${C.muted}" stroke-width="1.4"></line>${floor}
${brazier('B', 132, 470)}${brazier('B', 1308, 470)}
<g transform="translate(262 284)">${mag('B', 'idle')}</g><g transform="translate(970 284)">${cav('B', 'idle')}</g>`;
}

function sceneC() {
  const stone = (x, h, w, lit) => `<rect x="${x}" y="${560 - h}" width="${w}" height="${h}" rx="3" fill="#06050A" stroke="url(#xRimF${lit})" stroke-width="2"></rect>`;
  return `<rect width="1440" height="900" fill="${C.sky}"></rect>
<circle cx="1180" cy="200" r="34" fill="#E9E1CF" opacity=".6"></circle><circle cx="1194" cy="192" r="32" fill="${C.sky}"></circle>
<polygon points="0,500 140,452 300,486 520,440 760,480 980,436 1200,476 1440,446 1440,560 0,560" fill="#0A0910"></polygon>
<rect y="540" width="1440" height="360" fill="#050408"></rect>
${stone(36, 150, 34, 'R')}${stone(240, 110, 28, 'R')}${stone(560, 70, 22, 'R')}${stone(860, 74, 22, 'L')}${stone(1180, 110, 28, 'L')}${stone(1370, 150, 34, 'L')}
${brazier('C', 132, 470)}${brazier('C', 1308, 470)}
<g transform="translate(262 284)">${mag('C', 'idle')}</g><g transform="translate(970 284)">${cav('C', 'idle')}</g>`;
}

const NOTES = {
  A: { name: 'Cercul de piatră', items: [
    ['Lizibilitate', 'Cercul de piatră arată unde e lupta; munții în două trepte dau adâncime fără detalii.'],
    ['PixiJS', 'Fundal static, desenat o dată; doar flăcările și petele de lumină se mișcă.'],
    ['Anti-slop', 'Aproape fără decor: fără stele, fără ceață animată. Luna e un disc mat.'],
    ['Față de stilul de acum', 'E arena din mockup; inelul punctat trece din aur în violet, pentru că aurul e al interfeței.'],
  ] },
  B: { name: 'Ruinele', items: [
    ['Lizibilitate', 'Arcul din spate încadrează duelul, dar liniile de fundal concurează cu personajele gravate.'],
    ['PixiJS', 'Fundalul se coace o dată; liniile de pardoseală sunt gratuite. Fără animație pe decor.'],
    ['Anti-slop', 'Ruină cu arc și lună: clișeu ușor de recunoscut. Se salvează prin desenul sobru, fără vegetație și fără ceață.'],
    ['Față de stilul de acum', 'Schimbă cel mai mult arena: din plăci de culoare în gravură.'],
  ] },
  C: { name: 'Platoul de cenușă', items: [
    ['Lizibilitate', 'Totul e negru în afară de lumină: duelul se vede doar unde ard braziere și vrăji.'],
    ['PixiJS', 'Cel mai ieftin fundal, dar lumina de pe sol și conturul pietrelor trebuie să urmeze vraja activă.'],
    ['Anti-slop', 'Pietre simple, semilună subțire, nimic decorativ. Riscul: un ecran prea gol când nu zboară nicio vrajă.'],
    ['Față de stilul de acum', 'Mai întunecat decât mockup-ul; HUD-ul devine cel mai luminos lucru de pe ecran între ture.'],
  ] },
};

function arena(d) {
  const N = NOTES[d];
  const scene = { A: sceneA, B: sceneB, C: sceneC }[d]();
  const dock = `<section style="position: absolute; left: 24px; top: 628px; width: 1392px; height: 248px; box-sizing: border-box; padding: 18px 22px; display: flex; flex-direction: column; gap: 12px; background: rgba(21,17,29,.9); border: 1px dashed rgba(166,156,184,.55); border-radius: 16px">
<div style="display: flex; justify-content: space-between; align-items: baseline; gap: 16px"><h1 style="margin: 0; font-family: Cinzel, serif; font-size: 24px; font-weight: 700; color: ${C.text}">Arena ${d} · ${N.name}</h1><span style="font-size: 12px; color: ${C.muted}">Locul dock-ului din ecranul de luptă: 248 px. Scena trebuie să trăiască deasupra lui.</span></div>
<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 20px">${N.items.map(([l, t]) => `<div style="display: flex; flex-direction: column; gap: 4px"><h3 style="margin: 0; font-size: 13px; font-weight: 600; color: ${C.gold}">${l}</h3><p style="margin: 0; font-size: 14px; line-height: 1.45; color: ${C.text}">${t}</p></div>`).join('')}</div>
</section>`;
  const css = '.fl{transform-box:fill-box;transform-origin:50% 100%;animation:fl .35s ease-in-out infinite alternate}@keyframes fl{from{transform:scaleY(.9)}to{transform:scaleY(1.08)}}@media (prefers-reduced-motion: reduce){.fl{animation:none}}';
  const body = `<svg width="1440" height="900" viewBox="0 0 1440 900" aria-hidden="true" style="position: absolute; inset: 0">${scene}${hud()}</svg>
${dock}`;
  return board({ title: `Arena · ${N.name}`, css, body });
}

export const PAGE = {
  id: 'arena', name: 'Arena', boards: ['A', 'B', 'C'].map((d) => [`Arena-${d}.dc.html`, `Arena · ${d} · ${NOTES[d].name}`, () => arena(d)]),
};
