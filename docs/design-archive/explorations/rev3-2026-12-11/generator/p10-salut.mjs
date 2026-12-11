import { C, FIRE, FROST, header, note, label, board, pool } from './lib.mjs';
import { rig } from './rig.mjs';
import { rng, row } from './crowd.mjs';

const T = (x, y, t, o = {}) => label(x, y, t, { anchor: 'start', ...o });

// small crowd band in a frame (w x h), lit by sources
function crowdBand(w, sources, state, seed = 3) {
  const r = rng(seed);
  return [[0.55, 70], [0.65, 92]].map(([s, by], k) => {
    const pts = [];
    for (let x = 6; x < w; x += 22 * s) pts.push([x + (r() - 0.5) * 4, by + (r() - 0.5) * 2, s]);
    return `<g${state === 'ri' ? ' transform="translate(0 -6)"' : ''}>${row(pts, { fill: ['#221C2D', '#2A2433'][k], sources, arms: state === 'ov', armsEvery: 2 })}</g>`;
  }).join('');
}

// frame 300 x 220; winner: 'mag' | 'cav'; poses for both; crowd state
function frame(x, y, id, { mag: pm, cav: pc, crowd = 'li', lightMag = true, lightCav = true }) {
  const sources = [];
  const magBig = ['cast', 'salut'].includes(pm), cavBig = ['cast', 'salut'].includes(pc);
  if (lightMag && pm !== 'stingere') sources.push({ x: 70, y: 70, p: FIRE, R: magBig ? 240 : 150, k: magBig ? 1 : 0.6 });
  if (lightCav && pc !== 'stingere') sources.push({ x: 230, y: 90, p: FROST, R: cavBig ? 240 : 150, k: cavBig ? 1 : 0.6 });
  return `<g transform="translate(${x} ${y})"><defs><clipPath id="sf${id}"><rect width="300" height="220" rx="10"></rect></clipPath></defs><rect width="300" height="220" rx="10" fill="${C.sky}" stroke="${C.border}"></rect>
<g clip-path="url(#sf${id})"><rect y="40" width="300" height="80" fill="#1B1726"></rect>${crowdBand(300, sources, crowd)}<rect y="120" width="300" height="100" fill="#13101A"></rect><ellipse cx="150" cy="176" rx="170" ry="26" fill="#1E1A28" stroke="#3A3145"></ellipse>
<g transform="translate(36 62) scale(.42)">${rig('mag', 'A', pm, { pool: pm !== 'stingere', rim: magBig })}</g>
<g transform="translate(170 62) scale(.42)">${rig('cav', 'A', pc, { pool: pc !== 'stingere', rim: cavBig })}</g></g></g>`;
}

const VAR = {
  1: { name: 'Spre tribune', sub: 'Învingătorul ridică arma spre public; cel învins îngenunchează lângă arma lui.',
    mag: [['0 s', 'Ultima lovitură', { mag: 'idle', cav: 'hit' }], ['0,4 s', 'Magul ridică toiagul spre tribune', { mag: 'salut', cav: 'idle', crowd: 'ov' }], ['1,2 s', 'Cavalerul îngenunchează lângă sabie', { mag: 'salut', cav: 'ingenunchiere', crowd: 'ri' }]],
    cav: [['0 s', 'Ultima lovitură', { mag: 'hit', cav: 'idle' }], ['0,4 s', 'Cavalerul ridică sabia spre tribune', { mag: 'idle', cav: 'salut', crowd: 'ov' }], ['1,2 s', 'Magul îngenunchează, toiagul în pământ', { mag: 'ingenunchiere', cav: 'salut', crowd: 'ri' }]],
    items: [
      ['Ce spune', 'Victoria e a publicului: legătura directă cu favoarea și cu titlul „Favoritul mulțimii”.'],
      ['Pentru cel care pierde', 'Îngenuncherea e respectuoasă, dar pune un om real în genunchi în fața altuia. Poate fi citită ca umilință.'],
      ['Cut-out', 'Poze noi: salut (brațul și arma sus) și îngenunchere (cere genunchi: Cavalerul cu 10 piese, Magul cu mantia comprimată).'],
      ['Publicul', 'Ovație la ridicarea armei, apoi tribunele se ridică.'],
    ] },
  2: { name: 'Plecăciunea', sub: 'Învingătorul se înclină spre adversar; cel învins răspunde, în picioare, cu mâna sau sabia la piept.',
    mag: [['0 s', 'Ultima lovitură', { mag: 'idle', cav: 'hit' }], ['0,5 s', 'Magul se înclină spre Cavaler', { mag: 'plecaciune', cav: 'idle', crowd: 'li' }], ['1,3 s', 'Cavalerul răspunde cu sabia la piept', { mag: 'plecaciune', cav: 'piept', crowd: 'ov' }]],
    cav: [['0 s', 'Ultima lovitură', { mag: 'hit', cav: 'idle' }], ['0,5 s', 'Cavalerul se înclină spre Mag', { mag: 'idle', cav: 'plecaciune', crowd: 'li' }], ['1,3 s', 'Magul răspunde cu mâna la piept', { mag: 'piept', cav: 'plecaciune', crowd: 'ov' }]],
    items: [
      ['Ce spune', 'Duelul se termină cu respect între doi jucători. Publicul aplaudă amândoi.'],
      ['Pentru cel care pierde', 'Rămâne în picioare și răspunde: un gest al lui, nu o înfrângere arătată.'],
      ['Cut-out', 'Poze noi: plecăciune (trunchiul și capul înainte), mâna sau sabia la piept. Fără genunchi.'],
      ['Publicul', 'Liniște în timpul plecăciunii, ovație la răspuns. Mai puțin legat de favoare.'],
    ] },
  3: { name: 'Stingerea', sub: 'Învingătorul își stinge magia; cel învins își coboară arma. Arena se întunecă, rămân doar ochii.',
    mag: [['0 s', 'Ultima lovitură', { mag: 'idle', cav: 'hit' }], ['0,6 s', 'Magul își stinge cristalul', { mag: 'stingere', cav: 'idle', crowd: 'li' }], ['1,6 s', 'Cavalerul își coboară sabia; lumina dispare', { mag: 'stingere', cav: 'stingere', crowd: 'li' }]],
    cav: [['0 s', 'Ultima lovitură', { mag: 'hit', cav: 'idle' }], ['0,6 s', 'Cavalerul își stinge muchia sabiei', { mag: 'idle', cav: 'stingere', crowd: 'li' }], ['1,6 s', 'Magul își stinge cristalul; lumina dispare', { mag: 'stingere', cav: 'stingere', crowd: 'li' }]],
    items: [
      ['Ce spune', 'Lupta s-a terminat, magia se retrage. Cel mai sobru și cel mai „al nostru”: lumina vine din magie, deci finalul o stinge.'],
      ['Pentru cel care pierde', 'Gest egal cu al învingătorului: amândoi coboară armele.'],
      ['Cut-out', 'Aproape nimic nou: capul plecat și arma coborâtă; lumina se stinge prin opacitate.'],
      ['Publicul', 'Tace; reacția la favoare trebuie mutată pe ecranul de rezultat, altfel se pierde în întuneric.'],
    ] },
};

function salut(n) {
  const V = VAR[n];
  const rowsSvg = [['mag', 'Magul câștigă', 178], ['cav', 'Cavalerul câștigă', 510]].map(([w, title, y]) => `${T(48, y - 10, title, { size: 16, color: C.text, weight: 700, family: 'Cinzel, serif' })}${V[w].map(([t, cap, f], i) => `${frame(48 + i * 324, y, `${n}${w}${i}`, f)}${T(48 + i * 324, y + 240, t, { size: 12, color: C.text, family: 'JetBrains Mono, monospace' })}${T(48 + i * 324, y + 258, cap, { size: 13 })}`).join('')}`).join('');
  const body = `<svg width="1440" height="900" viewBox="0 0 1440 900" aria-hidden="true" style="position: absolute; inset: 0">${rowsSvg}</svg>
${header({ kicker: `Salutul de final · varianta ${n}`, title: V.name, sub: V.sub })}
${note({ x: 1060, y: 150, w: 340, h: 712, items: V.items, verdict: 'Fără violență: nimeni nu e lovit după ultima lovitură, nimeni nu cade.' })}`;
  return board({ title: `Salutul · ${V.name}`, body });
}

// recommended: winner salutes the crowd (1), loser answers standing (2)
function salutViu() {
  const G = 560;
  const scene = (cls, poseM, poseC, extra = '') => `<g class="${cls}"><g transform="translate(190 ${G - 290})">${rig('mag', 'A', poseM, { pool: true, rim: poseM === 'salut' })}</g><g transform="translate(700 ${G - 290})">${rig('cav', 'A', poseC, { pool: true })}</g>${extra}</g>`;
  const r = rng(9);
  const crowd = (cls, state) => `<g class="${cls}">${[[0.8, 330], [0.9, 380], [1, 432]].map(([s, by], k) => { const pts = []; for (let x = 60; x < 1000; x += 24 * s) pts.push([x + (r() - 0.5) * 6, by + (r() - 0.5) * 2, s]); return `<g${state === 'ri' ? ' transform="translate(0 -9)"' : ''}>${row(pts, { fill: ['#221C2D', '#262033', '#2A2433'][k], sources: [{ x: 290, y: 250, p: FIRE, R: 420, k: 1 }], arms: state !== 'li', armsEvery: 3 })}</g>`; }).join('')}</g>`;
  const stage = `<defs><clipPath id="sv"><rect x="48" y="160" width="940" height="460" rx="12"></rect></clipPath></defs><rect x="48" y="160" width="940" height="460" rx="12" fill="${C.sky}" stroke="${C.border}"></rect>
<g clip-path="url(#sv)"><rect x="48" y="290" width="940" height="170" fill="#1B1726"></rect>${crowd('c1', 'li')}${crowd('c2', 'ri')}<rect x="48" y="460" width="940" height="200" fill="#13101A"></rect><ellipse cx="518" cy="${G}" rx="440" ry="50" fill="#1E1A28" stroke="#3A3145"></ellipse>
${scene('p1', 'idle', 'hit')}${scene('p2', 'salut', 'idle')}${scene('p3', 'salut', 'piept')}</g>`;
  const s = 0.34;
  const reduced = `<g transform="translate(1060 160)"><rect width="340" height="200" rx="12" fill="${C.sky}" stroke="${C.border}"></rect><g transform="translate(${-48 * s} ${-160 * s + 10}) scale(${s})"><g clip-path="url(#sv)"><rect x="48" y="460" width="940" height="200" fill="#13101A"></rect>${scene('q1', 'idle', 'hit')}${scene('q2', 'salut', 'idle')}${scene('q3', 'salut', 'piept')}</g></g></g>`;
  const css = `.p1,.q1{animation:s1 4s infinite}.p2,.q2{animation:s2 4s infinite}.p3,.q3{animation:s3 4s infinite}.c1{animation:s1c 4s infinite}.c2{animation:s2c 4s infinite}
.p1,.p2,.p3{animation-timing-function:ease-in-out}
@keyframes s1{0%,12%{opacity:1}18%,96%{opacity:0}100%{opacity:1}}
@keyframes s2{0%,12%{opacity:0}18%,40%{opacity:1}46%,100%{opacity:0}}
@keyframes s3{0%,40%{opacity:0}46%,92%{opacity:1}98%,100%{opacity:0}}
@keyframes s1c{0%,40%{opacity:1}48%,92%{opacity:0}100%{opacity:1}}
@keyframes s2c{0%,40%{opacity:0}48%,92%{opacity:1}100%{opacity:0}}
@media (prefers-reduced-motion: reduce){.p1,.p2,.c1,.c2{animation:none}.p1,.p2,.c1{opacity:0}.p3{animation:none;opacity:1}}`;
  const body = `<svg width="1440" height="900" viewBox="0 0 1440 900" aria-hidden="true" style="position: absolute; inset: 0">${stage}${T(1060, 150, 'Mișcare redusă: estompare, fără deplasare', { size: 12, color: C.gold, weight: 600 })}${reduced}</svg>
<div style="position: absolute; left: 48px; top: 640px; width: 940px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px">${[['0–0,5 s', 'Ultima lovitură s-a terminat. Cavalerul tresare și revine.'], ['0,7–1,6 s', 'Magul ridică toiagul spre tribune; cristalul se aprinde, publicul aplaudă.'], ['1,8–3,7 s', 'Cavalerul răspunde în picioare, cu sabia la piept. Tribunele se ridică.']].map(([t, d]) => `<div style="display: flex; flex-direction: column; gap: 4px"><span style="font-family: 'JetBrains Mono', monospace; font-size: 12px; color: ${C.text}">${t}</span><p style="margin: 0; font-size: 14px; line-height: 1.45; color: ${C.text}">${d}</p></div>`).join('')}</div>
${note({ x: 1060, y: 392, w: 340, title: 'Recomandarea', items: [
    ['Învingătorul: spre tribune (1)', 'Ține legătura cu favoarea și cu „Favoritul mulțimii”.'],
    ['Cel învins: răspunde în picioare (2)', 'Mâna sau sabia la piept, nu în genunchi: în PvP, cel care pierde e un om real.'],
    ['În joc', 'Pozele se schimbă rotind piesele cut-out (vezi pagina Cavalerului); aici, pentru claritate, se estompează una în alta.'],
  ] })}
${header({ kicker: 'Salutul de final · buclă vie', title: 'Salutul recomandat', sub: 'Varianta 1 pentru învingător, gestul din varianta 2 pentru cel învins. Buclă de 4 s.' })}`;
  return board({ title: 'Salutul · recomandat', css, body });
}

export const PAGE = {
  id: 'salut', name: 'Salutul de final', boards: [
    ['Salut-1.dc.html', 'Salutul · 1 · Spre tribune', () => salut(1)],
    ['Salut-2.dc.html', 'Salutul · 2 · Plecăciunea', () => salut(2)],
    ['Salut-3.dc.html', 'Salutul · 3 · Stingerea', () => salut(3)],
    ['Salut-viu.dc.html', 'Salutul · recomandat, buclă vie', salutViu],
  ],
};
