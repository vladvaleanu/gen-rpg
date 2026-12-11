# 02 · Alegerea clasei

**Canvas:** [02 · Alegerea clasei](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Clasa) ·
**PR:** 6.3 Fluxul de ecrane ([#24](https://github.com/vladvaleanu/gen-rpg/issues/24)) ·
**Componente:** `ClassCard`, `RuneChip`, `Button`

## Scop

Jucătorul alege între Magul de Cenușă și Cavalerul de Ger, înțelegând dintr-o privire diferența: viață,
element, felul de a lupta.

## Intrare și ieșire

- **Intră:** după [01 · Intrare](01-intrare.md); din [03 · Lobby](03-lobby.md) prin `ro.lobby.changeClass`.
- **Iese:** `ro.classSelect.confirm` → [03 · Lobby](03-lobby.md); dacă jucătorul a venit dintr-un link de
  invitație, intră direct în camera din link ([04 · Pregătire](04-pregatire.md)).
- Alegerea se poate schimba înainte de fiecare meci, nu în timpul lui.

## Regiuni

| Regiune | Poziție | Conținut |
| --- | --- | --- |
| Antet | sus, centrat | `ro.classSelect.title` (Cinzel), `ro.classSelect.subtitle` |
| Cărți | centru, două `ClassCard` alăturate, ~380 × 470 px fiecare, 32 px între ele, într-un grup radio | portret, nume, element, HP, frază |
| Acțiune | jos, centrat | `Button` principal `ro.classSelect.confirm` |

Fiecare `ClassCard`, după anatomia din design system: portretul vectorial (~190 px înălțime, lumină doar în
punctele magice), numele clasei (Cinzel 26), rândul cu elementul (chip cu iconița și culoarea elementului) și
`ro.classSelect.hp(n)` (JetBrains Mono 15), apoi fraza clasei. Abilitățile de bază nu apar pe card: le vezi
în Pregătire, ca primele trei sloturi (`ro.classSelect.abilitiesLabel` rămâne pentru tooltip-ul portretului).

La 1280 px dimensiunile rămân: cele două cărți încap cu margini largi.

## Componente

- `ClassCard` (stările: normal, hover, aleasă, focus).
- `RuneChip` pentru element.
- `Button` principal.

## Stări

| Stare | Ce se vede |
| --- | --- |
| Prima vizită | nicio carte aleasă; butonul e dezactivat până la alegere |
| Revenire | cartea clasei salvate e aleasă din start |
| Aleasă | contur `gold`, marcaj `ro.classSelect.selected` cu iconiță de bifă; cealaltă carte rămâne normală |
| Salvare | butonul se dezactivează până răspunde serverul; fără spinner |
| Eroare | `ro.common.serverUnreachable` sub buton |

## Date

| Valoare | Sursă |
| --- | --- |
| Numele clasei, fraza | `CLASSES[id].label`, `CLASSES[id].tagline` (`@arena/runes`) |
| HP | `classHp(id)` |
| Element | `runeLabel(CLASSES[id].element)`; paleta din tokenurile elementului |
| Abilitățile din tooltip-ul portretului | `CLASSES[id].baseAbilities`; costul din `resolveStats(abilityRunes(id, ability)).mana` |
| Portretul | ilustrație vectorială din client (`DESIGN.md`, „Clase”, rândul „Portret”) |
| Clasa aleasă | `localStorage` și profilul jucătorului de pe server |

## Interacțiuni și tastatură

- Clic pe o carte o alege. Cărțile sunt un grup de opțiuni (`radiogroup`): săgețile stânga/dreapta mută
  alegerea, Tab duce la buton.
- Enter sau `ro.classSelect.confirm` salvează și merge mai departe.
- Hover sau focus pe portret arată `Tooltip` cu cele 3 abilități de bază (`ro.classSelect.abilitiesLabel`), fiecare cu costul în mană.

## Texte

| Cheie | Text |
| --- | --- |
| `ro.classSelect.title` | Alege-ți clasa |
| `ro.classSelect.subtitle` | O poți schimba înainte de fiecare meci. |
| `ro.classSelect.hp(n)` | {n} HP |
| `ro.classSelect.elementLabel` | Element |
| `ro.classSelect.abilitiesLabel` | Abilități de bază |
| `ro.classSelect.selected` | Aleasă |
| `ro.classSelect.confirm` | Continuă |
| `ro.common.manaAmount(n)` | {n} mană |
| `CLASSES[id].label`, `CLASSES[id].tagline` | Mag de Cenușă · Lovește tare și arde în timp. / Cavaler de Ger · Îndură, încetinește și trece prin scuturi. |

## Accesibilitate

- Cărțile sunt `role="radio"` într-un `role="radiogroup"` cu eticheta `ro.classSelect.title`.
- Portretul are `alt` / `aria-label` cu numele clasei; decorul e `aria-hidden`.
- Starea „aleasă” se vede prin contur și bifă, nu doar prin culoare.

## Criterii de acceptare

- [ ] Ambele cărți arată HP-ul, elementul și fraza, toate din `@arena/runes`; abilitățile apar în tooltip-ul portretului.
- [ ] Nicio cifră nu e scrisă în client.
- [ ] Clasa aleasă se păstrează la reîncărcarea paginii și pe server.
- [ ] Tastatura alege o clasă și confirmă fără mouse.
- [ ] Din Lobby, „Schimbă clasa” deschide ecranul cu clasa curentă aleasă.

## Propuneri și întrebări deschise

- Salvarea clasei pe server nu are mesaj definit în „Multiplayer”. Propunere: același endpoint ca pentru
  jucător (`PATCH /player` cu `classId`); clasa se trimite și la intrarea în cameră.
