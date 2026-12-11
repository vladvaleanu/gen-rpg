# FavorMeter

Favoarea publicului pentru un jucător, de la 0 la 5. Doar cosmetică în prototip: nu schimbă lupta.

**Anatomie**

1. Eticheta „Favoare”: Inter 12, `text-muted` (în varianta compactă, doar în tooltip).
2. Iconița publicului: trei capete, 16 px, `gold`.
3. 5 segmente de 14 × 6 px, la 4 px unul de altul, rază 3 px: pline în `gold`, goale cu contur 1 px
   `border-strong`.
4. Valoarea: „4 / 5”, JetBrains Mono 12, `gold`.

Aurul e aici al interfeței: favoarea e o răsplată a publicului, nu magie.

**Variante**

| Variantă | Unde | Ce arată |
| --- | --- | --- |
| `plate` | `NamePlate`, sub mană | eticheta, iconița, segmentele, valoarea; oglindită la adversar |
| `compact` | jurnal, spații înguste | iconița, segmentele, valoarea |
| `large` | `ResultSummary` | segmente de 28 × 8 px, valoarea în Cinzel 20; la 5 / 5, titlul „Favoritul mulțimii” |

**Stări**

| Stare | Cum arată |
| --- | --- |
| 0 / 5 | toate segmentele goale |
| 1–4 / 5 | segmentele pline de la stânga (la adversar, de la dreapta) |
| 5 / 5 | toate pline; iconița capătă un al doilea rând de capete (publicul în picioare) |
| câștig | segmentul nou se umple cu un singur flash de contur, 180 ms; anunțul vine din `CrowdReaction` |
| pierdere | segmentul golit rămâne o tură cu contur punctat |

**Date:** favoarea curentă (0–5), schimbarea din tura asta, din evenimentele turei (motorul o calculează).

**Accesibilitate:** `role="meter"`, `aria-valuemin="0"`, `aria-valuemax="5"`, `aria-valuenow`,
`aria-label="Favoarea publicului"`. Schimbările se anunță prin `CrowdReaction`, nu prin contor.

**Text:** „Favoare”, „Favoarea publicului”, „Favoritul mulțimii”. Fără stele, fără procente.
