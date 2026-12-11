# 08 · Rezultat

**Canvas:** [08 · Rezultat — victorie](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Rezultat-victorie),
[08 · Rezultat — înfrângere](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Rezultat-infrangere),
[08 · Rezultat — egal](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Rezultat-egal) ·
**PR:** 8.4 Rezultatul ([#33](https://github.com/vladvaleanu/gen-rpg/issues/33)); o variantă minimă (titlu,
motiv, statistici, butoane, fără „Păstrează în Grimoar”) poate intra în 6.3
([#24](https://github.com/vladvaleanu/gen-rpg/issues/24)), ca fluxul să fie complet ·
**Componente:** `ResultSummary`, `FavorMeter`, `SpellCard`, `RuneChip`, `Button`, `Panel`, `Tooltip`

## Scop

Închide meciul clar: cine a câștigat și de ce, câteva cifre, improvizațiile tale cu posibilitatea de a păstra
una în Grimoar, apoi revanșa sau întoarcerea în lobby.

## Intrare și ieșire

- **Intră:** `match.finished` (camera în `finished`), după ce s-a terminat animația ultimei ture.
- **Iese:**
  - `ro.result.rematch` acceptată de amândoi → [04 · Pregătire](04-pregatire.md) (propunere: camera trece din
    `finished` în `preparing`).
  - `ro.result.backToLobby` → [03 · Lobby](03-lobby.md); camera se închide pentru tine.

## Regiuni

| Regiune | Poziție | Conținut |
| --- | --- | --- |
| Antet | sus, centrat | titlul (`ro.result.victory` / `defeat` / `draw`) în Cinzel 700, ~64 px; dedesubt motivul (`ro.result.reasons.*`) |
| Față în față | sub antet | portretele celor doi cu nume, clasă și viața finală; câștigătorul cu contur `gold`, la egal ambele neutre |
| Statistici | `ResultSummary`, ~560 px, stânga | `ro.result.stats.turns`, `ro.result.stats.totalDamage` (tu și adversarul), `ro.result.stats.strongestSpell` (nume + cifră), `ro.result.stats.improvisations` (număr) |
| Favoarea publicului | sub titlu, `Panel` `raised` | `ro.result.favorTitle`, `FavorMeter` mare cu `ro.favor.value(n, 5)`; defalcarea pe surse (`ro.favor.sources.*` cu `ro.favor.sourceCount(număr, schimbare)`); la 5 / 5, chip-ul `ro.result.crowdFavorite` lângă titlu; favoarea adversarului pe un rând, `ro.result.opponentFavor` |
| Improvizații | `Panel`, ~700 px, dreapta | `ro.result.improvisationsTitle`, `ro.result.keepRule`; câte un `SpellCard` compact pe improvizație (nume, rune, cost, fragmentele tale), fiecare cu `Button` secundar `ro.result.keep` |
| Acțiuni | jos, centrat | `Button` principal `ro.result.rematch`, `Button` secundar `ro.result.backToLobby` |

Un singur accent: titlul la victorie (aur); la înfrângere titlul e `text`, iar accentul trece pe
`ro.result.rematch`; la egal, la fel ca la înfrângere.

La 1280 px coloanele se îngustează; lista de improvizații derulează dacă are mai mult de 4.

## Componente

- `ResultSummary` (titlu, motiv, statistici; variante: victorie, înfrângere, egal).
- `SpellCard` compact, `RuneChip` cu fragment, `Button`, `Panel`, `Tooltip` pe rune.

## Stări

| Stare | Ce se vede |
| --- | --- |
| Victorie | `ro.result.victory`; motiv `opponentFell(name, turn)`, `turnLimit(12, a, b)` sau `opponentForfeit(name)` |
| Înfrângere | `ro.result.defeat`; motiv `youFell(turn)`, `turnLimit(12, a, b)` sau `youForfeit` |
| Egal | `ro.result.draw`; motiv `bothFell(turn)` sau `turnLimitEven(12)` |
| Fără improvizații | `ro.result.noImprovisations` în locul listei |
| Păstrată | improvizația aleasă arată `ro.result.kept` cu bifă; celelalte butoane se dezactivează |
| Revanșă cerută de tine | butonul devine inactiv, `ro.result.rematchWaiting(name)` |
| Revanșă cerută de adversar | `ro.result.rematchOffered(name)`; butonul tău devine `ro.result.acceptRematch` |
| Adversarul a plecat | `ro.result.opponentLeft(name)`; revanșa se dezactivează; păstrarea rămâne posibilă |
| Eroare la păstrare | `ro.common.serverUnreachable`, butonul revine activ |

## Date

| Valoare | Sursă |
| --- | --- |
| Rezultatul, motivul, tura | `match.finished` |
| Statistici (ture, damage total, vraja cea mai puternică) | `match.finished` → statistici |
| Favoarea finală și defalcarea ei | `match.finished` → favoarea fiecăruia, cu numărul de improvizații, vrăji noi, interacțiuni și repetări (propunere: motorul le numără; clientul nu le calculează) |
| Viața finală | ultima stare publică |
| Improvizațiile tale | `match.finished` → improvizațiile fiecăruia (doar ale lui): rune, fragmente, nume, seed |
| Cifrele de pe carduri | `resolveStats` |
| Procentele de viață la limita de ture | `match.finished` (propunere: serverul le trimite rotunjite, ca motivul să nu calculeze în client) |
| Păstrarea | mesaj nedefinit încă (vezi propuneri) |
| Revanșa | mesaj nedefinit încă (vezi propuneri) |

## Interacțiuni și tastatură

- Tab parcurge: cardurile cu butoanele lor, apoi `ro.result.rematch`, `ro.result.backToLobby`.
- Enter pe `ro.result.keep` păstrează improvizația; o singură dată pe meci.
- Escape nu face nimic (nu există dialog).

## Texte

| Cheie | Text |
| --- | --- |
| `ro.result.victory` / `defeat` / `draw` | Victorie / Înfrângere / Egal |
| `ro.result.reasons.opponentFell(name, turn)` | {name} a căzut în tura {turn}. |
| `ro.result.reasons.youFell(turn)` | Ai căzut în tura {turn}. |
| `ro.result.reasons.bothFell(turn)` | Ați căzut amândoi în tura {turn}. |
| `ro.result.reasons.turnLimit(limit, yours, theirs)` | După tura {limit}: {yours}% din viață față de {theirs}%. |
| `ro.result.reasons.turnLimitEven(limit)` | După tura {limit}, aveți același procent de viață. |
| `ro.result.reasons.opponentForfeit(name)` | {name} a pierdut două ture la rând fără legătură. |
| `ro.result.reasons.youForfeit` | Ai pierdut două ture la rând fără legătură. |
| `ro.result.stats.*` | Ture · Damage total · Vraja cea mai puternică · Improvizații |
| `ro.result.favorTitle` / `ro.result.crowdFavorite` | Favoarea publicului / Favoritul mulțimii |
| `ro.favor.sources.*` | Improvizații aruncate · Vrăji noi în meci · Interacțiuni între elemente · Aceeași vrajă a treia oară |
| `ro.favor.sourceCount(count, delta)` | 2 · +2 |
| `ro.result.opponentFavor(name, n, max)` | Mara: 4 / 5 |
| `ro.result.improvisationsTitle` | Improvizațiile tale |
| `ro.result.keep` / `ro.result.kept` | Păstrează în Grimoar / Păstrată în Grimoar |
| `ro.result.keepRule` | Poți păstra una. |
| `ro.result.noImprovisations` | N-ai improvizat în meciul ăsta. |
| `ro.result.rematch` | Revanșă |
| `ro.result.rematchWaiting(name)` | Aștepți să accepte {name}. |
| `ro.result.rematchOffered(name)` | {name} vrea revanșă. |
| `ro.result.acceptRematch` | Acceptă |
| `ro.result.backToLobby` | Înapoi în lobby |
| `ro.result.opponentLeft(name)` | {name} a ieșit din cameră. |

## Accesibilitate

- Titlul e `<h1>`; motivul e citit imediat după el.
- Starea revanșei și „Păstrată în Grimoar” se anunță cu `aria-live="polite"`.
- Câștigătorul se vede prin titlu și contur, nu doar prin culoare.

## Criterii de acceptare

- [ ] Victoria, înfrângerea și egalul arată titlul și motivul corect pentru fiecare cauză (0 HP, limita de ture, două ture pierdute).
- [ ] Lista arată doar improvizațiile tale, cu fragmentele tale; adversarul nu le vede.
- [ ] Se poate păstra exact o improvizație; după păstrare apare în Grimoar și la Pregătirea următoare.
- [ ] Revanșa pornește doar când amândoi au cerut-o și duce în Pregătire, în aceeași cameră.
- [ ] „Înapoi în lobby” iese din cameră și duce în Lobby.
- [ ] Toate cifrele vin din `match.finished` sau din catalog.
- [ ] Favoarea finală și defalcarea ei apar pentru tine; titlul „Favoritul mulțimii” apare doar la 5 / 5 și nu schimbă rezultatul.

## Propuneri și întrebări deschise

- **Defalcarea favoarei** poate da o sumă mai mare decât 5: favoarea se oprește la 5 și la 0 la fiecare pas.
  Se arată numărul de evenimente pe sursă și schimbarea lor, iar totalul e cel primit (propunere).
- **Salutul de final** și tribunele nu apar în rev3; se hotărăsc după explorările vizuale.

- **Păstrarea în Grimoar** nu are mesaj în „Multiplayer”. Propunere: `grimoire.keep` (client → server, id-ul
  improvizației), valabil cât camera e în `finished`; serverul o salvează în SQLite și confirmă.
- **Revanșa** nu are mesaj. Propunere: `rematch` (client → server); când ambii au trimis, camera trece din
  `finished` în `preparing`; un `opponent.status` sau un câmp public arată că adversarul a cerut revanșa.
- **„Vraja cea mai puternică”** (propunere): vraja care a făcut cel mai mult damage în meci, calculată pe
  server în statistici.
- **Unicitatea** (`DESIGN.md`: numele și seed-ul sunt ale primului creator): dacă improvizația există deja în
  cache cu alt autor, ce nume primește la păstrare? De clarificat.
