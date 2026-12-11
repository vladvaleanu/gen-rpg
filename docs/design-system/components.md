# Componente

Cele 21 de componente ale prototipului. Numele sunt aceleași în documente, mockup-uri și cod (componente
Svelte în `apps/client`). Fiecare are aici anatomia, toate stările, datele pe care le arată, tastatura,
accesibilitatea și notele de text; artefactul „Arena de Cenușă — design system” le arată desenate.

Culorile, razele și tipografia sunt cele din [`foundations.md`](foundations.md); timpii, din
[`motion.md`](motion.md). Textele finale stau în `apps/client/src/copy/ro.ts`; exemplele de aici arată tonul.
Cifrele de joc din exemple sunt reale (catalogul de la revizia 3) și vin mereu de la server, niciodată
scrise în componentă.

| Componentă | Grup | Ce face |
| --- | --- | --- |
| [`Button`](#button) | Acțiuni | acțiunea unui ecran: principală (plină) sau secundară (contur) |
| [`Panel`](#panel) | Structură | suprafața de bază: panou, card, dock |
| [`AbilitySlot`](#abilityslot) | Luptă | un slot din bara de jos, cu tastă, cost și reîncărcare |
| [`RuneChip`](#runechip) | Vrăji | o rună, cu fragmentul care a chemat-o; tăiată dacă „Ajustat” a scos-o |
| [`SpellCard`](#spellcard) | Vrăji | vraja descifrată, gata de aruncat |
| [`HpBar`](#hpbar) | Stare | bara de viață |
| [`ManaPips`](#manapips) | Stare | cele 10 pietre de mană |
| [`StatusChip`](#statuschip) | Stare | o stare activă, cu iconiță și ture |
| [`FavorMeter`](#favormeter) | Stare | favoarea publicului, 0–5 |
| [`Tooltip`](#tooltip) | Informație | valoarea exactă și durata |
| [`FailureMessage`](#failuremessage) | Informație | orice refuz, mană insuficientă, risipire |
| [`NamePlate`](#nameplate) | Luptă | portret, nume, clasă, HP, mană, stări, indicatorul adversarului |
| [`TurnTimer`](#turntimer) | Luptă | tura și clepsidra, care devine cerc de rune |
| [`RuneCircle`](#runecircle) | Vrăji | cercul cu 4 locașuri al incantației |
| [`TurnLogEntry`](#turnlogentry) | Luptă | un rând din jurnalul turei; varianta crainicului |
| [`CrowdReaction`](#crowdreaction) | Luptă | anunțul scurt al publicului de după tură |
| [`IncantationField`](#incantationfield) | Vrăji | câmpul de text, „Incantează” și exemplele |
| [`TextField`](#textfield) | Acțiuni | câmpul de o linie: numele jucătorului, codul camerei |
| [`ClassCard`](#classcard) | Ecrane | cardul unei clase |
| [`RoomCode`](#roomcode) | Ecrane | codul de 5 litere al camerei |
| [`ResultSummary`](#resultsummary) | Ecrane | rezultatul meciului |

## Reguli comune

- **Focus:** inel `text` de 2 px la 2 px distanță, doar la `:focus-visible`. Selecția e un contur `gold`.
  Un element poate fi selectat și focalizat în același timp; se văd amândouă.
- **Dezactivat:** conținutul la 45% opacitate (`opacity.disabled`), fără hover, `aria-disabled="true"`.
  Motivul se spune în tooltip sau alături, nu doar prin opacitate.
- **Hover:** conturul trece de la `border-strong` la `text-muted`, în 120 ms. Nimic nu crește și nu
  strălucește la hover.
- **Ținte:** minimum 44 × 44 px.
- **Fără așteptare vizibilă:** nicio componentă nu are spinner, schelet animat sau procent.
- **Ce vede adversarul:** numele vrăjii și runele. Niciodată fragmentele sau textul incantației.

---

## Button

Acțiunea unui ecran: principală (plină) sau secundară (contur). Un singur buton principal pe ecran.

**Anatomie**

1. Container: înălțime 44 px (`sizes.control`), 52 px pe ecranele din afara luptei (`sizes.controlLarge`);
   padding orizontal 16–20 px; rază 10 px.
2. Etichetă: verb, Inter 14, 600 la principal, 500 la secundar.
3. Sufix opțional, despărțit prin „·”: costul („Aruncă · 3 mană”).
4. Iconiță opțională la stânga, 16 px.

**Variante**

| Variantă | Fond | Text | Contur | Folosire |
| --- | --- | --- | --- | --- |
| `primary`, ton `interface` | `gold` | `bg` | — | acțiunea ecranului: „Creează cameră”, „Revanșă”, „Intră” |
| `primary`, ton `fire` | `fire-deep` | `bg` | — | „Aruncă”, Mag de Cenușă |
| `primary`, ton `frost` | `frost` | `bg` | — | „Aruncă”, Cavaler de Ger |
| `secondary` | transparent | `text` | `border-strong` | orice altă acțiune: „Înapoi în lobby”, „Copiază linkul” |

**Stări**

| Stare | Cum arată |
| --- | --- |
| normal | ca în tabelul de variante |
| hover | principal: luminozitate +8% (`filter: brightness(1.08)`); secundar: contur `text-muted`, fond `panel-raised` |
| apăsat | coboară 1 px, luminozitate −5%, 80 ms |
| focus | inelul de focus în jurul containerului |
| dezactivat | 45% opacitate, fără hover; motivul e scris alături sau în tooltip |
| în așteptarea serverului | rămâne apăsat și dezactivat până se schimbă ecranul; fără spinner, fără text nou |

**Date:** eticheta, varianta și tonul, sufixul opțional, dezactivat cu motiv.

**Tastatură:** `Enter` și `Space` îl activează.

**Accesibilitate:** element `<button>`; dacă eticheta e scurtată sau are doar iconiță, `aria-label` cu
acțiunea întreagă („Aruncă Lance de jar, 3 mană”).

**Text:** verb la imperativ, persoana a doua, fără puncte de suspensie, fără exclamații: „Incantează”,
„Aruncă”, „Creează cameră”, „Intră în cameră”, „Păstrează în Grimoar”, „Revanșă”, „Înapoi în lobby”.

---

## Panel

Suprafața de bază pentru tot ce stă grupat: panou, card, dock.

**Anatomie**

1. Suprafață: `panel`, contur 1 px `border`, rază 14 px, padding 16 px.
2. Antet opțional: titlu de secțiune (Cinzel 15, 700, `gold`) și, la dreapta, o informație scurtă
   (Inter 12, `text-muted`).
3. Conținut.

**Variante**

| Variantă | Suprafață | Rază | Padding | Folosire |
| --- | --- | --- | --- | --- |
| `default` | `panel` | 14 | 16 | carduri, ecrane din afara luptei |
| `raised` | `panel-raised` | 10 | 12 | un bloc în interiorul unui panou |
| `overlay` | `panel` la 90% | 14 | 12–16 | plăcile de nume și jurnalul, peste scenă |
| `dock` | `panel` la 94% | 16 | 20 | bara de jos din luptă |

**Stări**

| Stare | Cum arată |
| --- | --- |
| normal | contur `border` pe toate laturile |
| activ | marginea de sus devine `gold` (dock-ul, cât timp alegi) |
| inactiv | conținutul la 45% și inert (dock-ul în rezolvare) |

**Date:** titlul și informația din antet, starea.

**Tastatură:** nu e focalizabil.

**Accesibilitate:** `<section>` cu `aria-labelledby` spre titlu, când are titlu.

**Text:** titlul de secțiune e un substantiv sau o frază scurtă: „Grimoar”, „Jurnal”, „Abilități”.

---

## AbilitySlot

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

---

## RuneChip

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

---

## SpellCard

Vraja descifrată, cu tot ce trebuie ca s-o arunci: nume, rune cu fragmente, echilibru, cost, reîncărcare.

**Anatomie** (de sus în jos)

1. Antet: numele vrăjii (Cinzel 20, 700, în miezul elementului: `fire-core` sau `frost-core`); la dreapta,
   marcajele „Pertinentă” (contur și bifă `ok`) și, dacă e cazul, „Ajustat” (contur `border-strong`,
   iconiță de tăietură și text `text-muted`).
2. Descrierea: o frază din șabloane, Inter 13, `text-muted` („Lovește din zbor și explodează la impact.”).
3. Runele: `RuneChip`, cu fragmentele lor, în ordinea formă, element, efecte.
4. Runele tăiate (doar la „Ajustat”): eticheta „Tăiate ca să încapă” și `RuneChip` tăiate.
5. Echilibrul: eticheta „Echilibru”, bara (pistă `bg`, umplere `gold`, înălțime 8 px, rază 6 px) și
   valoarea „80 / 100” în JetBrains Mono.
6. Efectul pe scurt: Inter 14, `text` („26 damage · arsură 6 × 2 ture”).
7. Subsol: costul („3 mană”, `mana`), reîncărcarea („Reîncărcare 2 ture”, `text-muted`) și butonul
   principal în tonul elementului: „Aruncă · 3 mană”.

**Variante**

| Variantă | Ce arată | Unde |
| --- | --- | --- |
| `full` | tot | Improvizația în luptă, Grimoarul |
| `compact` | nume, rune fără fragmente, cost, reîncărcare | pregătire, rezultat, lista Grimoarului |
| `opponent` | nume și rune, fără fragmente, fără echilibru | jurnal, bannerul vrăjii adversarului |

**Stări**

| Stare | Cum arată |
| --- | --- |
| în așezare | apare în ordinea ritualului: runele la 150 ms, bara se umple în 450 ms, numele literă cu literă |
| gata | ca la anatomie; butonul „Aruncă” e accentul ecranului |
| mană insuficientă | „Aruncă” dezactivat; `FailureMessage` „Ai nevoie de 4 mană, ai 3.”; vraja rămâne în slot |
| în reîncărcare | „Aruncă” dezactivat, cu „Reîncărcare: încă 1 tură” alături |
| aleasă pentru tură | butonul devine chip-ul „Aleasă” (bifă, `text`); cardul nu se mai schimbă până la rezolvare |
| ajustată | marcajul „Ajustat” și secțiunea de rune tăiate |

**Exemplu (Mag de Cenușă):** „Lance de foc care explodează, îl aprinde și lasă lavă pe pământ” →
Lance de jar. Proiectil („lance”) 30p · Foc (implicită) 10p · Explozie („care explodează”) 20p · Arsură
(„îl aprinde”) 20p; tăiată: Bazin („lasă lavă pe pământ”). Echilibru 80 / 100, 4 mană, reîncărcare
2 ture, 26 damage și arsură 6 × 2 ture.

**Date:** numele, elementul, runele (id, tip, etichetă, puncte, fragment), runele tăiate, `adjusted`,
puterea (puncte din 100), costul, reîncărcarea, descrierea din șablon, efectul pe scurt, dacă se poate
arunca și de ce nu.

**Tastatură:** `Tab` ajunge la lista de rune, apoi la buton. `Enter` pe „Aruncă” alege vraja; `Space`, oriunde
în afara câmpului de text, confirmă tura.

**Accesibilitate:** `<article>` cu `aria-labelledby` spre nume; bara de echilibru e `role="meter"`
(`aria-valuenow`, `aria-valuemax="100"`, „Echilibru”); când cardul e gata, se anunță prin `aria-live`
numele și costul („Lance de jar, 4 mană”).

**Text:** singurul text venit de la interpretor e numele, după regulile anti-slop. Descrierea și efectul
pe scurt vin din șabloane; cifrele, din catalog.

---

## HpBar

Bara de viață, cu cifra alături și urma ultimei lovituri.

**Anatomie**

1. Pista: `bg`, contur 1 px `border`, înălțime 12 px, rază 6 px.
2. Umplerea: `hp`.
3. Urma de damage: segmentul pierdut, în `text-muted`, care se scurge în 400 ms după impact.
4. Cifra: „82 / 100” în JetBrains Mono 12, `text`, lângă bară (nu peste umplere).
5. Scutul, când există: „· scut 25” după cifră, în culoarea principală a elementului scutului.

**Stări**

| Stare | Cum arată |
| --- | --- |
| plină | umplere 100% |
| lovită | urma de damage, apoi scurgerea |
| cu scut | sufixul de scut lângă cifră; `StatusChip` „Scut” în placa de nume |
| la zero | pistă goală, „0 / 100” |
| oglindită | la adversar, umplerea pornește din dreapta și cifra stă în stânga |

Bara nu își schimbă culoarea când viața scade.

**Date:** HP curent, HP maxim (100 Mag, 130 Cavaler, din catalog), ultimul damage, scutul activ.

**Accesibilitate:** `role="meter"`, `aria-valuemin="0"`, `aria-valuemax`, `aria-valuenow`, `aria-label="Viață"`.
Schimbările se anunță prin jurnal, nu prin bară.

---

## ManaPips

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

---

## StatusChip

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

---

## FavorMeter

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

---

## Tooltip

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

---

## FailureMessage

Un singur tipar pentru orice nu iese: respingerile, mana insuficientă și risipirea. Același loc, aceeași
formă, în limbaj de joc.

**Anatomie**

1. Container: `panel-raised`, contur 1 px `border-strong`, rază 10 px, padding 12 × 16 px; apare deasupra
   câmpului de incantație (în luptă) sau sub el (în Grimoar).
2. Iconița: 24 px, `text-muted`: cerc de rune crăpat (respingere, risipire) sau piatră de mană goală (mană).
3. Mesajul: Inter 14, 500, `text`; cifrele de mană în `mana`.
4. Urmarea, opțional: ce se întâmplă acum, Inter 12, `text-muted`.

**Variante**

| Variantă | Mesaj (Mag) | Mesaj (Cavaler) | Urmarea |
| --- | --- | --- | --- |
| `healing` | Focul nu știe să vindece. Încearcă un scut de cenușă. | Gerul nu vindecă. Încearcă un zid de brumă. | improvizația turei e folosită |
| `foreign_element` | Grimoarul tău vorbește doar limba focului. | Grimoarul tău vorbește doar limba gerului. | improvizația turei e folosită |
| `control` | Focul nu poate ține pe nimeni pe loc. | Gerul nu oprește pe nimeni de tot. Încearcă să-l încetinești. | improvizația turei e folosită |
| `summon` | În arenă nu intră alți luptători. | la fel | improvizația turei e folosită |
| `no_spell` | Grimoarul nu vede o vrajă aici. Spune ce arunci și cum lovește. | la fel | improvizația turei e folosită |
| `moderation` | Grimoarul refuză aceste cuvinte. | la fel | improvizația turei e folosită |
| mană insuficientă | Ai nevoie de 4 mană, ai 3. | la fel | vraja rămâne în slot |
| risipire | Incantația s-a risipit. | la fel | poți incanta din nou |

Mesajele de respingere vin din `packages/runes/src/messages.ts`; aici nu se rescriu.

**Stări**

| Stare | Cum arată |
| --- | --- |
| apare | 180 ms, opacitate și 4 px pe verticală; fără tremur |
| vizibil | rămâne până la următoarea acțiune (scrii, alegi un slot, se termină tura) |
| cu cuvinte subliniate | la respingere, cuvintele care au provocat-o sunt subliniate discret în câmp |

**Accesibilitate:** `role="status"`, `aria-live="polite"`; risipirea e `assertive`. Iconița e `aria-hidden`.

**Text:** fără „Eroare”, fără roșu, fără exclamații. Mesajul spune ce s-a întâmplat în lume și, dacă se
poate, ce să încerci.

---

## NamePlate

Placa unui luptător: portret, nume, clasă, HP, mană, stări și, la adversar, ce face acum.

**Anatomie**

1. Container: `Panel` `overlay`, lățime 430 px, padding 14 px, rază 14 px; colțul stânga-sus (tu) sau
   dreapta-sus (adversarul).
2. Portret: cerc de 64 px (`sizes.portrait`), vectorial; contur 2 px `gold` la tine, `border-strong` la
   adversar.
3. Nume: Cinzel 18, 700, `text`. Clasă: Inter 12, `text-muted` („Mag de Cenușă”).
4. `HpBar`.
5. `ManaPips` (la adversar: aceleași pietre, fără previzualizare de cost).
6. `FavorMeter`, sub pietrele de mană (la adversar, oglindit).
7. Rândul de stări: `StatusChip`.
8. Indicatorul adversarului, lângă nume: „canalizează” (cerc de rune mic care se rotește, în culoarea
   elementului lui) sau „a ales” (bifă, `text`). Inter 12, 500.

**Stări**

| Stare | Cum arată |
| --- | --- |
| tu | portret la stânga, contur `gold` |
| adversar, alege | fără indicator |
| adversar, canalizează | „canalizează” cu cercul mic; în scenă, cercul la picioarele lui |
| adversar, a ales | „a ales”, cu bifă |
| se reconectează | portretul la 45%, „se reconectează · 0:48” (60 s de grație) |
| oglindită | la adversar, ordinea e inversată: portretul la dreapta, barele aliniate la dreapta |

**Date:** numele jucătorului, clasa, HP-ul, mana, favoarea, stările, starea adversarului
(`idle` / `channeling` / `ready` din `opponent.status`), timpul de reconectare.

**Accesibilitate:** `<section aria-label="Tu">` și `<section aria-label="Adversarul">`; schimbarea
indicatorului se anunță politicos („Adversarul a ales.”). Fără niveluri: prototipul nu are progres.

---

## TurnTimer

Tura și timpul de alegere. În timpul incantației, clepsidra devine cercul de rune și timpul stă.

**Anatomie**

1. Tura: „Tura 7”, Cinzel 26, 700, `text`, centrat sus.
2. Clepsidra: iconiță de 24 px, `gold`.
3. Timpul: „0:18”, JetBrains Mono 15, `text`.
4. Starea: o linie scurtă, Inter 12, `text-muted`.

**Stări**

| Stare | Clepsidra | Timpul | Linia de stare (exemplu) |
| --- | --- | --- | --- |
| alegi | clepsidra | curge | Alege o acțiune |
| ultimele 10 s | clepsidra pulsează o dată pe secundă (opacitate) | curge | Alege o acțiune |
| incantezi | se transformă în `RuneCircle` mic (32 px) care se rotește | stă, în `text-muted` | Timpul stă cât canalizezi. |
| ai ales | clepsidra | curge | Aștepți adversarul |
| rezolvare | ascunsă | ascuns | — |
| timp expirat | — | 0:00 | Pas. (jurnalul notează trecerea turei) |

Fără roșu și fără bară de progres: urgența se vede din clepsidră și din cifre.

**Date:** numărul turei, timpul rămas (al serverului), faza camerei, dacă incantezi.

**Accesibilitate:** `role="timer"` fără anunț continuu; la 10 s rămase se anunță o dată, politicos
(„Mai ai 10 secunde.”). Cercul de rune e decorativ.

---

## RuneCircle

Cercul cu 4 locașuri al incantației: canalizarea, așezarea runelor, crăparea, retragerea cernelii.

**Anatomie**

1. Inelul exterior: contur 1,5 px, `border-strong` în repaus, culoarea principală a elementului în ritual.
2. Inelul interior: punctat, 1 px.
3. 4 locașuri în romb, la nord, est, sud și vest: 1 formă, 2 element, 3 și 4 efecte.
4. Runele: iconițele lor, în culoarea principală a elementului.
5. Miezul: un punct în miezul elementului (`fire-core`, `frost-core`), aprins doar când vraja e gata.

**Mărimi:** 32 px în `TurnTimer`, 120 px în Grimoar și în HUD, la picioarele personajului în scenă (elipsă,
desenată în Pixi după aceeași anatomie).

**Stări**

| Stare | Cum arată | Durată |
| --- | --- | --- |
| ascuns | — | — |
| canalizare | locașuri goale, rotație lentă, locașurile pulsează în opacitate | buclă, un tur în 12 s, până la 10 s |
| așezare | runele intră una câte una; locașurile nefolosite se sting | 150 ms între rune |
| gata | rotația se oprește, miezul se aprinde | — |
| risipire | cercul crapă și se stinge în scântei | 400 ms |
| retragere | cerneala iese din cerc înapoi spre pagină, locașurile rămân goale | 600 ms |
| la adversar | canalizare fără rune, apoi gata fără rune | — |

Runele tăiate de „Ajustat” nu intră în cerc; apar doar pe card.

**Date:** starea ritualului, elementul, runele păstrate (cel mult 4).

**Accesibilitate:** decorativ (`aria-hidden="true"`); starea se spune în `TurnTimer` și prin anunțurile
`SpellCard` și `FailureMessage`. Cu mișcare redusă, cercul stă pe loc.

---

## TurnLogEntry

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

---

## CrowdReaction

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

---

## IncantationField

Câmpul în care scrii vraja, cu butonul „Incantează” și exemplele clicabile.

**Anatomie**

1. Antet: „Grimoar” (Cinzel 15, 700, `gold`) și, la dreapta, indiciul „Enter incantează” (Inter 12,
   `text-muted`).
2. Câmpul: `bg`, contur 1 px `border-strong`, rază 10 px, padding 12 × 14 px, Inter 16 / 1,45, `text`;
   înălțime 72 px în dock, 150 px în Grimoar. Maximum 200 de caractere.
3. Contorul: „64 / 200”, JetBrains Mono 12, `text-muted`, colțul dreapta-jos.
4. Butonul „Incantează”: `secondary` cât câmpul e gol; `primary` (`interface`) când are text și focus.
5. Exemplele (doar prima dată): chip-uri cu rază 6 px, contur `border`, text `text-muted`:
   „Lance de foc care explodează”, „Scut de cenușă care arde atacatorul”.

**Stări**

| Stare | Cum arată |
| --- | --- |
| gol | text de sugestie în `text-muted` („Descrie vraja: ce arunci și cum lovește.”), exemplele dedesubt |
| focus | inelul de focus în jurul câmpului |
| scrii | contorul se actualizează; descifrarea anticipată rulează în fundal, fără niciun semn |
| aproape de limită | de la 180 de caractere, contorul trece în `text` |
| la limită | nu mai primește litere; contorul „200 / 200” |
| incantezi | câmpul devine doar de citit; cuvintele se aprind de la stânga la dreapta (`text` → miezul elementului, 800 ms) |
| respinsă | cuvintele care au provocat refuzul sunt subliniate punctat în `text-muted`; `FailureMessage` deasupra |
| risipită | textul rămâne, câmpul redevine editabil; `FailureMessage` „Incantația s-a risipit.” |
| folosit în tura asta | doar de citit, butonul dezactivat; „Improvizația turei e folosită.” |
| dezactivat | în rezolvare: tot câmpul la 45% |

**Date:** textul, limita (200), dacă improvizația turei e disponibilă, cuvintele de subliniat (fragmentul
din respingere), dacă se arată exemplele.

**Tastatură:** `Enter` incantează; cât câmpul are focus, tastele `1`–`7` și `Space` scriu text și nu aleg
sloturi sau confirmă tura; `Esc` scoate focusul din câmp.

**Accesibilitate:** `<label>` legat de câmp; contorul e anunțat doar la limită; exemplele sunt butoane care
completează câmpul. Sublinierea cuvintelor se face cu un strat oglindă sub `textarea`.

**Text:** verbul e „Incantează”, nu „Analizează” sau „Generează”. Nicio etichetă nu pomenește tehnologia.

---

## TextField

Câmpul de o linie: numele jucătorului la intrare și codul camerei în lobby. Același tipar ca
`IncantationField`, fără ritual.

**Anatomie**

1. Eticheta: Inter 13, 500, `text`, deasupra câmpului, legată cu `<label>`.
2. Câmpul: înălțime 44 px (`sizes.control`), `bg`, contur 1 px `border-strong`, rază 10 px, padding 0 × 14 px,
   Inter 16, `text`; textul de sugestie în `text-muted`.
3. Regula, sub câmp: Inter 12, `text-muted` („Între 3 și 16 caractere.”).
4. Eroarea, în locul regulii: iconița cercului crăpat (16 px, `text-muted`) și mesajul în Inter 12, `text`.
5. Contorul, opțional: JetBrains Mono 12, `text-muted`, în dreapta câmpului.

**Variante**

| Variantă | Ce se schimbă |
| --- | --- |
| `text` | numele jucătorului: 3–16 caractere |
| `code` | codul camerei: JetBrains Mono 28, majuscule, spațiere 0,12em, 5 litere, alfabetul fără O și I; se poate desena în 5 celule (`RoomCode`) |

**Stări**

| Stare | Cum arată |
| --- | --- |
| gol | textul de sugestie; regula dedesubt |
| focus | inelul de focus în jurul câmpului |
| scrii | textul în `text`; regula rămâne |
| eroare | contur 1 px `text` și iconița cercului crăpat în dreapta câmpului; mesajul în locul regulii; `aria-invalid="true"` |
| dezactivat | 45%, fără focus |

Eroarea nu e roșie: roșul înseamnă doar viață. Se recunoaște după iconiță, contur și mesaj.

**Date:** valoarea, eticheta, regula, eroarea (din `ro.ts`), limita de caractere.

**Tastatură:** `Enter` trimite formularul; în varianta `code`, literele mici devin majuscule și orice alt
caracter se ignoră.

**Accesibilitate:** `<label for>`; regula și eroarea sunt legate cu `aria-describedby`; eroarea se anunță
politicos o singură dată.

**Text:** eticheta e un substantiv („Numele tău”, „Codul camerei”); regula și erorile vin din
`apps/client/src/copy/ro.ts`.

---

## ClassCard

Cardul unei clase pe ecranul de alegere: portret, HP, element și o frază.

**Anatomie**

1. Container: `Panel` `default`, aproximativ 360 × 440 px, padding 24 px.
2. Portretul: ilustrație vectorială de 160 px, desenată de mână; lumina doar în punctele magice (cristalul
   Magului, muchia sabiei Cavalerului).
3. Numele clasei: Cinzel 26, 700, `text`.
4. Elementul: chip cu iconiță și nume, în culoarea principală a elementului („Foc”, „Ger”).
5. HP: „100 HP” sau „130 HP”, JetBrains Mono 15, `text`.
6. Fraza: Inter 14, `text-muted` („Lovește tare și arde în timp.”, „Îndură, încetinește și trece prin scuturi.”).

**Stări**

| Stare | Cum arată |
| --- | --- |
| normal | contur `border` |
| hover | contur `text-muted` |
| selectat | contur de 2 px `gold`; punctele magice ale portretului se aprind în miezul elementului; chip „Aleasă” |
| focus | inelul de focus |

**Date:** clasa, numele, elementul, HP-ul (din catalog), fraza (din `classes.ts`), dacă e aleasă.

**Tastatură:** cele două carduri sunt un grup radio: săgețile mută alegerea, `Space` o confirmă.

**Accesibilitate:** `role="radiogroup"` cu `role="radio"` și `aria-checked`; portretul e `aria-hidden`.

---

## RoomCode

Codul de 5 litere al unei camere: afișat, copiat sau introdus.

**Anatomie**

1. 5 celule de 48 × 56 px, `panel-raised`, contur `border-strong`, rază 10 px, 8 px între ele.
2. Litera: JetBrains Mono 28, 500, `text`, spațiere 0,12em.
3. Acțiunea: la afișare, `Button` secundar „Copiază linkul”; la introducere, `Button` principal „Intră”.
4. Indiciul: Inter 12, `text-muted` („Trimite linkul sau codul adversarului.”).

**Alfabet:** A–Z fără O și I (fără cifre): `ABCDEFGHJKLMNPQRSTUVWXYZ`. Literele mici se transformă în
majuscule; orice alt caracter se ignoră.

**Stări**

| Stare | Cum arată |
| --- | --- |
| afișat | celulele pline; codul poate fi selectat |
| copiat | butonul spune „Link copiat”, cu bifă, 2 s |
| introducere, gol | celule cu contur punctat, cursorul în prima |
| introducere, parțial | celulele completate pline, următoarea cu inel de focus |
| complet | „Intră” devine principal |
| cameră negăsită / plină | `FailureMessage` sub celule; codul rămâne, editabil |
| aștepți adversarul | codul afișat, iar alături locul gol al adversarului din lobby |

**Date:** codul, linkul de invitație, starea introducerii, rezultatul încercării.

**Tastatură:** scrii direct literele; `Backspace` șterge; lipirea unui link sau a unui cod extrage codul;
`Enter` intră.

**Accesibilitate:** la afișare, `aria-label` cu literele despărțite („K V R T M”); la introducere, un singur
`<input>` cu `aria-label="Codul camerei, 5 litere"`, desenat în 5 celule. Introducerea e un `TextField` în
varianta `code`, cu aceleași reguli de alfabet.

---

## ResultSummary

Rezultatul meciului: victorie, înfrângere sau egal, cifrele, improvizațiile și ce urmează.

**Anatomie**

1. Container: `Panel` cu rază 16 px, centrat, lățime 720 px, padding 32 px.
2. Titlul: „Victorie”, „Înfrângere” sau „Egal”, Cinzel 32, 700, `text`.
3. Subtitlul: Inter 14, `text-muted` („În 6 ture.”).
4. Cifrele: damage total și vraja cea mai puternică (nume în miezul elementului, damage în Cinzel 20).
5. Favoarea publicului: `FavorMeter` mare și defalcarea ei, rând cu rând („Improvizații aruncate 2 · +2”,
   „Vrăji noi în meci 5 · +2”, „Focul a spart gheața 1 · +1”, „Aceeași vrajă repetată 0 · 0”). La 5 / 5, sub
   titlu apare „Favoritul mulțimii” (Cinzel 18, `gold`).
6. Improvizațiile tale: `SpellCard` `compact`, fiecare cu `Button` secundar „Păstrează în Grimoar”.
7. Acțiunile: „Revanșă” (principal, `interface`) și „Înapoi în lobby” (secundar).

**Stări**

| Stare | Cum arată |
| --- | --- |
| victorie / înfrângere / egal | doar titlul se schimbă; fără confetti, fără culori noi |
| fără improvizații | un rând în `text-muted`: „N-ai improvizat în meciul ăsta.” |
| una păstrată | cardul ei arată „Păstrată” cu bifă; celelalte butoane „Păstrează” se dezactivează (se poate păstra una) |
| adversarul a plecat | subtitlul spune de ce („Adversarul a părăsit meciul.”) |
| revanșă cerută | „Revanșă” rămâne apăsat; „Adversarul vrea revanșă.” când celălalt a cerut-o |

**Date:** rezultatul (`match.finished`), turele, damage-ul total, vraja cea mai puternică, favoarea finală și
defalcarea ei, improvizațiile
tale (doar ale tale), care a fost păstrată, cererea de revanșă.

**Tastatură:** focusul pornește pe titlu; `Tab` trece prin improvizații, apoi prin acțiuni.

**Accesibilitate:** titlul e `h1`, anunțat `assertive` la intrare; fiecare improvizație e un `<article>`.
