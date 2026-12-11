# 07 · Eșecuri

**Canvas:** [07 · Eșecuri](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Esecuri) ·
**PR:** 8.2 Improvizația ([#31](https://github.com/vladvaleanu/gen-rpg/issues/31)) în luptă; 6.4 Grimoarul
([#25](https://github.com/vladvaleanu/gen-rpg/issues/25)) în Grimoar; crăparea cercului și retragerea cernelii în
7.4 ([#29](https://github.com/vladvaleanu/gen-rpg/issues/29)) ·
**Componente:** `FailureMessage`, `IncantationField`, `RuneCircle`, `AbilitySlot`

## Scop

Orice eșec se afișează în același loc, cu același tipar, în limbaj de joc (`DESIGN.md`, „Eșecuri”). Mesajele
sunt scrise de mână; serverul alege doar categoria.

## Intrare și ieșire

- **Apare:** după `incant.result` cu o respingere, după 10 s fără răspuns, la încercarea de a arunca o vrajă
  fără mană destulă, la depășirea limitei de interpretări.
- **Dispare:** la o incantație nouă, la selectarea altui slot (doar mana insuficientă), la tura următoare sau
  după ce jucătorul începe să scrie din nou.

## Regiuni

Un singur loc pentru toate eșecurile:

| Ecran | Loc |
| --- | --- |
| Luptă | deasupra câmpului de incantație, în dock, pentru toate eșecurile (respingere, risipire, mană insuficientă) |
| Grimoar | sub câmpul de incantație |

`FailureMessage`, de sus în jos: iconița de 24 px în `text-muted` (cerc de rune crăpat pentru respingere și
risipire, piatră de mană goală pentru mană), mesajul principal (Inter 14, 500, `text`; cifrele de mană în
`mana`), nota (Inter 12, `text-muted`). Fond `panel-raised`, contur `border-strong`, rază 10 px. Fără roșu,
fără „Eroare”.

## Componente

- `FailureMessage` (variante: respingere, risipire, mană, limită; fiecare cu iconiță proprie).
- `IncantationField` în starea „respins”: cuvintele vinovate subliniate.
- `RuneCircle` în starea „crăpat” (doar la risipire).
- `AbilitySlot` cu costul marcat (mana insuficientă).

## Stări

### Categoriile de respingere

Consumă incantația turei. Câmpul rămâne blocat până la tura următoare (în luptă); în Grimoar se poate scrie
din nou imediat. Fragmentul din `incant.result` se subliniază în câmp.

| Categorie | Mesaj pentru Mag | Mesaj pentru Cavaler |
| --- | --- | --- |
| `healing` | Focul nu știe să vindece. Încearcă un scut de cenușă. | Gerul nu vindecă. Încearcă un zid de brumă. |
| `foreign_element` | Grimoarul tău vorbește doar limba focului. | Grimoarul tău vorbește doar limba gerului. |
| `control` | Focul nu poate ține pe nimeni pe loc. | Gerul nu oprește pe nimeni de tot. Încearcă să-l încetinești. |
| `summon` | În arenă nu intră alți luptători. | În arenă nu intră alți luptători. |
| `no_spell` | Grimoarul nu vede o vrajă aici. Spune ce arunci și cum lovește. | la fel |
| `moderation` | Grimoarul refuză aceste cuvinte. | la fel |

Textele sunt cele din `packages/runes/src/messages.ts`, citite prin `ro.failures.rejection`; nota e
`ro.failures.rejectedNote`. La `moderation` nu se subliniază nimic (nu se repetă cuvintele refuzate).

### Celelalte eșecuri

| Situație | Mesaj | Notă | Consumă incantația? |
| --- | --- | --- | --- |
| Răspuns peste 10 s sau invalid | `ro.failures.dissipated` | `ro.failures.dissipatedNote` | Nu |
| Mană insuficientă | `ro.failures.needMana(need, have)` | `ro.failures.needManaNote` | Nu; vraja rămâne în slot |
| Limita de interpretări (30 pe oră) | `ro.failures.rateLimited` | — | Nu |
| Peste buget | nu e eșec: vraja apare cu `ro.incantation.card.adjusted` și runa tăiată ([05](05-lupta.md)) | — | — |

## Date

| Valoare | Sursă |
| --- | --- |
| Categoria și fragmentul | `incant.result` (eșecul cu categoria lui, doar pentru autor) |
| Clasa | profilul jucătorului; alege varianta mesajului |
| Risipirea | lipsa răspunsului în 10 s (config de server) sau un răspuns invalid marcat de server |
| Mana | schema publică (mana ta); costul din `resolveStats` |
| Limita de interpretări | răspunsul serverului (cod de eroare dedicat, vezi propuneri) |

## Interacțiuni și tastatură

- Începutul scrierii în câmp ascunde mesajul de risipire.
- Mesajul de mană dispare când selectezi alt slot sau când mana ajunge.
- `FailureMessage` nu are buton de închidere; nu cere nicio acțiune.

## Texte

| Cheie | Text |
| --- | --- |
| `ro.failures.rejection[category][classId]` | tabelul de mai sus |
| `ro.failures.rejectionCategories.*` | Vindecare, Element străin, Control, Invocare, Fără vrajă, Cuvinte refuzate (doar pentru `/ui-lab` și jurnal de test, nu pe ecranul jucătorului) |
| `ro.failures.rejectedNote` | Ai folosit incantația turei. |
| `ro.failures.dissipated` | Incantația s-a risipit. |
| `ro.failures.dissipatedNote` | Poți încerca din nou tura asta. |
| `ro.failures.needMana(need, have)` | Ai nevoie de {need} mană, ai {have}. |
| `ro.failures.needManaNote` | Vraja rămâne în slot. |
| `ro.failures.rateLimited` | Grimoarul are nevoie de odihnă. Revino peste câteva minute. |

## Accesibilitate

- `FailureMessage` are `role="status"` (`aria-live="polite"`), nu `alert`: un eșec de incantație nu e o eroare
  a aplicației.
- Iconița diferă pe fiecare variantă; mesajul nu depinde de culoare.
- Cuvintele subliniate folosesc `<mark>` cu stil discret.

## Criterii de acceptare

- [ ] Toate eșecurile apar în același loc, cu același tipar.
- [ ] Fiecare categorie arată mesajul clasei corecte, din `@arena/runes`, fără text de la model.
- [ ] Respingerea consumă incantația turei; risipirea și mana insuficientă nu.
- [ ] La mană insuficientă, vraja rămâne în slot și mesajul are cifrele corecte.
- [ ] Respingerea subliniază fragmentul primit; `moderation` nu subliniază nimic.
- [ ] Nicio variantă nu folosește exclamații sau roșu pe tot panoul.

## Propuneri și întrebări deschise

- **Limita de 30 de interpretări pe oră** nu are mesaj în `DESIGN.md`. Propunere: `ro.failures.rateLimited`;
  serverul răspunde cu o categorie separată (`rate_limited`), care nu e o categorie de respingere a modelului
  și nu consumă incantația.
- **Răspuns invalid de la model** e tratat ca risipire (`DESIGN.md`, „Validare”); `incant.result` are nevoie de
  o formă pentru asta (propunere: `{ status: "dissipated" }`, ca `BuildResult` din `@arena/runes`).
