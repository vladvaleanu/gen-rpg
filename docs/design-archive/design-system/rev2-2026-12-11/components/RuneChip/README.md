# RuneChip

O rună a vrăjii, cu iconița ei și, pentru autor, cuvintele care au chemat-o.

**Anatomie**

1. Chip: înălțime 28 px, `panel-raised`, contur 1 px `border`, rază 6 px, padding 4 × 8 px.
2. Iconița runei: 16 px, într-un romb.
3. Numele runei: Inter 13, 500.
4. Punctele de putere: JetBrains Mono 12, `text-muted` („20p”).
5. Fragmentul (doar pentru autor): sub chip, Inter 12, `text-muted`, între ghilimele românești
   („care explodează”). O rună fără fragment arată „implicită”.

**Tipuri**

| Tip | Iconiță | Nume | Exemple |
| --- | --- | --- | --- |
| formă | `text-muted` | `text` | Proiectil 30p, Val 30p, Puls 30p, Orbită 30p |
| element | culoarea principală a elementului | culoarea principală a elementului | Foc 10p, Ger 10p |
| efect | `text-muted` | `text` | Explozie 20p, Arsură 20p, Străpungere 15p, Eschivă 35p |

Tipul se citește și din ordine: în `SpellCard`, forma e prima, elementul al doilea, efectele după.

**Stări**

| Stare | Cum arată |
| --- | --- |
| normal | ca la anatomie |
| hover / focus | contur `text-muted`; tooltip cu valoarea exactă |
| așezare (în ritual) | apare cu fade și scalare de la 0,9, la 150 ms după runa dinainte |
| tăiată („Ajustat”) | contur punctat, nume și puncte tăiate cu o linie, totul în `text-muted`; fragmentul rămâne, ca să vezi ce cuvinte au cerut-o |
| văzută de adversar | fără fragment, fără puncte |

**Date:** id-ul runei, tipul, eticheta, punctele, elementul, fragmentul (opțional), dacă e tăiată.

**Tastatură:** în `SpellCard`, lista de rune e un singur pas de `Tab`; săgețile trec de la o rună la alta și
afișează tooltip-ul.

**Accesibilitate:** lista e `role="list"`; o rună tăiată are textul ascuns „scoasă: nu încape în buget”;
iconița e `aria-hidden`.

**Text:** numele runelor vin din catalog (`label`). Fragmentul se citează exact din textul jucătorului.
