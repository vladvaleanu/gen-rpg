# 06 · Ritualul de incantație

**Canvas:** [06 · Ritualul de incantație](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Ritual) ·
**PR:** 7.4 Ritualul de incantație ([#29](https://github.com/vladvaleanu/gen-rpg/issues/29)); folosit de 8.2
([#31](https://github.com/vladvaleanu/gen-rpg/issues/31)) în luptă și de 6.4
([#25](https://github.com/vladvaleanu/gen-rpg/issues/25)) în Grimoar ·
**Componente:** `IncantationField`, `RuneCircle`, `RuneChip`, `SpellCard`, `TurnTimer`, `AbilitySlot`,
`FailureMessage`

## Scop

Timpul în care serverul descifrează incantația devine un ritual: cuvintele curg spre cercul de rune,
personajul canalizează, runele se așază una câte una cu fragmentele care le-au chemat. Jucătorul nu vede
niciodată o așteptare tehnică (`DESIGN.md`, „Incantația”).

Nu e un ecran separat, ci o secvență care rulează în [05 · Luptă](05-lupta.md) și în
[09 · Grimoar](09-grimoar.md).

## Intrare și ieșire

- **Pornește:** Enter sau `ro.incantation.submit` în `IncantationField`, cu text nevid.
- **Se termină:** cu una dintre ieșirile de mai jos.
  - **Gata:** vraja e în slotul de Improvizație (luptă) sau în coloana „Runele” (Grimoar).
  - **Eșec la timp:** cercul crapă; `ro.failures.dissipated` ([07](07-esecuri.md)).
  - **Respingere:** cerneala se retrage; mesajul categoriei ([07](07-esecuri.md)).

## Regiuni

Ritualul atinge trei locuri deodată:

| Loc | Ce se întâmplă |
| --- | --- |
| Pagina (`IncantationField`) | cuvintele se aprind și curg spre cerc; la respingere se întorc și cuvintele vinovate se subliniază |
| Scena | `RuneCircle` cu 4 locașuri la picioarele personajului tău; cristalul (Mag) sau lama (Cavaler) pulsează |
| HUD | `TurnTimer` devine un `RuneCircle` mic; `SpellCard` se construiește rună cu rună |

Pe canvas, cele șase cadre (4 momente + eșec + respingere) sunt așezate în grilă 3 × 2.

## Componente

- `IncantationField` (stările: normal, cerneală, blocat, respins cu cuvinte subliniate).
- `RuneCircle` (variante: mare, în scenă; mic, în HUD; stări: gol, rotire, locașe pline, crăpat).
- `RuneChip` cu fragment; `SpellCard` în construcție; `AbilitySlot` (slotul 7 la final).
- `FailureMessage` pentru eșec și respingere.

## Stări

Duratele sunt din `DESIGN.md`. Animația urmează timpul real al răspunsului, cu minimum 1,2 s și maximum 10 s.

| # | Moment | Durată | Ce se vede |
| --- | --- | --- | --- |
| 1 | **Cerneala** | 0–0,8 s | cuvintele scrise se aprind de la stânga la dreapta (culoarea `-core` a elementului) și curg ca cerneală luminoasă spre cercul din scenă; câmpul se blochează |
| 2 | **Canalizarea** | buclă, până la răspuns (max 10 s) | `RuneCircle` cu 4 locașuri goale se rotește lent la picioarele tale; arma pulsează; în HUD, `TurnTimer` devine cercul mic, secundele de alegere stau (`ro.battle.timerPaused`); bucla e fără cusătură |
| 3 | **Așezarea runelor** | 150 ms între rune | runele intră în locașuri una câte una, în ordinea catalogului, fiecare cu culoarea și sunetul ei; în `SpellCard` apare `RuneChip`-ul ei și, dedesubt, fragmentul care a chemat-o; bara de echilibru se umple ca un lichid; numele se scrie literă cu literă; o rună tăiată de buget apare ultima, tăiată, cu marcajul „Ajustat” |
| 4 | **Gata** | — | `SpellCard` se fixează; vraja intră în slotul 7 cu costul și butonul `ro.battle.cast(mana)`; slotul e selectat; `ro.incantation.settledLive(name)` pentru cititoarele de ecran |
| E | **Eșec la timp** | ~0,6 s | cercul crapă și se stinge în scântei; `FailureMessage` cu `ro.failures.dissipated` și `ro.failures.dissipatedNote`; câmpul se deblochează cu textul păstrat |
| R | **Respingere** | ~0,8 s | cerneala se retrage din cerc înapoi pe pagină; cuvintele care au provocat refuzul (fragmentul din `incant.result`) se subliniază discret; `FailureMessage` cu mesajul categoriei și `ro.failures.rejectedNote`; câmpul rămâne blocat până la tura următoare (în luptă) |

**Când răspunsul vine instant** (cache, descifrare anticipată): momentele 1 și 3 rulează oricum; totalul nu
scade sub 1,2 s.

**Adversarul** vede doar cercul la picioarele tale și o aură discretă, plus `canalizează` în plăcuța ta. Nu
vede textul și nici runele până la rezolvare.

**Mișcare redusă** (`prefers-reduced-motion`): cerneala apare printr-o estompare, fără curgere; cercul nu se
rotește, doar își schimbă opacitatea lent; runele apar fără zbor, cu aceeași pauză între ele; crăparea devine
o estompare a cercului; durata minimă rămâne 1,2 s.

## Date

| Valoare | Sursă |
| --- | --- |
| Textul | câmpul, trimis cu `incant.commit` (în Grimoar, vezi [09](09-grimoar.md)) |
| Rezultatul | `incant.result`: rune cu fragmentele lor, efecte tăiate, nume, straturi vizuale, cost; sau categoria de respingere cu fragmentul; doar pentru autor |
| Cifrele de pe card | `resolveStats` peste runele primite |
| Culoarea runelor | paleta elementului (tokenuri `fire-*` / `frost-*`) |
| Starea pentru adversar | `opponent.status` = `channeling` |
| Limitele de timp | config de server (10 s); minimul de 1,2 s e al clientului |

## Interacțiuni și tastatură

- În timpul ritualului câmpul și butonul sunt blocate; sloturile 1–6 rămân selectabile, Space confirmă
  normal (alegerea e a ta, ritualul nu o blochează).
- Escape nu oprește ritualul: incantația a plecat deja.
- Dacă tura se rezolvă înainte ca ritualul să se termine (timpul adversarului nu stă), rezultatul rămâne în
  slotul 7 pentru tura următoare (propunere).

## Texte

| Cheie | Text |
| --- | --- |
| `ro.battle.timerPaused` | Timpul stă cât canalizezi. |
| `ro.incantation.channelingLive` | Canalizezi incantația. |
| `ro.incantation.settledLive(name)` | {name} e gata. |
| `ro.incantation.card.adjusted` | Ajustat |
| `ro.incantation.card.implicit` | implicită |
| `ro.failures.dissipated` | Incantația s-a risipit. |
| `ro.failures.dissipatedNote` | Poți încerca din nou tura asta. |
| `ro.failures.rejection[category][classId]` | mesajul categoriei (din `@arena/runes`) |
| `ro.failures.rejectedNote` | Ai folosit incantația turei. |

## Accesibilitate

- La pornire se anunță `ro.incantation.channelingLive`, la final `ro.incantation.settledLive(name)` sau
  mesajul de eșec (`aria-live="polite"`).
- Cuvintele subliniate la respingere sunt marcate și cu `<mark>`, nu doar cu stil.
- Nicio informație nu stă doar în animație: la final, cardul arată tot.

## Criterii de acceptare

- [ ] Ritualul durează cel puțin 1,2 s chiar și cu răspuns din cache.
- [ ] După 10 s fără răspuns, cercul crapă și apare `ro.failures.dissipated`; improvizația turei nu e consumată.
- [ ] Runele se așază la 150 ms una de alta, fiecare cu fragmentul ei.
- [ ] Respingerea retrage cerneala și subliniază fragmentul primit de la server.
- [ ] `TurnTimer` devine `RuneCircle` pe durata canalizării, iar timpul de alegere stă.
- [ ] Varianta cu mișcare redusă păstrează ordinea și duratele, fără rotație și fără zbor.
- [ ] Pe ecran nu apare niciun spinner, procent sau „Se încarcă”.

## Propuneri și întrebări deschise

- **Timpul adversarului** nu stă cât canalizezi tu. Dacă el confirmă și timpul tău e înghețat, tura așteaptă
  după tine cel mult 10 s (propunere; `DESIGN.md` spune doar că timpul tău stă).
- **Ordinea așezării** (propunere): ordinea catalogului (formă, element, efecte), cu runa tăiată la final.
