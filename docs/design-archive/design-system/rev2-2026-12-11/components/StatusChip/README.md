# StatusChip

O stare activă pe un personaj: iconiță, nume și ture rămase. Se recunoaște după desen, nu doar după culoare.

**Anatomie**

1. Chip: înălțime 24 px, `panel-raised`, contur 1 px în culoarea principală a elementului, rază 6 px,
   padding 2 × 8 px.
2. Iconița: 16 px, culoarea principală a elementului.
3. Numele: Inter 12, 500, `text` (în varianta compactă, doar în tooltip).
4. Valoarea: JetBrains Mono 12, `text` — turele rămase sau mărimea scutului.

**Stările jocului** (valori din catalog)

| Stare | Element | Iconiță | Pe chip | Tooltip |
| --- | --- | --- | --- | --- |
| Arsură | foc | flacără pe siluetă | Arsură 2 | 6 damage pe tură, încă 2 ture. Trece prin scut. O stinge un scut de gheață. |
| Bazin | foc | baltă cu flăcări | Bazin 3 | 4 damage pe tură, încă 3 ture. Rămâne pe teren, trece prin scut. |
| Încetinire | ger | mână cu cristale | Încetinire 1 | La finalul turei primești +2 mană în loc de +3. |
| Scut | al celui care l-a pus | scut | Scut 25 | Absoarbe 25 damage din lovituri directe, până la finalul turei următoare. Arsura și bazinul trec. |
| Scut de gheață | ger | scut cu fațete | Scut 25 | La fel, plus: stinge arsura de pe tine; o Explozie îl sparge. |
| Eschivă | al celui care o aruncă | siluetă punctată | Eschivă | Anulează prima vrajă directă care te lovește în tura asta. |
| Puls în așteptare | foc | meteor | Puls 24 | Lovește cu 24 damage la începutul fazei de atac din tura următoare. Stă pe cel care l-a aruncat. |

**Stări ale chip-ului**

| Stare | Cum arată |
| --- | --- |
| nou | apare în 180 ms, cu un singur flash de contur |
| reîmprospătat | cifra se schimbă, un singur flash de contur |
| ultima tură | contur punctat, cifra „1” |
| stins / expirat | dispare în 180 ms; jurnalul spune de ce („Scutul de gheață a stins arsura.”) |
| compact | doar iconiță și cifră, când sunt mai mult de 3 stări |

**Date:** tipul stării, elementul, turele rămase, valoarea (scut, damage pe tură, damage-ul Pulsului).

**Accesibilitate:** fiecare chip are nume accesibil complet („Arsură, 6 damage pe tură, încă 2 ture”);
focalizabil, cu tooltip la focus.
