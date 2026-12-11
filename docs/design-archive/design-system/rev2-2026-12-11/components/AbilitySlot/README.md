# AbilitySlot

Un slot din bara de jos: o abilitate de clasă, o vrajă din Grimoar sau Improvizația. Bara are 7 sloturi,
alese cu tastele `1`–`7`.

**Anatomie**

1. Container: 56 × 56 px (`sizes.slot`), `panel-raised`, contur 1 px `border-strong`, rază 10 px.
2. Iconiță: 24 px, iconița formei vrăjii, în culoarea principală a elementului.
3. Tasta: colțul stânga-sus, 18 × 18 px, fond `border`, rază 6 px, cifra în JetBrains Mono 12, `text`.
4. Costul: colțul dreapta-jos, JetBrains Mono 12, `mana`.
5. Reîncărcarea (când e cazul): cifra de ture, Cinzel 20, `text`, în centru, peste iconița stinsă.
6. Grupuri: 3 abilități, 3 vrăji din Grimoar, 1 Improvizație; 8 px între sloturi, 16 px între grupuri,
   cu eticheta grupului deasupra (Inter 12, `text-muted`).

**Stări**

| Stare | Cum arată | Se poate alege |
| --- | --- | --- |
| normal | ca la anatomie | da |
| hover | contur `text-muted`; tooltip după 300 ms | da |
| selectat | contur interior de 2 px `gold`; cardul vrăjii apare în dock | — |
| focus de tastatură | inelul de focus în jurul slotului; tooltip imediat | da |
| reîncărcare | iconița la 45% și în gri; în centru cifra de ture („2”); costul rămâne | nu |
| mană insuficientă | iconița la 45%; costul în `text-muted`, precedat de o piatră goală (romb conturat) | da, ca să vezi vraja; „Aruncă” e dezactivat |
| dezactivat | tot slotul la 45%, fără tooltip la hover | nu |
| gol (Improvizație, Grimoar) | contur punctat `border`, fond transparent, iconița de pană în `text-muted` | nu |
| ales pentru tură | selectat, iar celelalte sloturi trec în dezactivat până la rezolvare | — |

Slotul selectat nu e plin și nu strălucește: accentul puternic e butonul „Aruncă” din `SpellCard`.

**Date:** numele, tipul (`ability`, `grimoire`, `improvisation`), forma și elementul (pentru iconiță),
costul în mană, turele de reîncărcare rămase, tasta, dacă îți ajunge mana, dacă e selectat.

**Tastatură:** `1`–`7` selectează slotul (a doua apăsare deselectează); `Tab` trece prin sloturi în ordine;
`Enter` sau `Space` pe slotul focalizat îl selectează; `Esc` deselectează. Tastele `1`–`7` nu funcționează
cât scrii în `IncantationField`.

**Accesibilitate:** `<button>` cu `aria-pressed` pentru selecție și `aria-label` complet: „Minge de foc,
2 mană, tasta 1”, „Lance de jar, în reîncărcare încă 2 ture, tasta 7”. Starea „mană insuficientă” se
citește și din piatra goală, nu doar din culoare.

**Text:** numele vrăjii doar în tooltip și în `aria-label`; pe slot, doar iconiță, tastă, cost.
