# Design system — revizia 2 (11 decembrie 2026)

- **Artefact:** [„Arena de Cenușă — design system”](https://claude.ai/artifact/MpsRM9v9ArLbkoKAtK9GPa), slug
  `a8a5cd7c-d032-4984-8e16-3cdfd33826b9`, tipul Design System
- **Versiunea artefactului la arhivare:** `1797020904-7476`
- **Stare:** aprobată de Vlad (PR #39, 11 dec 2026). Următoarea revizie trece `border-strong` la `#6F5D99` și adaugă componentele propunerilor adoptate.
- **Capturi:** `captures/`, câte una pe componentă și coperta, randate local cu Edge headless din aceleași fișiere,
  la 960 px lățime.

## Pagini

| Fișier | Titlu în artefact | Ce conține |
| --- | --- | --- |
| `README.md` | (pagina principală) | ca în rev1, plus „Pentru mockup-uri și cod” |
| `01-foundations.md` | Fundații | neschimbat față de rev1 |
| `02-motion.md` | Mișcare | ritmul luptei și al incantației, timpii interfeței, curbe, mișcare redusă |
| `03-components.md` | Componente | neschimbat față de rev1 |
| `99-archive.md` | Arhivă | README-ul din rev1, neschimbat, cu revizia și data în titlu |
| `components/<Nume>/README.md` | pagina componentei | anatomie, stări, date, tastatură, accesibilitate, text (din `docs/design-system/components.md`) |
| `components/<Nume>/preview.html` | previzualizarea | componenta în toate stările |
| `components/Cover/preview.html` | coperta | numele, paleta și cercul de rune |
| `components/bundle.css` | — | stilurile de referință ale componentelor (clasele `ac-*`) |
| `components/bundle.js` | — | `window.Arena`: iconițele, portretele și cercul de rune |
| `tokens.json`, `tokens.css` | Culori, Tipografie… | tokenurile; `tokens.css` le dă ca variabile CSS |
| `design-system.json` | — | indexul artefactului |

Componentele, cu previzualizare și pagină: AbilitySlot, Button, ClassCard, FailureMessage, HpBar,
IncantationField, ManaPips, NamePlate, Panel, ResultSummary, RoomCode, RuneChip, RuneCircle, SpellCard,
StatusChip, Tooltip, TurnLogEntry, TurnTimer.

## Ce s-a schimbat față de rev1

- Cele 18 componente au previzualizare cu toate stările și pagină proprie.
- Coperta și secțiunea Mișcare.
- `tokens.json` are trei timpi noi ai ritualului: `dur-circle-turn` (12 s), `dur-dissipate` (400 ms),
  `dur-ink-retract` (600 ms), ca în `apps/client/src/theme/tokens.ts`.
- `tokens.css`, `bundle.css` și `bundle.js`, ca un mockup să poată folosi aceleași stiluri.
- README-ul primește secțiunea „Pentru mockup-uri și cod”; versiunea din rev1 e în pagina Arhivă.
- Între rev1 și rev2, pagina artefactului a salvat o versiune (`1797020273-7622`); rev2 a înlocuit peste ea
  `README.md`, `design-system.json` și `tokens.json`. Dacă Vlad a modificat ceva în aceste trei fișiere
  direct în pagină în acel interval, modificarea nu mai e în versiunea curentă.

Iconițele de rune și de stări sunt cele de lucru; setul final vine din explorările vizuale.
