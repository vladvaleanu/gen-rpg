# 04 · Pregătire

**Canvas:** [04 · Pregătire](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Pregatire) ·
**PR:** 6.3 Fluxul de ecrane ([#24](https://github.com/vladvaleanu/gen-rpg/issues/24)) ·
**Componente:** `Panel`, `SpellCard`, `RuneChip`, `AbilitySlot`, `TurnTimer`, `NamePlate`, `Button`, `Tooltip`

## Scop

În 30 de secunde, fiecare jucător alege 3 vrăji din Grimoar pentru meci. Vede din start cum va arăta bara
de sloturi din luptă: 3 abilități de clasă, cele 3 vrăji alese și Improvizația.

## Intrare și ieșire

- **Intră:** camera trece în `preparing` (al doilea jucător a intrat sau ambii au acceptat revanșa).
- **Iese:** când amândoi au confirmat sau timpul a expirat, camera trece în `choosing` →
  [05 · Luptă](05-lupta.md). Un adversar care iese din cameră aici închide camera: `ro.lobby.errors.closed`
  și întoarcere în Lobby.

## Regiuni

| Regiune | Poziție | Conținut |
| --- | --- | --- |
| Antet | sus | `ro.preparation.title`, `ro.preparation.subtitle`; centrat `TurnTimer` (30 s); dreapta, `NamePlate` compact al adversarului cu starea lui |
| Grimoar | stânga, `Panel` ~860 px | lista vrăjilor tale pentru clasa ta, ca rânduri `SpellCard` compacte: nume, rune (`RuneChip`), cost, cifre; contorul `ro.preparation.picked(n, 3)` |
| Bara meciului | dreapta, `Panel` ~460 px | 7 `AbilitySlot`: `ro.preparation.abilitiesLabel` (3, fixe), `ro.preparation.grimoireLabel` (3, se umplu pe măsură ce alegi), `ro.preparation.improvisationLabel` (gol, `ro.preparation.improvisationHint`) |
| Acțiune | sub bara meciului | `Button` principal `ro.preparation.confirm`, apoi starea confirmării |

La 1280 px lista se îngustează; bara meciului își păstrează lățimea.

## Componente

- `SpellCard` în varianta compactă (rând de listă, selectabil).
- `RuneChip` fără fragmente (fragmentele apar doar la autor, imediat după incantație).
- `AbilitySlot` în varianta de previzualizare (fără reîncărcare, fără tastă activă).
- `TurnTimer` cu 30 s; `NamePlate` compact; `Button`; `Tooltip` pe rune.

## Stări

| Stare | Ce se vede |
| --- | --- |
| Prima dată | Grimoarul are doar cele 3 vrăji de start ale clasei, marcate `ro.preparation.starterBadge`, deja alese; deasupra listei `ro.preparation.starterHint` |
| Mai puțin de 3 alese | `ro.preparation.pickMore(n)` lângă buton; butonul e dezactivat |
| 3 alese | celelalte rânduri nu se mai pot alege până nu deselectezi una; butonul e activ (accentul ecranului) |
| Confirmat | lista se blochează; `ro.preparation.confirmed`; butonul dispare |
| Adversarul alege | `ro.preparation.opponentPicking(name)` în `NamePlate` |
| Adversarul a confirmat | `ro.preparation.opponentReady(name)` cu bifă |
| Ultimele 5 s | `TurnTimer` își schimbă forma și textul (vezi [05](05-lupta.md)), nu doar culoarea |
| Timp expirat | `ro.preparation.timeUp`, apoi lupta |
| Ambii gata | `ro.preparation.matchStarts`, trecere în Luptă |
| Reconectare | strat peste ecran, vezi [10](10-reconectare.md); timpul curge pe server |

## Date

| Valoare | Sursă |
| --- | --- |
| Vrăjile din Grimoar | profilul jucătorului de pe server: rune, nume, seed (fără cifre) |
| Cifrele vrăjilor | `resolveStats` din `@arena/runes`, la afișare |
| Descrierea scurtă | `describeSpell` |
| Abilitățile clasei | `CLASSES[classId].baseAbilities` |
| Timpul | schema publică Colyseus (timpul serverului) |
| Starea adversarului | `opponent.status`: `idle` = alege, `ready` = a confirmat (propunere, vezi mai jos) |
| Alegerea ta | trimisă cu `prepare` (cele 3 vrăji) |

## Interacțiuni și tastatură

- Clic sau Space pe un rând îl alege / deselectează. Săgețile sus/jos mută focusul în listă.
- Ordinea alegerii dă ordinea sloturilor 4, 5, 6.
- `ro.preparation.confirm` (sau Enter cu focusul pe buton) trimite `prepare`. După confirmare alegerea nu se
  mai schimbă.
- Hover pe o rună arată `Tooltip` cu `ro.runeTooltips`.

## Texte

| Cheie | Text |
| --- | --- |
| `ro.preparation.title` | Pregătire |
| `ro.preparation.subtitle` | Alege 3 vrăji din Grimoar pentru meciul ăsta. |
| `ro.preparation.picked(n, max)` | {n} din {max} |
| `ro.preparation.pickMore(n)` | Mai alege {n vrajă / vrăji}. |
| `ro.preparation.abilitiesLabel` | Abilitățile clasei |
| `ro.preparation.grimoireLabel` | Din Grimoar |
| `ro.preparation.improvisationLabel` | Improvizație |
| `ro.preparation.improvisationHint` | O scrii în luptă. |
| `ro.preparation.starterBadge` | de start |
| `ro.preparation.starterHint` | Vrăjile de start. Scrie altele în Grimoar, din lobby. |
| `ro.preparation.confirm` | Confirmă |
| `ro.preparation.confirmed` | Ai confirmat. Aștepți adversarul. |
| `ro.preparation.opponentPicking(name)` | {name} alege |
| `ro.preparation.opponentReady(name)` | {name} a confirmat |
| `ro.preparation.timeUp` | Timpul s-a scurs. Intri cu vrăjile alese. |
| `ro.preparation.matchStarts` | Începe meciul. |

## Accesibilitate

- Lista e `role="listbox"` cu `aria-multiselectable="true"`; fiecare rând are `aria-selected`.
- Contorul și starea adversarului se anunță cu `aria-live="polite"`.
- Rândurile alese se văd prin contur și bifă, nu doar prin fundal.

## Criterii de acceptare

- [ ] Lista arată doar vrăjile clasei tale, cu cifre calculate din catalog.
- [ ] Nu se pot alege mai mult de 3; butonul e activ doar cu exact 3.
- [ ] `prepare` pleacă o singură dată, cu cele 3 vrăji în ordinea alegerii.
- [ ] Adversarul vede doar „alege” / „a confirmat”, niciodată vrăjile tale.
- [ ] Prima dată, cele 3 vrăji de start sunt alese din start și se poate confirma imediat.
- [ ] La expirarea timpului, meciul începe fără ca jucătorul să facă ceva.

## Propuneri și întrebări deschise

- **Vrăjile de start** nu sunt definite în `DESIGN.md` („3 vrăji de start pe clasă”). Propunere:
  - Mag: „Suliță de foc” (Proiectil + Foc + Explozie, „Lance de foc care explodează”, 26 damage, 3 mană);
    „Inel de cenușă” (Orbită + Foc + Scut + Arsură, „Scut de cenușă care arde atacatorul”, 8 damage, scut
    25, arsură 6 × 2, 4 mană); „Meteor de jar” (Puls + Foc + Explozie, „Un meteor de foc cade din cer și
    explodează”, 30 damage în tura următoare, 3 mană).
  - Cavaler: „Ploaie de cioburi” (Proiectil + Ger + Rafală, 20 + 8, 3 mană); „Val de brumă” (Val + Ger +
    Străpungere + Încetinire, 16, ignoră scutul, −1 mană, 4 mană); „Colț de gheață” (Proiectil + Ger +
    Străpungere, „Colț de gheață care străpunge armura”, 20, ignoră scutul, 3 mană).
- **Timp expirat** (propunere): serverul completează cu vrăjile alese până atunci, apoi cu primele vrăji din
  Grimoar, în ordinea lor.
- **Starea adversarului în Pregătire** (propunere): `opponent.status` se folosește și aici (`idle` / `ready`).
- **Mai mult de 3 vrăji în Grimoar** e cazul normal; nu există o limită a Grimoarului în `DESIGN.md`
  (propunere: maximum 30 de vrăji, ca lista să încapă fără paginare).
