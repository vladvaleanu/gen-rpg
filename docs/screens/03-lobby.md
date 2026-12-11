# 03 · Lobby

**Canvas:** [03 · Lobby](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Lobby),
[03 · Lobby — aștepți adversarul](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Lobby-asteptare) ·
**PR:** 6.3 Fluxul de ecrane ([#24](https://github.com/vladvaleanu/gen-rpg/issues/24)) ·
**Componente:** `Panel`, `Button`, `TextField`, `RoomCode`, `NamePlate`, `FailureMessage`

## Scop

Locul din care pornește un meci: creezi o cameră și trimiți linkul sau codul, ori intri în camera altcuiva cu
codul primit. De aici se ajunge și în Grimoar.

## Intrare și ieșire

- **Intră:** după [02 · Clasă](02-clasa.md); din [09 · Grimoar](09-grimoar.md); din
  [08 · Rezultat](08-rezultat.md) prin `ro.result.backToLobby`; direct, cu token valid.
- **Iese:**
  - `ro.lobby.createRoom` → starea de așteptare (camera e în `waiting`).
  - `ro.lobby.join` cu un cod valid → [04 · Pregătire](04-pregatire.md) (camera trece în `preparing`).
  - Adversarul intră în camera ta → [04 · Pregătire](04-pregatire.md).
  - `ro.lobby.grimoire` → [09 · Grimoar](09-grimoar.md); `ro.lobby.changeClass` → [02 · Clasă](02-clasa.md).
  - `ro.lobby.closeRoom` → înapoi în Lobby, camera se închide.
- **Link de invitație** `/c/<COD>`: cu token și clasă, clientul intră direct în cameră; fără, trece prin
  Intrare și Clasă, apoi intră.

## Regiuni

### Lobby

| Regiune | Poziție | Conținut |
| --- | --- | --- |
| Antet | sus, bandă de ~64 px | `ro.lobby.title`; la dreapta `NamePlate` compact cu portretul, numele și clasa ta, legătura `ro.lobby.changeClass` |
| Creează | `Panel` stânga, ~560 px | titlul `ro.lobby.createRoom`, `ro.lobby.createHint`, `Button` principal |
| Intră | `Panel` dreapta, ~560 px | titlul `ro.lobby.joinRoom`, `TextField` pentru cod (`ro.lobby.codeLabel`, `ro.lobby.codeHint`; JetBrains Mono, majuscule, 5 litere), eroarea, `Button` secundar `ro.lobby.join` |
| Grimoar | bandă jos, stânga | `ro.lobby.grimoire`, `ro.lobby.grimoireHint`, `Button` secundar `ro.lobby.openGrimoire` |
| Mod local | bandă jos, dreapta | `ro.local.entry`, `ro.local.entryHint`, `Button` secundar `ro.local.start`; duce la [11 · Mod local](11-mod-local.md) |

Un singur accent pe ecran: butonul „Creează cameră”.

### Aștepți adversarul

| Regiune | Poziție | Conținut |
| --- | --- | --- |
| Titlu | sus, centrat | `ro.lobby.waitingTitle`, `ro.lobby.waitingHint` |
| Față în față | centru | portretul tău (cu nume și clasă) la stânga; la dreapta un loc gol, contur punctat, `ro.lobby.emptySlot` |
| Cod | sub ele, `Panel` | `RoomCode`: codul în Cinzel mare, linkul în JetBrains Mono, `ro.lobby.copyCode`, `ro.lobby.copyLink` |
| Acțiune | jos | `Button` secundar `ro.lobby.closeRoom` |

La 1280 px panourile Creează / Intră se îngustează la ~520 px; nimic nu trece pe rând nou.

## Componente

- `Panel`, `Button` (principal, secundar), `NamePlate` (varianta compactă, fără HP și mană), `RoomCode`
  (afișare cod + link, cu butoane de copiere), `FailureMessage` pentru erorile de cod.

### Componente noi propuse pentru design system

- Codul se scrie într-un `TextField` (majuscule automate, doar alfabetul codurilor, lipirea unui link extrage
  codul); `RoomCode` rămâne pentru afișarea codului în așteptare.
- **`Portrait`**: portretul clasei în cerc, folosit în `NamePlate`, `ClassCard`, aici și în Pregătire; plus
  varianta „loc gol”.

## Stări

| Stare | Ce se vede |
| --- | --- |
| Lobby, implicit | cele două panouri; câmpul de cod gol |
| Revenire cu token | sub antet, `ro.entry.welcomeBack(name)` și `ro.entry.notYou`, o singură dată pe sesiune |
| Creare | butonul se dezactivează până la răspuns; fără spinner |
| Cod incomplet | `ro.lobby.join` dezactivat până are 5 litere |
| Cod greșit ca format | `ro.lobby.errors.codeFormat` (de exemplu, după lipirea unui text) |
| Camera nu există | `ro.lobby.errors.notFound` |
| Camera e plină | `ro.lobby.errors.full` |
| Camera s-a închis | `ro.lobby.errors.closed` (și când creatorul închide camera în timp ce intri) |
| Server indisponibil | `ro.common.serverUnreachable` |
| Așteptare | portretul tău și locul gol; locul gol respiră lent (opacitate), fără spinner |
| Copiat | butonul apăsat arată `ro.lobby.linkCopied` (sau `ro.lobby.codeCopied`) cu bifă, 2 s, apoi revine |
| Adversar intrat | portretul lui ocupă locul gol, `ro.lobby.opponentJoined(name)`, apoi trecerea în Pregătire |
| Reconectare | doar în cameră; vezi [10](10-reconectare.md) |

## Date

| Valoare | Sursă |
| --- | --- |
| Numele, clasa, portretul tău | profilul jucătorului (`localStorage` + server), `CLASSES` |
| Codul camerei | serverul, la crearea camerei: 5 litere, fără O și I (`DESIGN.md`, „Multiplayer” → „Reguli”) |
| Linkul | `<origin>/c/<COD>`, compus în client din adresa curentă |
| Starea camerei | schema publică Colyseus (`waiting` → `preparing`) |
| Numele și clasa adversarului | schema publică a camerei, la intrarea lui |

Crearea camerei și intrarea cu cod folosesc matchmaking-ul Colyseus (`create` / `joinById` sau un filtru pe
cod), nu mesajele din tabelul „Multiplayer” → „Mesaje”.

## Interacțiuni și tastatură

- Câmpul de cod: litere transformate automat în majuscule; caracterele care nu sunt litere se ignoră; lipirea
  unui link întreg extrage codul din el.
- Enter în câmpul de cod = `ro.lobby.join`.
- „Copiază” folosește Clipboard API; dacă nu e permis, textul se selectează ca să-l copiezi tu.
- Ieșirea din pagină în timpul așteptării închide camera după grația de reconectare.

## Texte

| Cheie | Text |
| --- | --- |
| `ro.lobby.title` | Lobby |
| `ro.lobby.createRoom` | Creează cameră |
| `ro.lobby.createHint` | Primești un link și un cod de trimis adversarului. |
| `ro.lobby.joinRoom` | Intră în cameră |
| `ro.lobby.codeLabel` | Codul camerei |
| `ro.lobby.codeRule` | 5 litere |
| `ro.lobby.join` | Intră |
| `ro.lobby.grimoire` | Grimoar |
| `ro.lobby.grimoireHint` | Scrie vrăji și încearcă-le pe manechin. |
| `ro.lobby.changeClass` | Schimbă clasa |
| `ro.lobby.waitingTitle` | Aștepți un adversar |
| `ro.lobby.waitingHint` | Trimite linkul sau codul. Meciul începe când intră. |
| `ro.lobby.linkLabel` | Link |
| `ro.lobby.copyLink` | Copiază linkul |
| `ro.lobby.copyCode` | Copiază codul |
| `ro.lobby.linkCopied` / `ro.lobby.codeCopied` | Link copiat / Cod copiat |
| `ro.lobby.emptySlot` | Locul adversarului |
| `ro.lobby.closeRoom` | Închide camera |
| `ro.lobby.opponentJoined(name)` | {name} a intrat în cameră. |
| `ro.lobby.errors.codeFormat` | Codul are 5 litere. |
| `ro.lobby.errors.notFound` | Nu există o cameră cu acest cod. |
| `ro.lobby.errors.full` | Camera e plină. |
| `ro.lobby.errors.closed` | Camera s-a închis. |
| `ro.entry.welcomeBack(name)`, `ro.entry.notYou` | Bine ai revenit, {name}. · Alt nume |

## Accesibilitate

- Codul are `aria-label` care îl citește literă cu literă („M V R A K”).
- Confirmarea copierii și sosirea adversarului se anunță cu `aria-live="polite"`.
- Locul gol nu e focusabil; are text, nu doar contur punctat.
- Erorile de cod au `role="alert"` și iconiță.

## Criterii de acceptare

- [ ] „Creează cameră” arată un cod de 5 litere fără O și I și linkul `/c/<COD>`.
- [ ] Ambele butoane de copiere pun în clipboard exact codul, respectiv linkul.
- [ ] Un cod scris cu litere mici sau lipit într-un link e acceptat.
- [ ] Fiecare eroare de intrare arată textul ei din `ro.lobby.errors`.
- [ ] Al doilea browser care intră cu codul duce ambele browsere în Pregătire (testul Playwright din 6.3).
- [ ] Linkul de invitație deschis într-un browser nou trece prin Intrare și Clasă și ajunge în aceeași cameră.
- [ ] Nicio așteptare nu folosește spinner.

## Propuneri și întrebări deschise

- **Durata camerei goale** (propunere): o cameră în `waiting` se închide după 10 minute fără adversar.
  `DESIGN.md` nu spune.
- **Revenirea în camera proprie** după reîncărcarea paginii, în `waiting`: propunere, se aplică aceeași grație
  de 60 s ca în meci.
