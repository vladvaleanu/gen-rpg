# Propuneri din genul arenei — revizia 1 (11 decembrie 2026)

- **Artefact:** [canvasul de propuneri](https://claude.ai/artifact/7CexgABSFR9HbV15JSzTSQ), slug
  `32376835-0d69-4f32-b7a7-54995790ed81`, tipul Design
- **Versiunea artefactului la arhivare:** `1797021904-bbcb`
- **Titlul canvasului:** „Arena de Cenușă — propuneri din genul arenei”
- **Pornește de la:** mockup-urile rev2 (ecranul „05 · Luptă — alegere”) și design system-ul rev2, instalat
  în canvas ca `ds/arena` (copii ale fișierelor design system-ului; nu sunt arhivate aici, ci în
  `design-system/rev2-2026-12-11/`)
- **Stare:** aprobată (Vlad, 11 dec 2026): adoptate 1, 3, 4 și 6; 2 și 5 se hotărăsc după următoarea revizie a explorărilor vizuale; 7 rămâne experiment
- **Direcția aleasă:** recomandările din #43, trecute în `docs/DESIGN.md` (revizia 4)

## Inspirație, nu copie

Propunerile iau din genul arenelor de gladiatori pe ture doar mecanici: publicul, favoarea lui, crainicul,
modul local, personajele animate din piese. Nimic din numele, personajele, grafica sau muzica altor jocuri.
Identitatea rămâne a noastră: arena de cenușă, noaptea, piatra, lumina doar din magie, fără noroc.

## Propunerile

| Nr. | Propunerea | Unde se vede | Stare |
| --- | --- | --- | --- |
| 1 | Favoarea publicului: 5 trepte pe jucător; crește la improvizații, vrăji noi în meci și interacțiuni foc–gheață, scade la repetări; răsplată întâi cosmetică | `Main`, `Rezultat-salut` | adoptată, doar cosmetică în prototip |
| 2 | Publicul în tribune, luminat doar de magia duelului | `Main`, `Rezultat-salut` | adoptată, în forma din explorări rev2 |
| 3 | Animație cut-out: personaje din piese ierarhice, cu pivoturi | `Personaj-cutout` | adoptată |
| 4 | Crainicul arenei: replici scurte, scrise de mână, din șabloane, în jurnalul turei | `Main` | adoptată |
| 5 | Salutul de final, fără violență | `Rezultat-salut` | adoptată, în forma din explorări rev2 |
| 6 | Modul local pentru doi jucători, cu predarea tastaturii | `Mod-local` | adoptată |
| 7 | Distanța în arenă (aproape / departe) | `Distanta` | experiment, de testat în terenul de joc |

## Pagini

| Fișier | Titlu în canvas | Ce arată |
| --- | --- | --- |
| `Main.dc.html` | 1 · 2 · 4 · Luptă cu publicul arenei | ecranul de luptă rev2 cu tribunele, favoarea pe plăcuțe, reacția publicului, crainicul în jurnal |
| `Rezultat-salut.dc.html` | 5 · Rezultat — salutul către public | victoria cu titlul „Favoritul mulțimii”, defalcarea favoarei, salutul cu toiagul |
| `Personaj-cutout.dc.html` | 3 · Personaj cut-out — piesele Magului | cele patru piese cu pivoturi și aceleași piese în trei poze |
| `Mod-local.dc.html` | 6 · Mod local — predarea turei | ecranul dintre alegerile celor doi jucători și ordinea turei |
| `Distanta.dc.html` | 7 · Experiment · Distanța în arenă | indicatorul de distanță, ce lovește de unde, Avansează și Retrage-te |
| `canvas.json` | — | așezarea, titlurile, notele și înregistrarea design system-ului |

## Capturi

`captures/` are câte un PNG de 1440 × 900 pe pagină, randat cu Edge fără interfață din aceleași fișiere, fără
runtime-ul canvasului și cu `prefers-reduced-motion`. Paginile se văd complet în artefact, la versiunea de
mai sus.
