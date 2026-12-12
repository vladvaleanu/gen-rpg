# 01 · Intrare

**Canvas:** [01 · Intrare](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Intrare) ·
**PR:** 6.3 Fluxul de ecrane ([#24](https://github.com/vladvaleanu/gen-rpg/issues/24)) ·
**Componente:** `Panel`, `Button`

## Scop

Jucătorul își alege un nume și intră în joc în câteva secunde. Nu există cont și nici parolă: serverul creează
un jucător anonim, iar clientul păstrează un token (`DESIGN.md`, „Flow de ecrane și UX”, pasul 1).

## Intrare și ieșire

- **Intră:** la prima vizită, sau când tokenul din `localStorage` lipsește ori e respins de server.
  Un link de invitație (`/c/<COD>`) deschis fără token ajunge aici întâi; codul se păstrează pentru după.
- **Iese:** spre [02 · Clasă](02-clasa.md), după ce serverul acceptă numele.
- **Jucător care revine** (decizia lui Vlad, 12 dec 2026): cu un token valid, ecranul arată `ro.entry.welcomeBack(name)`, butonul `ro.entry.submit` (spre Lobby, sau spre Clasă dacă nu are clasă salvată), legătura `ro.entry.notYou` și meniul paginii principale. Nu mai sare direct în Lobby, ca meniul să rămână la îndemână.

## Regiuni

Referință 1440×900. Fundalul e scena de noapte a arenei (cer `sky`, luna, siluetele munților), fără
personaje, statică.

| Regiune | Poziție | Conținut |
| --- | --- | --- |
| Titlu | centru, ~200 px de sus | `ro.entry.title` în Cinzel 700, 56–64 px; dedesubt `ro.entry.tagline` în Inter, `text-muted` |
| Formular | `Panel`, centrat, ~440 px lățime | eticheta `ro.entry.nameLabel`, câmpul, regula `ro.entry.nameRule`, eroarea, `Button` principal `ro.entry.submit` |

La 1280 px nimic nu se mută: formularul e centrat și are lățime fixă.

## Componente

- `Panel` pentru formular.
- `TextField` pentru nume: etichetă, câmp de o linie (contur `border-strong`), contorul „4 / 16”, regula sub
  câmp și mesajul de eroare (stările normal, focus, eroare, dezactivat). `IncantationField` rămâne doar pentru
  incantație.
- `Button`, varianta principală (plină, aur), înălțime minimă 44 px.

## Stări

| Stare | Ce se vede |
| --- | --- |
| Gol | câmp gol cu `ro.entry.namePlaceholder`; butonul e activ, validarea rulează la trimitere |
| Scriere | sub câmp rămâne `ro.entry.nameRule` |
| Eroare: prea scurt / prea lung | `ro.entry.errors.tooShort` / `tooLong`, sub câmp, cu iconiță; câmpul primește contur de eroare |
| Eroare: caractere | `ro.entry.errors.characters` |
| Eroare: refuzat | `ro.entry.errors.refused` (numele pică filtrul de cuvinte al moderării) |
| Trimitere | butonul se dezactivează până la răspuns, textul rămâne același; fără spinner |
| Server indisponibil | `ro.common.serverUnreachable` sub formular, butonul revine activ |

## Date

| Valoare | Sursă |
| --- | --- |
| Numele | introdus de jucător; validat în client (lungime, caractere) și din nou pe server (lungime, caractere, filtrul de cuvinte) |
| Tokenul | răspunsul serverului la crearea jucătorului; salvat în `localStorage` |
| Codul din link | URL-ul `/c/<COD>`, păstrat până după alegerea clasei |

Crearea jucătorului nu e un mesaj de cameră din „Multiplayer”; e un apel separat către server (vezi propuneri).

## Interacțiuni și tastatură

- Focusul pornește în câmp.
- Enter în câmp = `ro.entry.submit`.
- Numele se taie de spații la capete înainte de validare; lungimea se măsoară după tăiere.
- Câmpul are `maxlength` 16, deci „prea lung” apare doar la lipire peste limită, dacă browserul o permite.

## Texte

| Cheie | Text |
| --- | --- |
| `ro.entry.title` | Arena de Cenușă |
| `ro.entry.tagline` | Duel unu la unu. Vrăjile le scrii tu. |
| `ro.entry.nameLabel` | Numele tău |
| `ro.entry.namePlaceholder` | Cum te vede adversarul |
| `ro.entry.nameRule` | 3–16 caractere |
| `ro.entry.submit` | Intră în arenă |
| `ro.entry.errors.tooShort` | Numele are cel puțin 3 caractere. |
| `ro.entry.errors.tooLong` | Numele are cel mult 16 caractere. |
| `ro.entry.errors.characters` | Folosește litere, cifre, spațiu, - sau _. |
| `ro.entry.errors.refused` | Alege alt nume. |
| `ro.entry.welcomeBack(name)` | Bine ai revenit, {name}. (pe ecranul de intrare, pentru un jucător care revine) |
| `ro.entry.notYou` | Alt nume (în Lobby) |
| `ro.common.serverUnreachable` | Arena nu răspunde. Încearcă din nou peste câteva clipe. |

## Accesibilitate

- `<label for>` legat de câmp; regula și eroarea legate cu `aria-describedby`.
- Eroarea are `role="alert"` și iconiță, nu doar culoarea `hp`.
- Titlul paginii (`<title>`) și `<h1>`: „Arena de Cenușă”.
- Contrast 4,5:1 pentru placeholder și regulă (`text-muted` pe `panel`).

## Criterii de acceptare

- [ ] Un nume de 3–16 caractere (după tăierea spațiilor) trece; 2 sau 17 caractere arată mesajul potrivit.
- [ ] Un nume refuzat de server arată `ro.entry.errors.refused`, nu textul serverului.
- [ ] După acceptare, tokenul e în `localStorage` și jucătorul ajunge în Clasă.
- [ ] Cu token valid, aplicația sare peste Intrare.
- [ ] Un link de invitație deschis fără token duce Intrare → Clasă → camera din link.
- [ ] Nicio așteptare nu arată spinner sau „Se încarcă”.
- [ ] Toate textele vin din `ro.ts`.

## Propuneri și întrebări deschise

- **Caracterele permise** (propunere): litere, inclusiv ă â î ș ț, cifre, spațiu, `-`, `_`; fără spații
  duble. `DESIGN.md` spune doar 3–16 caractere.
- **Moderarea numelui** (propunere): numele trece prin filtrul de cuvinte al moderării, fiindcă adversarul
  îl vede. `DESIGN.md` nu spune.
- **Crearea jucătorului** nu are un mesaj definit în „Multiplayer”. Propunere: un endpoint HTTP
  (`POST /player` cu numele, răspuns cu tokenul), separat de camerele Colyseus.
- Numele nu e unic; doi jucători pot avea același nume.
