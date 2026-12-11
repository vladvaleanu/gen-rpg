# TurnLogEntry

Un rând din jurnalul turei. Jurnalul e compact, în colțul stânga-sus al arenei, pliabil.

**Anatomie**

1. Tura: „T7”, JetBrains Mono 12, `text-muted`.
2. Cine: „Tu” sau numele adversarului, Inter 12, 600.
3. Vraja: numele (Cinzel 16, 600, în miezul elementului) și iconițele runelor (16 px).
4. Rezultatul: Inter 13, `text` („26 damage, Arsură 2 ture”), cu iconițele stărilor.

**Variante**

| Variantă | Exemplu |
| --- | --- |
| vraja ta | T7 · Tu · Lance de jar → 26 damage, Arsură 2 ture |
| vraja adversarului | T7 · Andrei · Lamă rece → 16 damage, ignoră scutul |
| efect de final de tură | T7 · Arsură → 6 damage |
| sistem | T7 · Andrei trece tura. · +3 mană |
| crainic (`announcer`) | T3 · Andrei · Zid de brumă / „Cavalerul ridică un zid de brumă. Scutul ține 25.” / 8 damage pe tine |

**Stări**

| Stare | Cum arată |
| --- | --- |
| tura curentă | text `text`, fond `panel-raised` |
| ture vechi | text `text-muted`, fără fond |
| jurnal pliat | doar ultimul rând, cu butonul „Jurnal” (44 px) care îl deschide |
| jurnal deschis | toate turele, cele noi sus, defilare |

**Varianta crainicului** (`variant="announcer"`): jurnalul se cheamă „Crainicul arenei”, iar fiecare rând are
trei linii:

1. tura, cine, vraja și runele, ca mai sus;
2. replica crainicului: Inter 13, `text`, la persoana a treia, fără exclamații, dintr-un șablon pe tip de
   eveniment („Magul adună o flacără. Cade în tura următoare.”);
3. cifrele exacte, dedesubt: Inter 12, `text-muted` („8 damage pe tine”); dacă favoarea s-a schimbat, încă un
   rând cu iconița publicului în `gold`: „Publicul: +1 favoare · vrajă nouă în meci”.

Replicile vin doar din șabloanele scrise de mână din `apps/client/src/copy/ro.ts`, niciodată de la
interpretor. Cifrele rămân mereu lângă replică: replica e culoare, cifrele sunt informația.

**Date:** evenimentele din `turn.resolved`, în ordinea lor: cine, ce vrajă (nume și rune), țintă, damage,
stări aplicate, scuturi, regenerare.

**Tastatură:** butonul „Jurnal” are `aria-expanded`; lista deschisă e focalizabilă și se derulează cu săgețile.

**Accesibilitate:** lista e `role="log"` cu `aria-live="polite"`: fiecare tură nouă se anunță o dată.

**Text:** propoziții scurte, la persoana a doua pentru tine („Ai trecut tura.”). Adversarul apare doar cu
numele vrăjii și runele, niciodată cu textul lui.
