# CrowdReaction

Anunțul scurt al publicului, după ce se termină animația turei: cine a câștigat sau a pierdut favoare și
pentru ce.

**Anatomie**

1. Container: `panel` la 90%, contur 1 px `gold` (la câștig) sau `border-strong` (la pierdere), rază 10 px,
   padding 8 × 12 px; centrat sub `TurnTimer`, peste scenă.
2. Iconița publicului: 16 px, `gold` la câștig, `text-muted` la pierdere.
3. Replica: Inter 13, `text`, la persoana a treia, din șabloane („Publicul se ridică pentru Flacăra lentă”).
4. Schimbarea: „+1”, „+2” sau „−1”, JetBrains Mono 12, `gold` la câștig, `text-muted` la pierdere.

**Variante**

| Variantă | Exemplu |
| --- | --- |
| improvizație | Publicul se ridică pentru Lance de jar · +1 |
| vrajă nouă în meci | Publicul se ridică pentru Flacăra lentă · +1 |
| interacțiune între elemente | Focul a spart gheața. Tribunele urlă · +1 |
| mai multe motive | Publicul se ridică pentru Lance de jar · +2 |
| repetare | Publicul a mai văzut Minge de foc · −1 |
| adversarul | Publicul o aclamă pe Mara · +1 (aliniat spre placa adversarului) |

**Stări**

| Stare | Cum arată | Durată |
| --- | --- | --- |
| apare | opacitate și 4 px pe verticală | 180 ms (`motion.ui.panelMs`) |
| vizibil | stă pe loc | până la 3 s (`motion.presentationMs.max`) sau până începe alegerea |
| pleacă | opacitate | 180 ms |
| două anunțuri | al tău primul, al adversarului dedesubt; niciodată mai mult de două | — |

Cu mișcare redusă rămâne doar fade-ul. Fără confetti, fără scântei, fără cifre care sar.

**Date:** jucătorul, motivul (`improvisation`, `first_cast`, `interaction`, `repeat`), vraja, schimbarea.

**Accesibilitate:** `role="status"`, `aria-live="polite"`; textul anunțului e tot ce trebuie, iconița e
`aria-hidden`.

**Text:** replicile vin din `apps/client/src/copy/ro.ts`, câte un șablon pe motiv. Fără exclamații, fără
emoji, fără superlative.
