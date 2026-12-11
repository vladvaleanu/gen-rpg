# Design system — revizia 3 (11 decembrie 2026)

- **Artefact:** [„Arena de Cenușă — design system”](https://claude.ai/artifact/MpsRM9v9ArLbkoKAtK9GPa), slug
  `a8a5cd7c-d032-4984-8e16-3cdfd33826b9`, tipul Design System
- **Versiunea artefactului la arhivare:** `1797023203-4ce5`
- **Stare:** în lucru (prezentată lui Vlad în PR-ul „Parte din #19”)
- **Pornește de la:** deciziile din 11 decembrie, în `docs/DESIGN.md` revizia 4 (PR #46): direcția vizuală,
  publicul arenei, `border-strong` `#6F5D99`, chip-urile de 6 px, butonul principal plin cu text `bg`
- **Capturi:** `captures/`, câte una pe componentă, coperta și ilustrațiile paginii „Direcția vizuală”
  (`04-visual-direction.png`), randate local cu Edge headless din aceleași fișiere, la 960 px lățime.

## Pagini

| Fișier | Titlu în artefact | Ce conține |
| --- | --- | --- |
| `README.md` | (pagina principală) | ca în rev2, plus direcția vizuală și publicul arenei pe scurt |
| `01-foundations.md` | Fundații | `border-strong` `#6F5D99` cu rapoartele noi, secțiunea „Decizii (11 decembrie 2026)” |
| `02-motion.md` | Mișcare | plus lumina din C și secțiunea Publicul |
| `03-components.md` | Componente | 21 de componente; harta pe ecrane cu `TextField`, `FavorMeter`, `CrowdReaction` |
| `04-visual-direction.md` | Direcția vizuală | A ca bază, lumina din C, cerneala din B, personajele cut-out, iconițele finale în A; 5 ilustrații vectoriale |
| `99-archive.md` | Arhivă | README-ul din rev1 și, din rev2, README-ul, Fundații, Mișcare, Componente și paginile `NamePlate`, `TurnLogEntry`, `RoomCode`, `ResultSummary` |
| `components/<Nume>/README.md`, `preview.html` | pagina și previzualizarea componentei | toate stările |
| `components/Cover/preview.html` | coperta | neschimbată |
| `components/bundle.css`, `bundle.js` | — | stilurile `ac-*` și `window.Arena`, plus iconițele publicului |
| `tokens.json`, `tokens.css` | Culori, Tipografie… | `border-strong` `#6F5D99` |
| `design-system.json` | — | indexul artefactului |

## Ce s-a schimbat față de rev2

- **`border-strong` = `#6F5D99`** în tokenuri și, prin variabile, în toate previzualizările: contururile de
  control au acum 3,28:1 pe `panel`.
- **Componente noi:** `FavorMeter` (favoarea publicului, 0–5: pe plăcuță, compact, mare pe ecranul de
  rezultat), `CrowdReaction` (anunțul de după tură: câștig, pierdere, două anunțuri), `TextField` (numele și
  codul camerei: gol, focus, eroare, dezactivat).
- **Componente schimbate:** `NamePlate` primește `FavorMeter`; `TurnLogEntry` primește varianta crainicului
  (replica din șabloane, cifrele dedesubt, rândul de favoare); `ResultSummary` primește favoarea cu
  defalcarea ei și titlul „Favoritul mulțimii”; `RoomCode` trimite introducerea la `TextField`, iar mesajul
  „cameră negăsită” e cel din `ro.ts`.
- **Pagina nouă „Direcția vizuală”**, cu regulile și ilustrațiile (aceleași desene ca în
  `docs/design-system/img/`; în repo, fișierele au în plus un `<title>` pentru accesibilitate).
- **Arhiva din artefact:** paginile înlocuite din rev2 sunt în pagina Arhivă, cu revizia și data în titlu;
  previzualizările lor sunt în [`../rev2-2026-12-11/`](../rev2-2026-12-11/).

Chip-urile aveau deja 6 px și butonul principal text `bg` din rev2; rev3 le confirmă ca decizii.
Iconițele rămân cele de lucru, desenate cu linie; cele finale, în direcția A, vin la etapele 6–7.
