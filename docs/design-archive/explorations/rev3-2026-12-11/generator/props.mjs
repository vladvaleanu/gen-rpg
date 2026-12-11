// Props (recuzita): detailed vector objects in a 120 x 120 box, plus procedural element overlays.
import { FIRE, FROST } from './lib.mjs';
import { flame } from './vfx.mjs';
import { rng } from './crowd.mjs';

const lg = (id, stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"></stop>`).join('')}</linearGradient>`;
const rg = (id, stops, cx = 0.5, cy = 0.5, r = 0.5, fx = cx, fy = cy) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}" fx="${fx}" fy="${fy}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"></stop>`).join('')}</radialGradient>`;

// Shared gradients for every prop (identical everywhere, so ids may repeat).
export function propDefs() {
  return `<svg width="0" height="0" aria-hidden="true" style="position: absolute"><defs>
${rg('pzTop', [[0, '#C9925A'], [0.7, '#A66E3C'], [1, '#7E4E28']], 0.45, 0.4, 0.6)}
${lg('pzSide', [[0, '#7E4E28'], [1, '#3E2412']])}
${rg('pzCheese', [[0, '#F0D488'], [0.6, '#D9AE52'], [1, '#B07E2E']], 0.42, 0.38, 0.65)}
${rg('pzPep', [[0, '#B8493C'], [0.75, '#8A2A20'], [1, '#5E1A14']], 0.4, 0.35, 0.6)}
${lg('pzBasil', [[0, '#6E8E4C'], [1, '#33502A']], 0, 0, 1, 1)}
${lg('stA', [[0, '#9A938A'], [1, '#6A645C']], 0, 0, 1, 1)}${lg('stB', [[0, '#6A645E'], [1, '#3C3835']], 0, 0, 1, 1)}${lg('stC', [[0, '#57514C'], [1, '#2E2B29']], 0, 0, 1, 1)}
${rg('brTop', [[0, '#D59A58'], [0.6, '#A8692F'], [1, '#6E3E1A']], 0.42, 0.32, 0.62)}
${lg('brCut', [[0, '#EBCF98'], [1, '#C49A60']])}
${lg('bkCover', [[0, '#7A3C36'], [1, '#3E1C1A']], 0, 0, 1, 1)}${lg('bkPages', [[0, '#E2D6BA'], [1, '#A6977A']])}${lg('bkSpine', [[0, '#4E2622'], [1, '#2A1210']])}
${lg('mgBody', [[0, '#4E4238'], [0.35, '#9C8A76'], [0.55, '#B4A28C'], [1, '#4A3E34']], 0, 0, 1, 0)}
${lg('chTop', [[0, '#B07A48'], [1, '#7A4E2C']], 0, 0, 1, 1)}${lg('chSide', [[0, '#6E4426'], [1, '#3E2414']])}
${lg('fsBody', [[0, '#55665C'], [0.55, '#8E9A86'], [0.8, '#CDC6AC'], [1, '#B4AC92']])}${lg('fsFin', [[0, '#6E7E70'], [1, '#3E4A42']])}
${lg('ptBody', [[0, '#5E321C'], [0.3, '#A8643C'], [0.55, '#BE784A'], [1, '#5A2E1A']], 0, 0, 1, 0)}
${lg('hsIron', [[0, '#A2A2AA'], [0.5, '#6E6E76'], [1, '#3E3E46']], 0, 0, 1, 1)}
${lg('lgBark', [[0, '#7A5C40'], [1, '#33241A']])}${rg('lgEnd', [[0, '#D8AE76'], [0.8, '#B08250'], [1, '#7A5432']], 0.45, 0.45, 0.6)}
${lg('tpBody', [[0, '#7E9492'], [0.5, '#5A6E6C'], [1, '#2C3836']], 0, 0, 1, 1)}
${lg('fxF', [[0, FIRE.core, 0.32], [0.5, FIRE.main, 0.16], [1, FIRE.deep, 0.42]])}
${lg('fxI', [[0, FROST.core, 0.42], [0.6, FROST.main, 0.2], [1, FROST.deep, 0.55]])}
</defs></svg>`;
}

const shadow = (cx = 60, cy = 100, rx = 44) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${rx * 0.13}" fill="#000" opacity=".45"></ellipse>`;
const INK = '#21140C';

// ---------- pizza, three detail levels ----------
const PZ_SIL = 'M8 58 A52 31 0 0 1 112 58 L112 66 A52 31 0 0 1 8 66 Z';
const PEP = [[40, 50], [66, 44], [84, 58], [58, 66], [34, 66], [76, 74]];
function pizza1() {
  return `${shadow(60, 98, 46)}<path d="${PZ_SIL}" fill="#7A4E2A" stroke="${INK}" stroke-width="2"></path><ellipse cx="60" cy="58" rx="52" ry="31" fill="#B07A45" stroke="${INK}" stroke-width="2"></ellipse><ellipse cx="60" cy="58" rx="42" ry="23" fill="#D4A54A"></ellipse>${PEP.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6.5" ry="4.2" fill="#8E2B22"></ellipse>`).join('')}`;
}
function pizza2() {
  const cheese = 'M22 58 C20 46 34 38 50 37 C62 33 80 36 92 44 C101 50 100 62 94 68 C86 77 70 80 56 80 C40 80 26 72 22 58 Z';
  const bub = [[24, 44], [44, 31], [70, 30], [94, 38], [104, 54], [18, 62]];
  const chars = [[30, 40], [86, 34], [102, 62], [16, 54], [56, 29]];
  const cuts = [[60, 58, 60, 28], [60, 58, 104, 64], [60, 58, 26, 80]];
  return `${shadow(60, 99, 46)}<path d="${PZ_SIL}" fill="url(#pzSide)"></path>
<ellipse cx="60" cy="58" rx="52" ry="31" fill="url(#pzTop)"></ellipse>
${bub.map(([x, y]) => `<path d="M${x - 5} ${y + 1} Q${x} ${y - 4} ${x + 5} ${y + 1}" stroke="#E2B27A" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".8"></path>`).join('')}
${chars.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="1.5" fill="#4A2C16" opacity=".7"></ellipse>`).join('')}
<ellipse cx="60" cy="58" rx="43" ry="24" fill="#9A3626"></ellipse>
<path d="${cheese}" fill="url(#pzCheese)"></path>
<ellipse cx="38" cy="58" rx="5" ry="2.6" fill="#9A3626"></ellipse><ellipse cx="72" cy="56" rx="4" ry="2.2" fill="#9A3626"></ellipse>
${cuts.map(([a, b, c, d]) => `<path d="M${a} ${b} L${c} ${d}" stroke="#7A4A22" stroke-width="1.2" opacity=".55"></path>`).join('')}
${PEP.map(([x, y]) => `<ellipse cx="${x}" cy="${y + 1}" rx="7" ry="4.4" fill="#4A160F" opacity=".5"></ellipse><ellipse cx="${x}" cy="${y}" rx="6.8" ry="4.3" fill="url(#pzPep)"></ellipse><ellipse cx="${x - 2}" cy="${y - 1.4}" rx="2.2" ry="1" fill="#D46A5A" opacity=".7"></ellipse>`).join('')}
${[[50, 52, -20], [70, 62, 25], [46, 72, 10]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-7 0 Q0 -6 7 0 Q0 5 -7 0 Z" fill="url(#pzBasil)"></path><path d="M-6 0 L6 0" stroke="#2A4020" stroke-width=".8"></path></g>`).join('')}
<path d="${PZ_SIL}" fill="none" stroke="${INK}" stroke-width="1.5"></path><path d="M8 58 A52 31 0 0 0 112 58" fill="none" stroke="${INK}" stroke-width="1" opacity=".6"></path>`;
}
function pizza3() {
  const r = rng(17);
  const specks = Array.from({ length: 70 }, () => { const a = r() * Math.PI * 2, d = Math.sqrt(r()); return [60 + Math.cos(a) * 40 * d, 58 + Math.sin(a) * 22 * d]; });
  const crumbs = Array.from({ length: 46 }, () => { const a = r() * Math.PI * 2; return [60 + Math.cos(a) * (46 + r() * 4), 58 + Math.sin(a) * (27 + r() * 2.5)]; });
  const strings = `<path d="M96 66 Q100 76 98 84 M90 72 Q92 80 89 88 M28 72 Q26 80 29 86" stroke="#E6C46C" stroke-width="2.2" fill="none" stroke-linecap="round"></path>`;
  const curls = PEP.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6.8" ry="4.3" fill="none" stroke="#3E120C" stroke-width="1.1"></ellipse><circle cx="${x + 2}" cy="${y + 1}" r=".9" fill="#E8C48A" opacity=".8"></circle><circle cx="${x - 1}" cy="${y + 1.6}" r=".7" fill="#E8C48A" opacity=".7"></circle>`).join('');
  const oil = `<path d="M44 46 Q52 42 58 46 M64 70 Q72 68 78 70" stroke="#FFF2C8" stroke-width="1.4" fill="none" opacity=".5" stroke-linecap="round"></path>`;
  return `${pizza2()}${crumbs.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.6 + r() * 0.9).toFixed(1)}" fill="${r() > 0.5 ? '#5A361A' : '#D9A86E'}" opacity=".75"></circle>`).join('')}${specks.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r=".55" fill="${r() > 0.4 ? '#3A4A26' : '#6A2A18'}"></circle>`).join('')}${curls}${oil}${strings}`;
}

// ---------- the first set ----------
function bolovan() {
  return `${shadow(58, 101, 46)}<path d="M18 92 L10 64 L26 34 L56 22 L88 28 L108 52 L104 84 L78 98 L40 100 Z" fill="url(#stB)"></path>
<path d="M10 64 L26 34 L56 22 L50 54 L22 70 Z" fill="url(#stA)"></path><path d="M56 22 L88 28 L108 52 L74 58 L50 54 Z" fill="url(#stA)" opacity=".75"></path>
<path d="M74 58 L108 52 L104 84 L78 98 Z" fill="url(#stC)"></path><path d="M22 70 L50 54 L74 58 L78 98 L40 100 L18 92 Z" fill="url(#stB)"></path>
<path d="M36 40 L44 52 L40 64 M82 66 L90 76 L88 88 M58 70 L62 80" stroke="#24201E" stroke-width="1.3" fill="none"></path>
<path d="M26 34 L56 22 L88 28" stroke="#B4ACA0" stroke-width="1.2" fill="none" opacity=".6"></path>
${[[30, 52, 4], [36, 56, 2.5], [64, 36, 3]].map(([x, y, rr]) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="#7A8064" opacity=".55"></circle>`).join('')}
<path d="M18 92 L10 64 L26 34 L56 22 L88 28 L108 52 L104 84 L78 98 L40 100 Z" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"></path>`;
}
function paine() {
  const sil = 'M14 70 C12 46 34 30 60 30 C86 30 108 46 106 70 C104 84 90 92 60 92 C30 92 16 84 14 70 Z';
  const cuts = [[30, 52, 44, 42], [48, 46, 66, 38], [68, 46, 86, 44]];
  const r = rng(4);
  return `${shadow(60, 98, 48)}<path d="${sil}" fill="url(#brTop)"></path><path d="M14 70 C16 84 30 92 60 92 C90 92 104 84 106 70 C100 80 84 86 60 86 C36 86 20 80 14 70 Z" fill="#5A3416" opacity=".6"></path>
${cuts.map(([a, b, c, d]) => `<path d="M${a} ${b} Q${(a + c) / 2} ${Math.min(b, d) - 8} ${c} ${d} Q${(a + c) / 2} ${Math.min(b, d) - 2} ${a} ${b} Z" fill="url(#brCut)" stroke="#6E3E1A" stroke-width="1"></path>`).join('')}
${Array.from({ length: 30 }, () => `<circle cx="${(30 + r() * 60).toFixed(1)}" cy="${(36 + r() * 22).toFixed(1)}" r="${(0.5 + r() * 0.8).toFixed(1)}" fill="#F2E6CC" opacity=".55"></circle>`).join('')}
<path d="${sil}" fill="none" stroke="${INK}" stroke-width="1.5"></path>`;
}
function carte() {
  return `${shadow(62, 96, 46)}<path d="M20 50 L48 70 L48 86 L20 66 Z" fill="url(#bkSpine)"></path>${[56, 62, 68, 74].map((y) => `<path d="M20 ${y - 6} L48 ${y + 14}" stroke="#6A3430" stroke-width="1.6"></path>`).join('')}
<path d="M48 70 L104 54 L104 68 L48 86 Z" fill="url(#bkPages)"></path>${[59, 63, 67, 71, 75, 79].map((y, i) => `<path d="M50 ${y + 8 - i * 0.2} L102 ${y - 6}" stroke="#8A7A5E" stroke-width=".6" opacity=".7"></path>`).join('')}
<path d="M20 50 L76 34 L104 54 L48 70 Z" fill="url(#bkCover)"></path><path d="M30 50 L74 38 L94 53 L50 65 Z" fill="none" stroke="#2A1210" stroke-width="1.2" opacity=".8"></path>
<path d="M62 52 L68 46 L74 52 L68 58 Z" fill="none" stroke="#8A6A40" stroke-width="1.2"></path>
${[[20, 50, 1, 1], [76, 34, -1, 1], [104, 54, -1, -1]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.2" fill="#8A8270" stroke="${INK}" stroke-width=".8"></circle>`).join('')}
<path d="M88 49 L94 64 L98 64 L92 47 Z" fill="#5A4A3A" stroke="${INK}" stroke-width=".8"></path>
<path d="M20 50 L76 34 L104 54 L104 68 L48 86 L20 66 Z" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"></path>`;
}
function cana() {
  return `${shadow(60, 100, 36)}<path d="M84 50 C106 50 106 82 84 82" fill="none" stroke="#3E342C" stroke-width="12" stroke-linecap="round"></path><path d="M84 50 C106 50 106 82 84 82" fill="none" stroke="#8C7A66" stroke-width="7" stroke-linecap="round"></path>
<path d="M32 38 L32 92 A26 8 0 0 0 84 92 L84 38 Z" fill="url(#mgBody)"></path><path d="M32 38 L32 52 A26 8 0 0 0 84 52 L84 38 Z" fill="#C4B29A" opacity=".35"></path>
<ellipse cx="58" cy="38" rx="26" ry="8" fill="#2A201A" stroke="#C8B6A0" stroke-width="2"></ellipse><path d="M48 54 Q50 64 47 70 M70 55 Q71 62 69 66" stroke="#D8C8B2" stroke-width="1.4" fill="none" opacity=".45"></path>
<path d="M36 70 L80 70" stroke="#4A3E34" stroke-width="1" opacity=".6"></path><path d="M78 40 L82 44 L80 46" fill="#2A201A"></path>
<path d="M32 38 L32 92 A26 8 0 0 0 84 92 L84 38 A26 8 0 0 0 32 38 Z" fill="none" stroke="${INK}" stroke-width="1.5"></path>`;
}
function scaun() {
  const leg = (x1, y1, x2, y2) => `<path d="M${x1} ${y1} L${x1 + 5} ${y1} L${x2 + 4} ${y2} L${x2} ${y2} Z" fill="url(#chSide)" stroke="${INK}" stroke-width="1"></path>`;
  return `${shadow(62, 104, 44)}${leg(30, 64, 28, 102)}${leg(70, 56, 70, 92)}
<path d="M30 64 L30 10 L36 8 L36 62 Z" fill="url(#chTop)" stroke="${INK}" stroke-width="1"></path><path d="M70 56 L70 2 L76 0 L76 54 Z" fill="url(#chTop)" stroke="${INK}" stroke-width="1"></path>
<path d="M33 22 L73 12 L73 20 L33 30 Z" fill="url(#chTop)" stroke="${INK}" stroke-width="1"></path><path d="M33 40 L73 30 L73 37 L33 47 Z" fill="url(#chTop)" stroke="${INK}" stroke-width="1"></path>
<path d="M28 62 L72 52 L96 62 L52 74 Z" fill="url(#chTop)"></path><path d="M28 62 L52 74 L52 80 L28 68 Z" fill="url(#chSide)"></path><path d="M52 74 L96 62 L96 68 L52 80 Z" fill="#5A3820"></path>
${[[36, 63, 62, 56], [42, 66, 70, 59], [48, 69, 80, 61]].map(([a, b, c, d]) => `<path d="M${a} ${b} Q${(a + c) / 2} ${b - 3} ${c} ${d}" stroke="#5E3A1E" stroke-width=".8" fill="none" opacity=".7"></path>`).join('')}
<path d="M28 62 L72 52 L96 62 L96 68 L52 80 L28 68 Z" fill="none" stroke="${INK}" stroke-width="1.3"></path>${leg(50, 80, 48, 112)}${leg(90, 68, 92, 104)}`;
}
function peste() {
  const body = 'M12 62 C28 36 70 32 92 56 C72 84 30 88 12 62 Z';
  const scales = Array.from({ length: 5 }, (_, i) => Array.from({ length: 3 }, (_, j) => `<path d="M${34 + i * 10} ${52 + j * 8} q4 4 0 8" stroke="#3E4A42" stroke-width=".9" fill="none" opacity=".55"></path>`).join('')).join('');
  return `${shadow(56, 96, 46)}<path d="M90 58 L114 40 Q104 60 114 80 Z" fill="url(#fsFin)" stroke="${INK}" stroke-width="1.2"></path><path d="M96 56 L110 46 M96 60 L111 62 M96 64 L110 74" stroke="#2E3832" stroke-width=".8"></path>
<path d="M40 42 Q52 24 70 38 Z" fill="url(#fsFin)" stroke="${INK}" stroke-width="1"></path>
<path d="${body}" fill="url(#fsBody)"></path>${scales}<path d="M22 64 Q52 58 88 58" stroke="#E8E2CC" stroke-width="1" fill="none" opacity=".5"></path>
<path d="M30 52 Q36 62 30 72" stroke="#2E3832" stroke-width="1.4" fill="none"></path><path d="M44 72 Q52 82 60 74 Z" fill="url(#fsFin)" stroke="${INK}" stroke-width=".8"></path>
<circle cx="22" cy="58" r="4.2" fill="#E8E2D0" stroke="${INK}" stroke-width=".8"></circle><circle cx="21.4" cy="58" r="2.2" fill="#14120F"></circle><circle cx="20.6" cy="57" r=".8" fill="#FFF"></circle>
<path d="M12 62 Q15 64 18 65" stroke="${INK}" stroke-width="1.2" fill="none"></path><path d="${body}" fill="none" stroke="${INK}" stroke-width="1.5"></path>`;
}
function oala() {
  const body = 'M24 50 C18 72 30 98 60 98 C90 98 102 72 96 50 Z';
  return `${shadow(60, 101, 40)}<path d="M24 56 C10 56 10 72 22 74" fill="none" stroke="#5A2E1A" stroke-width="6" stroke-linecap="round"></path><path d="M96 56 C110 56 110 72 98 74" fill="none" stroke="#5A2E1A" stroke-width="6" stroke-linecap="round"></path>
<path d="${body}" fill="url(#ptBody)"></path>${[70, 76].map((y) => `<path d="M${22 + (y - 70) * 0.2} ${y} Q60 ${y + 10} ${98 - (y - 70) * 0.2} ${y}" stroke="#5A2E1A" stroke-width="1.2" fill="none"></path>`).join('')}
${Array.from({ length: 9 }, (_, i) => `<path d="M${30 + i * 7.5} ${78 + Math.sin(i) * 1} l2 4" stroke="#E0A070" stroke-width="1" opacity=".5"></path>`).join('')}
<ellipse cx="60" cy="48" rx="38" ry="10" fill="#C27A4C" stroke="${INK}" stroke-width="1.2"></ellipse><ellipse cx="60" cy="48" rx="31" ry="7" fill="#24140C"></ellipse>
<path d="M40 60 Q44 74 42 86" stroke="#E6A27A" stroke-width="2" fill="none" opacity=".35"></path><path d="${body}" fill="none" stroke="${INK}" stroke-width="1.5"></path>`;
}
function potcoava() {
  const d = 'M30 24 C12 58 22 98 60 100 C98 98 108 58 90 24 L74 24 C86 54 82 82 60 84 C38 82 34 54 46 24 Z';
  const holes = [[34, 40], [30, 58], [36, 76], [86, 40], [90, 58], [84, 76]];
  return `${shadow(60, 104, 40)}<path d="${d}" fill="url(#hsIron)"></path><path d="M38 26 C22 58 30 92 60 94 C90 92 98 58 82 26" fill="none" stroke="#34343A" stroke-width="2.4" opacity=".7"></path>
${holes.map(([x, y]) => `<rect x="${x - 2.2}" y="${y - 3.5}" width="4.4" height="7" rx="1.6" fill="#1A1A1E"></rect>`).join('')}
<path d="M28 34 C20 60 28 88 50 96" stroke="#CFCFD6" stroke-width="1.6" fill="none" opacity=".45"></path>${[[44, 90, 4], [92, 66, 3], [70, 94, 3]].map(([x, y, rr]) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="#7A4A30" opacity=".55"></circle>`).join('')}
<path d="${d}" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"></path>`;
}
function butuc() {
  const r = rng(8);
  const bark = Array.from({ length: 9 }, (_, i) => { const x = 22 + i * 8 + (r() - 0.5) * 3; return `<path d="M${x} ${42 + (r() - 0.5) * 4} Q${x + 3} 64 ${x - 1} ${88 + (r() - 0.5) * 4}" stroke="#2A1C12" stroke-width="${(1 + r()).toFixed(1)}" fill="none" opacity=".7"></path>`; }).join('');
  return `${shadow(60, 102, 50)}<path d="M18 46 L92 38 L92 92 L18 96 A12 25 0 0 1 18 46 Z" fill="url(#lgBark)"></path>${bark}<ellipse cx="44" cy="58" rx="5" ry="3.5" fill="#2A1C12"></ellipse><ellipse cx="44" cy="58" rx="2.4" ry="1.6" fill="#7A5C40"></ellipse>
<ellipse cx="92" cy="65" rx="13" ry="27" fill="url(#lgEnd)" stroke="${INK}" stroke-width="1.5"></ellipse>${[20, 14, 8, 3].map((ry) => `<ellipse cx="92" cy="65" rx="${ry * 0.48}" ry="${ry}" fill="none" stroke="#8A6038" stroke-width=".9"></ellipse>`).join('')}
<path d="M92 65 L100 52 M92 65 L96 84" stroke="#5A3A20" stroke-width="1.1"></path><path d="M18 46 L92 38 M18 96 L92 92" stroke="${INK}" stroke-width="1.5"></path><path d="M18 46 A12 25 0 0 0 18 96" fill="none" stroke="${INK}" stroke-width="1.5"></path>`;
}

// name, draw, silhouette (for element tint), anchors (top points for flames/frost), center
export const PROPS = {
  pizza: { name: 'Pizza', draw: pizza2, sil: PZ_SIL, top: [[26, 36], [48, 28], [72, 28], [94, 36]], bottom: [[40, 90], [80, 90]] },
  bolovan: { name: 'Bolovan', draw: bolovan, sil: 'M18 92 L10 64 L26 34 L56 22 L88 28 L108 52 L104 84 L78 98 L40 100 Z', top: [[22, 40], [44, 26], [70, 24], [96, 38]], bottom: [[34, 99], [86, 92]] },
  paine: { name: 'Pâine', draw: paine, sil: 'M14 70 C12 46 34 30 60 30 C86 30 108 46 106 70 C104 84 90 92 60 92 C30 92 16 84 14 70 Z', top: [[26, 44], [48, 32], [72, 32], [94, 44]], bottom: [[40, 92], [80, 92]] },
  carte: { name: 'Carte', draw: carte, sil: 'M20 50 L76 34 L104 54 L104 68 L48 86 L20 66 Z', top: [[30, 46], [54, 40], [76, 36], [96, 50]], bottom: [[48, 86], [86, 72]] },
  cana: { name: 'Cană', draw: cana, sil: 'M32 38 L32 92 A26 8 0 0 0 84 92 L84 38 A26 8 0 0 0 32 38 Z', top: [[38, 36], [58, 30], [78, 36]], bottom: [[46, 98], [72, 98]] },
  scaun: { name: 'Scaun', draw: scaun, sil: 'M28 62 L72 52 L96 62 L96 68 L52 80 L28 68 Z M30 64 L30 10 L36 8 L36 62 Z M70 56 L70 2 L76 0 L76 54 Z M33 22 L73 12 L73 20 L33 30 Z M33 40 L73 30 L73 37 L33 47 Z M30 64 L35 64 L32 102 L28 102 Z M70 56 L75 56 L74 92 L70 92 Z M50 80 L55 80 L52 112 L48 112 Z M90 68 L95 68 L96 104 L92 104 Z', top: [[33, 10], [73, 2], [50, 60], [86, 60]], bottom: [[30, 102], [92, 104]] },
  peste: { name: 'Pește', draw: peste, sil: 'M12 62 C28 36 70 32 92 56 L114 40 Q104 60 114 80 L92 60 C72 84 30 88 12 62 Z', top: [[30, 44], [56, 34], [80, 44], [108, 44]], bottom: [[40, 80], [70, 78]] },
  oala: { name: 'Oală', draw: oala, sil: 'M22 48 C22 40 98 40 98 48 C102 72 90 98 60 98 C30 98 18 72 22 48 Z', top: [[30, 42], [50, 38], [72, 38], [92, 42]], bottom: [[44, 98], [76, 98]] },
  potcoava: { name: 'Potcoavă', halo: 0.5, draw: potcoava, sil: 'M30 24 C12 58 22 98 60 100 C98 98 108 58 90 24 L74 24 C86 54 82 82 60 84 C38 82 34 54 46 24 Z', top: [[36, 24], [84, 24], [22, 60], [98, 60]], bottom: [[48, 100], [74, 100]] },
  butuc: { name: 'Butuc', draw: butuc, sil: 'M18 46 L92 38 A13 27 0 0 1 92 92 L18 96 A12 25 0 0 1 18 46 Z', top: [[26, 44], [50, 42], [74, 40], [96, 40]], bottom: [[36, 96], [80, 94]] },
};
export const noShadow = (svg) => svg.replace(/<ellipse [^>]*fill="#000" opacity="\.45"><\/ellipse>/, '');
export const PIZZA_LEVELS = { 1: pizza1, 2: pizza2, 3: pizza3 };

// element overlays: 'F' fire, 'I' frost; uid makes the clip id unique within a board
export function withElement(id, el, uid, drawFn) {
  const P = PROPS[id];
  const body = (drawFn ?? P.draw)();
  if (!el) return body;
  const cid = `pc-${uid}`;
  const clip = `<defs><clipPath id="${cid}"><path d="${P.sil}"></path></clipPath></defs>`;
  if (el === 'F') {
    const fl = P.top.map(([x, y], i) => { const h = 16 + ((i * 7) % 3) * 5; return flame(x, y + 4, h, `fill="${FIRE.main}"`) + flame(x, y + 4, h * 0.5, `fill="${FIRE.core}"`); }).join('');
    return `<circle cx="60" cy="56" r="${66 * (P.halo ?? 1)}" fill="url(#xHaloF)" opacity="${P.halo ? 0.35 : 0.55}"></circle>${body}${clip}<rect width="120" height="120" fill="url(#fxF)" clip-path="url(#${cid})"></rect><path d="${P.sil}" fill="none" stroke="url(#xRimFR)" stroke-width="2.4"></path>${fl}${[[0, -30], [14, -38], [-12, -36]].map(([dx, dy], i) => `<circle cx="${P.top[i % P.top.length][0] + dx * 0.4}" cy="${P.top[i % P.top.length][1] + dy * 0.8}" r="1.6" fill="${FIRE.core}" opacity=".85"></circle>`).join('')}`;
  }
  const crystals = P.top.slice(0, 3).map(([x, y], i) => `<g transform="translate(${x} ${y + 3}) rotate(${-20 + i * 20})">${[[-4, 10], [0, 15], [4, 9]].map(([dx, h]) => `<polygon points="${dx - 2.2},0 ${dx - 2.2},${-h + 2.5} ${dx},${-h} ${dx + 2.2},${-h + 2.5} ${dx + 2.2},0" fill="${FROST.main}" stroke="${FROST.deep}" stroke-width=".6"></polygon>`).join('')}</g>`).join('');
  const icicles = P.bottom.map(([x, y]) => `<polygon points="${x - 3},${y - 2} ${x + 3},${y - 2} ${x},${y + 9}" fill="${FROST.core}" opacity=".85"></polygon>`).join('');
  const rime = P.top.map(([x, y], i) => `<circle cx="${x + 4}" cy="${y + 6}" r="1.2" fill="${FROST.core}"></circle><circle cx="${x - 5}" cy="${y + 9}" r=".9" fill="${FROST.core}"></circle>`).join('');
  return `<circle cx="60" cy="60" r="60" fill="url(#xHaloI)" opacity=".38"></circle>${body}${clip}<rect width="120" height="120" fill="url(#fxI)" clip-path="url(#${cid})"></rect><path d="${P.sil}" fill="none" stroke="url(#xRimIL)" stroke-width="2.2"></path>${rime}${icicles}${crystals}`;
}

// a prop placed at (x, y) as its center, scale s, rotation a (deg)
export const place = (x, y, s, a, inner) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s}) translate(-60 -60)">${inner}</g>`;

// Ceainic: example of an object brought into the arena on the spot (drawn by hand as the style target).
function ceainic() {
  return `${shadow(58, 100, 42)}<path d="M84 58 C100 56 104 44 112 34 L108 32 C98 44 92 50 84 52 Z" fill="#3E4E4C" stroke="${INK}" stroke-width="1.2"></path>
<path d="M26 54 C10 54 10 82 28 84" fill="none" stroke="#2A3433" stroke-width="9" stroke-linecap="round"></path><path d="M26 54 C10 54 10 82 28 84" fill="none" stroke="#5E7270" stroke-width="5" stroke-linecap="round"></path>
<path d="M24 66 C24 44 40 38 58 38 C76 38 92 44 92 66 C92 88 78 96 58 96 C38 96 24 88 24 66 Z" fill="url(#tpBody)"></path>
<path d="M34 54 Q40 46 50 44" stroke="#C8D6D2" stroke-width="2.2" fill="none" opacity=".45" stroke-linecap="round"></path><path d="M26 72 Q58 82 90 72" stroke="#2A3433" stroke-width="1.2" fill="none" opacity=".7"></path>
<ellipse cx="58" cy="40" rx="22" ry="6" fill="#4A5C5A" stroke="${INK}" stroke-width="1.2"></ellipse><path d="M42 40 Q58 26 74 40 Z" fill="url(#tpBody)" stroke="${INK}" stroke-width="1.2"></path><circle cx="58" cy="28" r="4.5" fill="#6E8482" stroke="${INK}" stroke-width="1"></circle>
<path d="M24 66 C24 44 40 38 58 38 C76 38 92 44 92 66 C92 88 78 96 58 96 C38 96 24 88 24 66 Z" fill="none" stroke="${INK}" stroke-width="1.5"></path>`;
}
PROPS.ceainic = { name: 'Ceainic', draw: ceainic, sil: 'M24 66 C24 44 40 38 58 38 C76 38 92 44 92 66 C92 88 78 96 58 96 C38 96 24 88 24 66 Z', top: [[36, 44], [58, 30], [80, 44]], bottom: [[44, 96], [72, 96]], extraDefs: true };

// Fire with flames that stay upright while the object rotates (world-space overlay).
export function placeFire(id, x, y, s, a, uid, o = {}) {
  const P = PROPS[id];
  const rad = (a * Math.PI) / 180, c = Math.cos(rad), sn = Math.sin(rad);
  const pts = [...P.top, ...P.bottom].map(([ax, ay]) => { const dx = ax - 60, dy = ay - 60; return [x + s * (dx * c - dy * sn), y + s * (dx * sn + dy * c)]; }).sort((p, q) => p[1] - q[1]).slice(0, 3);
  const cid = `pc-${uid}`;
  const raw = (o.draw ?? P.draw)();
  const body = `<defs><clipPath id="${cid}"><path d="${P.sil}"></path></clipPath></defs>${o.noShadow ? noShadow(raw) : raw}<rect width="120" height="120" fill="url(#fxF)" clip-path="url(#${cid})"></rect><path d="${P.sil}" fill="none" stroke="url(#xRimFR)" stroke-width="2.4"></path>`;
  const fl = pts.map(([px, py], i) => { const h = (18 + (i % 2) * 6) * s * 1.4; return flame(px, py + 3 * s, h, `fill="${FIRE.main}"`) + flame(px, py + 3 * s, h * 0.5, `fill="${FIRE.core}"`); }).join('');
  return `${o.noHalo ? '' : `<circle cx="${x}" cy="${y}" r="${66 * s * (P.halo ?? 1)}" fill="url(#xHaloF)" opacity="${P.halo ? 0.35 : 0.55}"></circle>`}${place(x, y, s, a, body)}${fl}`;
}
