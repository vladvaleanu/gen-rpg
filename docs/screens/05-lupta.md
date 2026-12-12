# 05 · Luptă

**Canvas:** [05 · Luptă — alegere](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Lupta-alegere) (referința de
stil), [05 · Luptă — prima tură](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Lupta-prima-tura),
[05 · Luptă — canalizare](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Lupta-canalizare),
[05 · Luptă — rezolvare](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Lupta-rezolvare) ·
**PR:** 8.1 HUD-ul de luptă ([#30](https://github.com/vladvaleanu/gen-rpg/issues/30)): plăcuțe, timp, sloturi,
taste, tooltip-uri; 8.2 Improvizația ([#31](https://github.com/vladvaleanu/gen-rpg/issues/31)): câmpul,
descifrarea anticipată, `SpellCard`, indicatorii adversarului; 8.3 Animarea evenimentelor
([#32](https://github.com/vladvaleanu/gen-rpg/issues/32)): rezolvarea și jurnalul pliabil. Scena și personajele
vin din 7.1 ([#26](https://github.com/vladvaleanu/gen-rpg/issues/26)), efectele din 7.2
([#27](https://github.com/vladvaleanu/gen-rpg/issues/27)), ritualul din 7.4 ([#29](https://github.com/vladvaleanu/gen-rpg/issues/29)). ·
**Componente:** `NamePlate`, `HpBar`, `ManaPips`, `StatusChip`, `Tooltip`, `TurnTimer`, `RuneCircle`,
`TurnLogEntry` (varianta „crainic”), `FavorMeter`, `CrowdReaction`, `AbilitySlot`, `IncantationField`, `SpellCard`,
`RuneChip`, `FailureMessage`, `Button`, `Panel`

## Scop

Ecranul meciului. Informația critică (viață, mană, stări, timp) se citește dintr-o privire; alegerea turei se
face cu un clic sau o tastă; o vrajă nouă se scrie în câmpul de incantație și apare în slotul de
Improvizație. Clientul doar arată: rezultatul fiecărei ture vine de la server și e animat.

## Intrare și ieșire

- **Intră:** camera trece în `choosing` după [04 · Pregătire](04-pregatire.md).
- **Ciclul:** `choosing` (30 s) → `resolving` (animația, 2–3 s) → `choosing` … până la `finished`.
- **Iese:** `match.finished` → [08 · Rezultat](08-rezultat.md), după ce s-a terminat animația ultimei ture.
- **Reconectare:** strat peste ecran, vezi [10](10-reconectare.md).

## Regiuni

Referință 1440×900. Scena PixiJS ocupă tot ecranul; HUD-ul Svelte stă deasupra, cu margine de 24 px.

| Regiune | Poziție (1440×900) | Conținut |
| --- | --- | --- |
| Plăcuța ta | stânga-sus, 430 × ~120 px | `NamePlate`: portret, nume, clasă, `HpBar`, `ManaPips`, `FavorMeter` (sub mană), `StatusChip`-uri |
| Jurnalul | sub plăcuța ta, ~300 px lățime, pliabil | titlul `ro.announcer.title`; `TurnLogEntry` în varianta „crainic” pentru ultima tură rezolvată; pliat: ultimul rând și butonul „Jurnal” |
| Timpul | centru-sus, ~300 px | `ro.battle.turn(n)` (Cinzel), `TurnTimer`; în canalizare devine `RuneCircle` |
| Plăcuța adversarului | dreapta-sus, 430 × ~120 px, în oglindă | `NamePlate` cu `FavorMeter` și indicatorul `canalizează` / `a ales` / `se reconectează · 0:48` |
| Reacția publicului | sub `TurnTimer`, centrat, după rezolvare | `CrowdReaction`: „Publicul se ridică pentru {vraja}” și schimbarea favoarei („+2”) |
| Scena | tot ecranul, personajele la ~y 570 | Magul stânga, Cavalerul dreapta; cercul de canalizare, efectele, cifrele de damage |
| Bara de jos | jos, lățime totală minus 48 px, ~248 px înălțime, `Panel` | stânga: `IncantationField` și rândul de 7 `AbilitySlot` + `Pas`; dreapta: `SpellCard` (480 px) |

Un singur accent puternic: vraja activă din `SpellCard` (butonul de aruncare în culoarea elementului).

La 1280 px: plăcuțele scad la 380 px, `SpellCard` la 440 px, câmpul de incantație se îngustează; sloturile
rămân 56 × 56 px.

## Componente

- **`NamePlate`**: portret (cerc, contur `gold` la tine, neutru la adversar), nume (Cinzel), clasa, `HpBar` cu
  `ro.common.hp(current, max)` în JetBrains Mono, `ManaPips` (10 romburi, pline cât ai mană, plus cifra),
  rândul de `StatusChip`. La adversar se adaugă indicatorul de stare.
- **`StatusChip`**: iconiță + nume (`ro.statuses.*`) + valoare/durată; culoarea elementului care l-a pus. Un
  Puls în așteptare apare pe cel care l-a aruncat (`ro.statuses.pulse`, `ro.battle.pulsePending`).
- **`Tooltip`**: pe orice stare (`ro.statusTooltips.*`) și rună (`ro.runeTooltips.*`), cu valoarea exactă și
  durata.
- **`TurnTimer`**: clepsidră + secunde (`clock()` din `ro.ts`). În canalizare se transformă în `RuneCircle`
  mic, iar secundele rămân înghețate, estompate, cu `ro.battle.timerPaused`.
- **`AbilitySlot`** (7): tasta (1–7), iconița, costul în mană (colț dreapta-jos), reîncărcarea (cifră mare
  peste slot + `ro.battle.slots.cooldown(n)` în tooltip). Grupate sub etichetele `ro.battle.slots.abilities`
  (1–3), `ro.battle.slots.grimoire` (4–6), `ro.battle.slots.improvisation` (7). Slotul 7 gol arată
  `ro.battle.slots.emptyImprovisation`.
- **`Button` „Pas”** lângă sloturi (`ro.battle.pass`, tooltip `ro.battle.passHint`).
- **`IncantationField`**: eticheta `ro.incantation.label`, câmpul (max 200 de caractere,
  `ro.incantation.length(n, 200)`), butonul `ro.incantation.submit` cu tasta Enter, regula
  `ro.incantation.onePerTurn`; prima dată, exemplele clicabile.
- **`SpellCard`**: vraja slotului selectat (vezi „SpellCard” mai jos).
- **`TurnLogEntry`**: o linie pe eveniment, cu iconiță și culoarea elementului pe cifre.
- **`FailureMessage`**: deasupra câmpului de incantație, pentru orice eșec; tiparul e în [07](07-esecuri.md).

### SpellCard

De sus în jos:

1. Numele vrăjii (Cinzel 700, culoarea `-core` a elementului) și, dacă e cazul, marcajul
   `ro.incantation.card.adjusted` (iconiță + text).
2. Rândul de `RuneChip`: forma, elementul, efectele, în ordinea catalogului. Sub fiecare, fragmentul care a
   chemat-o, între ghilimele („care explodează”); runele fără fragment au `ro.incantation.card.implicit`.
   Runa tăiată de buget apare la final, cu contur punctat, eticheta tăiată și cuvintele care au cerut-o;
   tooltip `ro.incantation.card.adjustedHint`. Fragmentele apar doar la improvizațiile tale; la vrăjile din
   Grimoar și la abilități, doar runele.
3. Descrierea scurtă (`describeSpell`).
4. Bara de echilibru: `ro.incantation.card.balance` + `ro.incantation.card.balanceValue(power, 100)`, umplută
   proporțional, fără procente.
5. Cifrele: damage direct (`ro.common.damage`), efect în timp (`ro.incantation.card.overTime`), scut
   (`ro.incantation.card.shield`), toate din `resolveStats`.
6. Rândul de jos: `ro.incantation.card.cost` cu `ro.common.manaAmount`, `ro.incantation.card.cooldown` cu
   `ro.incantation.card.cooldownValue`, și `Button` principal `ro.battle.cast(mana)`.

## Stări

### Alegerea (`choosing`)

| Stare | Ce se vede |
| --- | --- |
| Prima tură a primului meci | câmp gol cu `ro.incantation.placeholder`; sub el `ro.incantation.examplesLabel` și exemplele clasei (`ro.incantation.examples[classId]`) ca butoane; slotul 7 gol; `SpellCard` arată abilitatea selectată (slotul 1); jurnalul pliat |
| Exemplele, mai târziu | apar până la prima incantație reușită a jucătorului (marcaj în `localStorage`), apoi niciodată |
| Slot selectat | conturul slotului în `gold`; `SpellCard` arată vraja lui |
| Slot în reîncărcare | slot întunecat, cifra turelor rămase peste iconiță; se poate selecta ca să-i citești cardul, butonul de aruncare e dezactivat cu `ro.battle.slots.onCooldown(n)` |
| Mană insuficientă | slotul arată costul în `hp` și iconiță de lacăt; la încercarea de aruncare, `FailureMessage` cu `ro.failures.needMana(need, have)` și `ro.failures.needManaNote`; vraja rămâne în slot |
| Ai ales | sloturile și câmpul se blochează; `ro.battle.chosen` sub sloturi; slotul ales rămâne marcat |
| Adversarul canalizează | `ro.battle.opponent.channeling` în plăcuța lui; în scenă, cerc de rune la picioarele lui și aură discretă |
| Adversarul a ales | `ro.battle.opponent.ready` cu bifă |
| Ultimele 10 s | clepsidra din `TurnTimer` pulsează o dată pe secundă (opacitate); fără roșu și fără bară; cifrele rămân `text` |
| Timp expirat | dacă n-ai ales, pas automat: `ro.battle.autoPass` |

### Incantația (în `choosing`)

| Stare | Ce se vede |
| --- | --- |
| Scriere | contorul de caractere; descifrarea anticipată nu se vede deloc |
| Canalizare (Enter) | ritualul din [06](06-ritual.md): `TurnTimer` → `RuneCircle`, timpul stă, cerc la picioarele tale; `SpellCard` se umple pe măsură ce runele se așază |
| Gata | vraja intră în slotul 7 și e selectată automat; dacă slotul era plin, se vede o clipă `ro.incantation.replacesImprovisation` |
| Folosită | după o incantație reușită sau respinsă, câmpul se dezactivează cu `ro.incantation.usedThisTurn` până la tura următoare |
| Eșec | [07 · Eșecuri](07-esecuri.md): respingere, risipire |

### Rezolvarea (`resolving`)

| Stare | Ce se vede |
| --- | --- |
| Sloturi blocate | bara de jos se estompează; `ro.battle.turn(n)` + `ro.battle.resolving` în locul timpului |
| Dezvăluire | deasupra adversarului, `ro.battle.reveal(name, spell)` cu `RuneChip`-urile vrăjii lui, fără fragmente |
| Animație | evenimentele din `turn.resolved`, în ordine: apărare (scuturi, eschive), Pulsurile din tura trecută, vrăjile noi simultan, finalul turei (arsură, bazin, durate, regenerare). Ritm din `DESIGN.md`, „VFX procedural” |
| Cifre | damage în Cinzel cu contur închis, deasupra țintei; recul 6–8 px; flash scurt în culoarea elementului |
| Jurnal | intrările turei apar una câte una, odată cu animația; fiecare are replica crainicului (`ro.announcer.*`), dedesubt cifrele (`ro.battle.log.*`) și, când e cazul, rândul favoarei (`ro.favor.logLine`) |
| Publicul | la finalul animației, `CrowdReaction` sub `TurnTimer` (2 s, apoi dispare) pentru fiecare jucător a cărui favoare s-a schimbat; `FavorMeter` se umple sau se golește cu o treaptă |
| Gata | `HpBar`, `ManaPips`, stările se actualizează la finalul animației; tura următoare începe |

### Alte stări

- **Jurnal pliat / deschis**: memorat în `localStorage`; pliat arată doar butonul `ro.battle.log.title` +
  `ro.battle.log.turnHeading(n)`.
- **Ultima tură**: după `match.finished`, animația se termină, apoi trecerea în Rezultat.
- **Reconectare**: vezi [10](10-reconectare.md).

## Date

| Valoare | Sursă |
| --- | --- |
| HP, mană, stări, tura, timpul | schema publică Colyseus („Multiplayer” → „Reguli”: starea publică) |
| HP maxim | `classHp(classId)` |
| Mană maximă | `catalog.rules.maxMana` |
| Puls în așteptare | schema publică, `pulse` și `pulseDamage` (se vede pe cel care l-a aruncat) |
| Sloturile 1–3 | `CLASSES[classId].baseAbilities`, primite în `loadout`; cifre din `resolveStats(abilityRunes(...))` |
| Sloturile 4–6 | vrăjile trimise cu `prepare`, primite înapoi în `loadout`; cifre din `resolveStats` |
| Slotul 7 | ultimul `incant.result` reușit (doar pentru autor): rune cu fragmente, efecte tăiate, nume, straturi vizuale, cost |
| Reîncărcările | `loadout`, doar pentru jucătorul lor: la începutul meciului, după fiecare `turn.resolved`, la reconectare |
| Starea adversarului | `opponent.status`: `idle` / `channeling` / `ready` |
| Vraja adversarului | `turn.resolved`: numele și runele, niciodată textul |
| Evenimentele turei, jurnalul | `turn.resolved`: lista ordonată de evenimente |
| Favoarea (0–5) a fiecăruia | calculată de motor și trimisă în `turn.resolved`, ca evenimente de favoare (jucător, schimbare, motiv); valoarea curentă în schema publică (propunere, vezi mai jos) |
| Replica crainicului | șablonul `ro.announcer.*` ales după tipul evenimentului, cu clasa luptătorului (`ro.announcer.fighter`, `fighterObject`, `fighterGenitive`) și numele vrăjii; clientul nu inventează text |
| Exemplele văzute, jurnal pliat | `localStorage` |
| Timpul de alegere, timpul de incantație | config de server (30 s, 10 s) |
| Ce trimite clientul | `incant.preview` (fundal), `incant.commit` (Enter), `choose` (slot sau `pass`) |

## Interacțiuni și tastatură

- **1–7** selectează slotul (`SpellCard` îl arată). **Space** confirmă slotul selectat (`choose`). Tastele nu
  acționează cât timp focusul e în câmpul de incantație.
- Pe un buton focalizat, Space păstrează sensul butonului (PR 8.1): pe un slot neselectat îl selectează
  (`AbilitySlot`), pe „Pas” și pe „Aruncă” le apasă; pe slotul deja selectat și oriunde în afara butoanelor
  confirmă tura.
- **Confirmarea e finală** (`DESIGN.md` revizia 4, „Tura”): după Space sau „Aruncă”, alegerea nu se mai schimbă
  în tura asta; sloturile trec în „dezactivat”, butonul devine `ro.incantation.card.chosen`, iar câmpul de
  incantație devine doar de citit. Adversarul vede doar `ro.battle.opponent.ready` („a ales”), niciodată ce ai
  ales, până la rezolvare.
- **Enter** în câmp = `ro.incantation.submit` (`incant.commit`). Câmpul e un singur paragraf: Shift+Enter nu
  face rând nou. **Escape** iese din câmp și dă tastele înapoi sloturilor.
- Clic pe `ro.battle.cast(mana)` = selectează + confirmă.
- „Pas” are doar buton, fără tastă (propunere).
- Clic pe un exemplu pune textul în câmp și mută focusul acolo; nu incantează singur.
- După confirmare, alegerea nu se mai schimbă în tura asta (propunere).
- **Descifrarea anticipată**: după 700 ms fără tastare și minimum 12 caractere, clientul trimite
  `incant.preview`; cel mult 3 pe tură; nu se vede nimic pe ecran.
- O incantație (`incant.commit`) pe tură. Respingerea o consumă; risipirea și mana insuficientă nu.
- Hover sau focus pe stare, rună, slot → `Tooltip`.

## Texte

| Cheie | Text |
| --- | --- |
| `ro.battle.turn(n)` | Tura {n} |
| `ro.battle.turnOfLimit(n, limit)` | Tura {n} din {limit} (în tooltip-ul timpului) |
| `ro.battle.resolving` | Rezolvare |
| `ro.battle.timerPaused` | Timpul stă cât canalizezi. |
| `ro.battle.slots.abilities` / `.grimoire` / `.improvisation` | Abilități / Grimoar / Improvizație |
| `ro.battle.slots.emptyImprovisation` | Scrie o incantație |
| `ro.battle.slots.cooldown(n)` | Reîncărcare: {n tură / ture} |
| `ro.battle.slots.onCooldown(n)` | Revine în {n tură / ture}. |
| `ro.battle.slots.slotLabel(name, mana, key)` | {name}, {mana} mană, tasta {key} |
| `ro.battle.pass` / `ro.battle.passHint` | Pas / Nu faci nimic și păstrezi mana. |
| `ro.battle.cast(mana)` | Aruncă · {mana} mană |
| `ro.battle.chosen` | Ai ales. Aștepți adversarul. |
| `ro.battle.autoPass` | Timpul s-a scurs. Ai trecut tura. |
| `ro.battle.refused.*` | motivul unui `choice.refused`, în `FailureMessage`: Slotul e gol. Alege altă vrajă., Vraja nu e gata tura asta., Ai nevoie de mai multă mană., Nu poți alege acum. Aștepți tura următoare., Ai ales deja tura asta., Meciul s-a încheiat., Vraja asta nu intră în slotul de Improvizație., Vraja e deja în alt slot. Când clientul știe cifrele: `ro.battle.slots.onCooldown(n)`, `ro.failures.needMana(need, have)` |
| `ro.battle.pulsePending` | lovește tura următoare |
| `ro.battle.opponent.channeling` / `.ready` / `.reconnecting(time)` | canalizează / a ales / se reconectează · 0:48 |
| `ro.battle.reveal(name, spell)` | {name} aruncă {spell} |
| `ro.battle.log.*` | Jurnal, Arată jurnalul, Ascunde jurnalul, Tura {n}, {who}: {spell}, {who} trece tura, {n} damage, scutul oprește {n}, scut {n}, scut de gheață {n}, explozia sparge scutul de gheață, se ferește, arsură, {n} damage, bazin, {n} damage, scutul de gheață stinge arsura, −{n} mană la regenerare, pulsul lovește, {n} damage, +{n} mană |
| `ro.announcer.title` | Crainicul arenei |
| `ro.announcer.*` | o replică pe tip de eveniment, la persoana a treia: „Cavalerul ridică {vraja}. Scutul ține {n}.”, „{vraja} îl lovește pe Cavaler.”, „Focul sparge scutul de gheață al Cavalerului.”, „Magul adună o vrajă. Cade în tura următoare.” |
| `ro.favor.label` / `.value(n, max)` / `.tooltip` | Favoare / {n} / 5 / Publicul răsplătește improvizațiile, vrăjile noi și interacțiunile. Nu schimbă lupta. |
| `ro.favor.crowdRises(spell)` / `.crowdBored(spell)` / `.delta(n)` | Publicul se ridică pentru {vraja} / Publicul se plictisește de {vraja} / +1, −1 |
| `ro.favor.logLine(delta, reason)` | Publicul: +1 favoare · vrajă nouă în meci |
| `ro.incantation.label` / `ro.incantation.submitHint` | Grimoar / Enter incantează |
| `ro.incantation.placeholder` | Descrie vraja: ce arunci și cum lovește. |
| `ro.incantation.submit` | Incantează |
| `ro.incantation.length(n, max)` | {n} / {max} |
| `ro.incantation.onePerTurn` | O incantație pe tură. |
| `ro.incantation.usedThisTurn` | Ai folosit incantația turei. |
| `ro.incantation.examplesLabel` | Încearcă |
| `ro.incantation.examples.ashMage` | Lance de foc care explodează · Scut de cenușă care arde atacatorul |
| `ro.incantation.examples.frostKnight` | Ploaie de cioburi de gheață · Val de brumă care îi amorțește mâinile |
| `ro.incantation.replacesImprovisation` | Noua vrajă o înlocuiește pe cea din slotul de Improvizație. |
| `ro.incantation.card.*` | Ajustat, Ai cerut mai mult decât încape. Runa tăiată a ieșit din buget., implicit, Cuvintele tale. Adversarul vede doar numele și runele., Echilibru, {power} / {budget}p, Cost, Reîncărcare, {n tură / ture}, apoi {n} pe tură, {n tură / ture}, scut {n} |
| `ro.statuses.*` | Arsură, Bazin, Încetinire, Scut, Scut de gheață, Eschivă, Puls în așteptare |
| `ro.statusTooltips.*`, `ro.runeTooltips.*` | tooltip-urile cu valori din catalog sau din starea serverului |
| `ro.common.hp`, `ro.common.manaAmount`, `ro.common.damage` | {current} / {max}, {n} mană, {n} damage |

## Accesibilitate

- Sloturile sunt `button` cu `aria-label` = `ro.battle.slots.slotLabel(...)`, plus `aria-pressed` pentru
  selecție și `aria-disabled` cu motivul (reîncărcare, mană) în `aria-describedby`.
- `HpBar` are `role="meter"` cu `aria-valuenow` / `aria-valuemax`; la fel mana.
- Stările au iconiță + text; tooltip-urile se deschid și la focus.
- Jurnalul are `aria-live="polite"`; dezvăluirea vrăjii adversarului și rezultatul incantației (`ro.incantation.settledLive`) se anunță.
- Timpul nu se anunță la fiecare secundă; doar la 10 s și la 5 s rămase.
- `prefers-reduced-motion`: fără tremur de ecran, fără hit-stop, cifrele apar pe loc, cercurile nu se rotesc.
- Contrast 4,5:1 pe toate textele HUD-ului, inclusiv peste scenă (panourile au fundal `panel` opac 90%).

## Criterii de acceptare

- [ ] HP, mană, stări și timp se citesc fără hover; orice stare și rună are tooltip cu valoarea exactă.
- [ ] Cele 7 sloturi arată tasta, costul și reîncărcarea; 1–7 le selectează, Space confirmă, Enter incantează.
- [ ] Tastele de joc nu acționează cu focusul în câmp.
- [ ] O vrajă cu mană insuficientă arată `ro.failures.needMana` și rămâne în slot.
- [ ] `SpellCard` arată fragmentele doar pentru improvizațiile autorului; „Ajustat” arată runa tăiată și cuvintele ei.
- [ ] Adversarul vede „canalizează” cât scrii și „a ales” după confirmare, niciodată textul.
- [ ] La rezolvare, vraja adversarului apare cu nume și rune; evenimentele se animă în ordinea primită.
- [ ] Clientul nu calculează nicio valoare a turei: toate cifrele vin din `turn.resolved` sau din schema publică.
- [ ] Jurnalul se pliază și își păstrează starea la reîncărcare.
- [ ] Fiecare intrare din jurnal are replica crainicului din `ro.announcer`, cu cifrele dedesubt.
- [ ] `FavorMeter` arată favoarea primită de la server pe ambele plăcuțe; `CrowdReaction` apare după rezolvare doar când favoarea s-a schimbat; clientul nu calculează favoarea.
- [ ] După Space sau „Aruncă” alegerea nu se mai schimbă; adversarul vede doar „a ales”.
- [ ] Exemplele apar doar până la prima incantație reușită.
- [ ] 60 fps pe grafică integrată în timpul animației.

## Propuneri și întrebări deschise

- **Favoarea în protocol** (propunere): `turn.resolved` primește evenimente `favor` (`player`, `delta`, `reason`:
  `improvisation` / `newSpell` / `interaction` / `repeat`), iar schema publică ține `favor` pe fiecare jucător,
  ca să se vadă corect și după reconectare.
- **Tribunele și salutul de final** nu apar în rev3: se hotărăsc după următoarea revizie a explorărilor vizuale.

- **Reîncărcările** (hotărât în PR 8.1): nu intră în starea publică. Serverul îi trimite fiecărui jucător doar
  sloturile lui, cu vrăjile și reîncărcările, în mesajul privat `loadout` (`DESIGN.md`, „Multiplayer” → „Mesaje”).
- **Pas fără tastă** (propunere), ca să nu fie apăsat din greșeală.
- **Contorul de ture** față de limita de 12: propunere, `ro.battle.turnOfLimit` doar în tooltip, ca să nu
  încarce HUD-ul.
