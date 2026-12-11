# SpellCard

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
