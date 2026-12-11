# ManaPips

Cele 10 pietre de mană: cât ai și cât te costă ce ai ales.

**Anatomie**

1. 10 romburi de 12 px (`sizes.pip`), la 4 px unul de altul.
2. Piatră plină: `mana`. Piatră goală: contur de 1,5 px `mana`, fără umplere.
3. Valoarea: „7 / 10” în JetBrains Mono 12, `mana`.

**Stări**

| Stare | Cum arată |
| --- | --- |
| normal | atâtea pietre pline câtă mană ai |
| previzualizare cost | ultimele N pietre pline devin „de cheltuit”: romb plin cu centrul gol (`bg`) |
| nu-ți ajunge | toate pietrele pline sunt „de cheltuit”, iar valoarea arată „3 / 10 · ai nevoie de 4” |
| regenerare | la final de tură, pietrele noi se umplu una câte una (150 ms) |
| încetinit | `StatusChip` „Încetinire” în placa de nume; tooltip-ul pietrelor spune „+2 la tura următoare” |

**Date:** mana curentă, maximul (10), costul previzualizat, regenerarea următoare (+3, sau +2 cu Încetinire).

**Accesibilitate:** `role="meter"` cu `aria-label="Mană"`; previzualizarea se citește din textul de lângă.
