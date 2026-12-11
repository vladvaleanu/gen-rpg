# 09 · Grimoar

**Canvas:** [09 · Grimoar](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Grimoar) ·
**PR:** 6.4 Grimoarul din lobby ([#25](https://github.com/vladvaleanu/gen-rpg/issues/25)); proba pe manechin
vine cu scena, 7.1 ([#26](https://github.com/vladvaleanu/gen-rpg/issues/26)) și 7.2
([#27](https://github.com/vladvaleanu/gen-rpg/issues/27)); ritualul din 7.4
([#29](https://github.com/vladvaleanu/gen-rpg/issues/29)) ·
**Componente:** `Panel`, `IncantationField`, `RuneCircle`, `RuneChip`, `SpellCard`, `FailureMessage`, `Button`,
`Tooltip`

## Scop

Colecția permanentă de vrăji a jucătorului, în afara meciului: scrii o vrajă, vezi ritualul și runele, o
încerci pe manechin și o păstrezi. Vrăjile păstrate apar la [04 · Pregătire](04-pregatire.md).

## Intrare și ieșire

- **Intră:** din [03 · Lobby](03-lobby.md), prin `ro.lobby.grimoire`. Nu are nevoie de cameră.
- **Iese:** `ro.grimoire.backToLobby` → [03 · Lobby](03-lobby.md).

## Regiuni

| Regiune | Poziție (1440×900) | Conținut |
| --- | --- | --- |
| Antet | sus, bandă de ~64 px | `ro.grimoire.title`, `ro.grimoire.subtitle`; dreapta `ro.grimoire.backToLobby` |
| Vrăjile tale | stânga, `Panel` ~360 px | `ro.grimoire.yourSpells` + `ro.grimoire.spellCount(n)`; listă de `SpellCard` compacte (nume, rune, cost), cele de start marcate `ro.grimoire.starterBadge`; sus, `Button` `ro.grimoire.newSpell` |
| Incantația | mijloc, `Panel` | pasul `ro.grimoire.steps.write`: `IncantationField` (max 200 de caractere), exemplele clasei, `ro.incantation.submit` |
| Runele | mijloc, sub incantație | pasul `ro.grimoire.steps.runes`: `SpellCard` complet (rune cu fragmente, „Ajustat”, echilibru, cifre, cost, reîncărcare); gol: `ro.grimoire.runesEmpty` |
| Proba | dreapta, `Panel` ~420 px | pasul `ro.grimoire.steps.test`: scena mică cu personajul tău (stânga) și `ro.grimoire.dummy` (dreapta), `ro.grimoire.testCast`, cifrele loviturii; jos, `Button` principal `ro.grimoire.save` |

Un singur accent: `ro.grimoire.save` când vraja e gata de păstrat; altfel `ro.incantation.submit`.

La 1280 px lista din stânga scade la 300 px; scena probei își păstrează proporția.

## Componente

- `IncantationField`, `RuneCircle` (în scena probei, la picioarele personajului), `RuneChip`, `SpellCard`
  (complet și compact), `FailureMessage`, `Button`, `Tooltip`, `Panel`.

### Componente noi propuse pentru design system

- **`DummyTarget`** (sau o variantă a scenei): manechinul din probă, cu reacția la lovitură. Ține de scena
  PixiJS (etapa 7), nu de HUD.

## Stări

| Stare | Ce se vede |
| --- | --- |
| Prima vizită | lista are cele 3 vrăji de start; câmpul gol cu exemplele clasei; coloana Runele cu `ro.grimoire.runesEmpty`; proba cu `ro.grimoire.testEmpty` |
| Vrajă selectată din listă | coloana Runele arată cardul ei (fără fragmente, dacă nu e scrisă acum); proba e disponibilă; `ro.grimoire.save` înlocuit de `ro.grimoire.remove` |
| Scriere | contorul de caractere |
| Ritual | ca în [06](06-ritual.md), fără `TurnTimer`: cerneala curge spre cercul din scena probei, runele se așază în coloana Runele |
| Vrajă nouă gata | cardul complet cu fragmente; `ro.grimoire.testCast` și `ro.grimoire.save` active |
| Probă | personajul aruncă vraja pe manechin cu straturile ei vizuale; cifrele de damage apar deasupra manechinului; `ro.grimoire.testAgain` |
| Probă înainte de etapa 7 | scena lipsește; coloana arată doar cardul și `ro.grimoire.testEmpty` (vezi propuneri) |
| Păstrată | `ro.grimoire.saved`; vraja apare în listă, selectată |
| Deja în Grimoar | aceeași mecanică și același nume: `ro.grimoire.alreadySaved` în locul butonului |
| Scoatere | confirmare scurtă `ro.grimoire.removeConfirm(name)` cu `ro.common.confirm` / `ro.common.cancel` |
| Respingere, risipire, limită | `FailureMessage` în coloana Runele ([07](07-esecuri.md)); respingerea nu blochează câmpul aici |
| Server indisponibil | `ro.common.serverUnreachable` |

## Date

| Valoare | Sursă |
| --- | --- |
| Vrăjile tale | profilul jucătorului din SQLite: rune, priorități, fragmente, nume, seed (fără cifre) |
| Cifrele | `resolveStats` la afișare; o reechilibrare a catalogului se vede automat |
| Descrierea | `describeSpell` |
| Rezultatul incantației | aceeași formă ca `incant.result`, pe un canal fără cameră (vezi propuneri) |
| Straturile vizuale ale probei | `incant.result` → straturi; paleta din element; seed-ul vrăjii |
| Exemplele | `ro.incantation.examples[classId]` |
| Clasa | profilul jucătorului; lista arată doar vrăjile clasei curente |

## Interacțiuni și tastatură

- Enter în câmp incantează; Escape iese din câmp.
- Săgețile sus/jos mută selecția în listă; Delete pe o vrajă selectată deschide confirmarea de scoatere.
- `ro.grimoire.testCast` se poate repeta oricât; nu consumă interpretări.
- Fără descifrare anticipată în Grimoar (propunere), ca să nu consume din limita de 30 pe oră.

## Texte

| Cheie | Text |
| --- | --- |
| `ro.grimoire.title` | Grimoar |
| `ro.grimoire.subtitle` | Scrie vrăji, încearcă-le pe manechin, păstrează-le. |
| `ro.grimoire.yourSpells` | Vrăjile tale |
| `ro.grimoire.spellCount(n)` | {n vrajă / vrăji} |
| `ro.grimoire.newSpell` | Vrajă nouă |
| `ro.grimoire.steps.write` / `.runes` / `.test` | Incantația / Runele / Proba pe manechin |
| `ro.grimoire.runesEmpty` | Runele apar aici după ce incantezi. |
| `ro.grimoire.dummy` | Manechin |
| `ro.grimoire.testCast` | Aruncă pe manechin |
| `ro.grimoire.testAgain` | Încă o dată |
| `ro.grimoire.testEmpty` | Incantează o vrajă ca s-o încerci. |
| `ro.grimoire.save` | Păstrează în Grimoar |
| `ro.grimoire.saved` | Păstrată în Grimoar. |
| `ro.grimoire.alreadySaved` | E deja în Grimoar. |
| `ro.grimoire.remove` | Scoate din Grimoar |
| `ro.grimoire.removeConfirm(name)` | Scoți {name} din Grimoar? |
| `ro.grimoire.backToLobby` | Înapoi în lobby |
| `ro.grimoire.starterBadge` | de start |
| `ro.incantation.*` | câmpul, exemplele și cardul, ca în [05](05-lupta.md) |

## Accesibilitate

- Lista e `role="listbox"`; vraja selectată are `aria-selected`.
- Rezultatul ritualului și „Păstrată în Grimoar” se anunță cu `aria-live="polite"`.
- Confirmarea de scoatere e un dialog cu focus prins în el și Escape = `ro.common.cancel`.

## Criterii de acceptare

- [ ] O vrajă scrisă trece prin ritual, arată runele cu fragmentele lor și se poate păstra.
- [ ] O vrajă păstrată apare la Pregătirea următorului meci (criteriul PR-ului 6.4).
- [ ] Prima dată, lista are exact cele 3 vrăji de start ale clasei.
- [ ] Cifrele vin din catalog; Grimoarul salvează doar alegeri (rune, nume, seed, fragmente).
- [ ] Eșecurile apar cu tiparul din [07](07-esecuri.md).
- [ ] Proba pe manechin folosește straturile vizuale ale vrăjii (de la etapa 7).

## Propuneri și întrebări deschise

- **Canalul pentru incantație în afara meciului** nu e definit în „Multiplayer”. Propunere: un endpoint HTTP
  (`POST /grimoire/incant` cu textul, răspuns în forma `incant.result`) sau o cameră Colyseus de lobby.
  Aceeași limită de 30 de interpretări pe oră.
- **Salvarea și scoaterea** nu au mesaje. Propunere: `POST /grimoire` și `DELETE /grimoire/:id`.
- **Vrăjile de start** nu sunt definite în `DESIGN.md`; propunerea e în [04](04-pregatire.md).
- **Numărul minim de vrăji**: Pregătirea cere 3. Propunere: „Scoate din Grimoar” se dezactivează când au rămas
  3 vrăji ale clasei (text nou, vezi `grimoire.minimumSpells` mai jos).
- **Mărimea Grimoarului** (propunere): maximum 30 de vrăji pe clasă.
- **Proba înainte de etapa 7**: 6.4 livrează fără manechin; coloana arată doar cardul.
- `ro.grimoire.minimumSpells` („Păstrează cel puțin 3 vrăji pentru meci.”) însoțește butonul dezactivat.
