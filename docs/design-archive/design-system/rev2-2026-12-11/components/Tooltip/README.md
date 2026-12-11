# Tooltip

Valoarea exactă și durata, pe orice rună, stare și slot.

**Anatomie**

1. Container: nivelul de elevație 3 (`panel-raised`, contur `border-strong`, umbra `shadow-float`), rază
   10 px, padding 12 px, lățime maximă 280 px.
2. Titlu: numele (Cinzel 16, 600, pentru vrăji; Inter 13, 600, pentru rune și stări) și, la dreapta,
   tipul („efect · 20p”, Inter 12, `text-muted`).
3. Corp: valoarea exactă și durata, Inter 13, `text`.
4. Regulă opțională: o interacțiune („Sparge scutul de gheață.”), Inter 12, `text-muted`.

**Stări**

| Stare | Cum arată |
| --- | --- |
| ascuns | — |
| la hover | apare după 300 ms, în 180 ms, deasupra țintei; dacă nu încape, dedesubt |
| la focus | apare imediat |
| închis | la ieșirea mouse-ului, la pierderea focusului sau la `Esc` |

**Exemple**

- Rună: „Explozie · efect · 20p” / „+6 damage la prima lovitură.” / „Sparge scutul de gheață înainte de impact.”
- Slot: „Scut de cenușă” / „Orbită, Foc, Scut · 3 mană” / „8 damage, scut 25 pe tine. Reîncărcare 2 ture.”
- Stare: vezi tabelul din `StatusChip`.

**Tastatură:** `Esc` îl închide; nu are elemente focalizabile.

**Accesibilitate:** `role="tooltip"`, legat cu `aria-describedby`. Nu conține nimic ce nu se poate afla altfel
(slotul are `aria-label`, starea are nume).

**Text:** cifre exacte cu unitate („6 damage pe tură”, „încă 2 ture”), fraze scurte, fără „poate”.
