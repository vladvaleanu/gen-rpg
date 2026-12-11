# 10 · Reconectare

**Canvas:** [10 · Reconectare — tu](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Reconectare),
[10 · Reconectare — adversarul](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Reconectare-adversar) ·
**PR:** serverul în 5.3 ([#17](https://github.com/vladvaleanu/gen-rpg/issues/17)); partea vizuală în 8.3
([#32](https://github.com/vladvaleanu/gen-rpg/issues/32)) ·
**Componente:** `Panel`, `Button`, `RuneCircle`, `NamePlate`, `TurnTimer`

## Scop

O legătură căzută nu strică meciul: cine pierde legătura are 60 s să revină, turele lui trec cu Pas, iar
adversarul vede clar ce se întâmplă. Două ture pierdute la rând înseamnă înfrângere (`DESIGN.md`, „Principii
UX” și „Multiplayer”).

## Intrare și ieșire

Reconectarea e un strat peste ecranul curent din cameră (Pregătire, Luptă, Rezultat), nu un ecran separat.

- **Tu pierzi legătura:** stratul apare peste ecranul curent, estompat.
  - Revii în timp → stratul dispare, clientul primește starea completă și reia de la tura curentă.
  - Nu revii în 60 s sau pierzi două ture la rând → [08 · Rezultat](08-rezultat.md), înfrângere cu
    `ro.result.reasons.youForfeit`; dacă legătura nu revine deloc, `ro.reconnect.expired` și un buton spre Lobby.
- **Adversarul pierde legătura:** banner peste scenă; tu joci normal.
  - Revine → banner-ul dispare, `ro.reconnect.opponentBack(name)`.
  - Nu revine → Rezultat, victorie cu `ro.result.reasons.opponentForfeit(name)`.
- **În `waiting`** (Lobby, aștepți adversarul): aceeași grație pentru creator; după ea, camera se închide
  (propunere, vezi [03](03-lobby.md)).

## Regiuni

### Tu

| Regiune | Poziție | Conținut |
| --- | --- | --- |
| Fundal | tot ecranul | ecranul curent, înghețat, estompat la ~40%; nimic nu e interactiv |
| Strat | `Panel` centrat, ~520 px | `RuneCircle` mic în repaus (rotire foarte lentă), titlul `ro.reconnect.youLostTitle` (Cinzel), `ro.reconnect.youLostBody`, `ro.reconnect.timeLeft(s)`, `ro.reconnect.turnsPass`, `ro.reconnect.forfeitRule`, `ro.reconnect.retrying`, `Button` secundar `ro.reconnect.retryNow` |

### Adversarul

| Regiune | Poziție | Conținut |
| --- | --- | --- |
| Plăcuța lui | dreapta-sus | `NamePlate` estompată, indicator `ro.battle.opponent.reconnecting(time)` cu iconiță, portretul la 45% |
| Banner | sub `TurnTimer`, centrat, ~520 px | `ro.reconnect.opponentLost(name)` și `ro.reconnect.opponentTimeLeft(s)` |
| Scena | — | personajul lui pălește (opacitate redusă), fără alte efecte |
| HUD-ul tău | neschimbat | joci tura normal |

La 1280 px nimic nu se mută.

## Componente

- `Panel`, `Button`, `RuneCircle` (în repaus), `NamePlate` (starea „se reconectează”), `TurnTimer`.

### Componente noi propuse pentru design system

- **`Banner`**: mesaj scurt peste scenă, cu iconiță și text secundar, fără buton de închidere (adversar
  deconectat, „Ai revenit.”, „{name} a revenit.”). Poate servi și dezvăluirii vrăjii adversarului din [05](05-lupta.md).
- **`Overlay`**: stratul care estompează ecranul și prinde focusul (folosit și la confirmarea de scoatere din
  [09](09-grimoar.md)).

## Stări

| Stare | Ce se vede |
| --- | --- |
| Tu: legătură pierdută | stratul; numărătoarea scade de la 60 |
| Tu: reîncercare automată | `ro.reconnect.retrying`; cercul se rotește lent; fără spinner, fără procente |
| Tu: reîncercare manuală | `ro.reconnect.retryNow` forțează o încercare imediată |
| Tu: revenit | stratul dispare; `Banner` scurt `ro.reconnect.back`; animația reia de la tura curentă, fără să reanime turele pierdute |
| Tu: expirat | `ro.reconnect.expired`; `Button` `ro.result.backToLobby` |
| Adversar: deconectat | plăcuța și banner-ul; numărătoarea vine de la server |
| Adversar: tura trece cu Pas | jurnalul arată `ro.battle.log.passed(name)` |
| Adversar: revenit | `Banner` `ro.reconnect.opponentBack(name)` 2 s; plăcuța revine la normal |
| Ambii deconectați | serverul ține camera 60 s; fiecare vede stratul propriu la revenire |

## Date

| Valoare | Sursă |
| --- | --- |
| Legătura ta | evenimentele de conexiune ale clientului Colyseus |
| Reconectarea | `allowReconnection(60 s)` pe server; tokenul de reconectare păstrat în `sessionStorage` |
| Numărătoarea ta | estimată local de la momentul căderii (serverul nu poate trimite nimic cât ești căzut) |
| Starea completă după revenire | schema publică + starea privată retrimisă de server („Multiplayer” → „Reguli”) |
| Adversarul deconectat și termenul lui | nedefinit în `DESIGN.md`; vezi propuneri |
| Turele trecute cu Pas | `turn.resolved` (acțiunea `pass`) |
| Înfrângerea prin abandon | `match.finished` |

## Interacțiuni și tastatură

- Cât stratul e deschis, tastele de joc nu acționează; Tab duce doar la `ro.reconnect.retryNow`.
- La revenire, focusul se întoarce unde era (câmpul de incantație sau sloturile).
- Textul nescris din câmpul de incantație se păstrează local pe durata căderii (propunere).

## Texte

| Cheie | Text |
| --- | --- |
| `ro.reconnect.youLostTitle` | Ai pierdut legătura |
| `ro.reconnect.youLostBody` | Revii în meci de unde a rămas. |
| `ro.reconnect.retrying` | Încerci din nou |
| `ro.reconnect.timeLeft(s)` | Mai ai {s} s. |
| `ro.reconnect.turnsPass` | Cât lipsești, turele tale trec cu Pas. |
| `ro.reconnect.forfeitRule` | Două ture pierdute la rând înseamnă înfrângere. |
| `ro.reconnect.retryNow` | Reîncearcă acum |
| `ro.reconnect.back` | Ai revenit. |
| `ro.reconnect.opponentLost(name)` | {name} a pierdut legătura. |
| `ro.reconnect.opponentTimeLeft(s)` | Are {s} s să revină. Turele trec cu Pas până atunci. |
| `ro.reconnect.opponentBack(name)` | {name} a revenit. |
| `ro.reconnect.expired` | Legătura nu a revenit la timp. Meciul s-a încheiat. |
| `ro.battle.opponent.reconnecting(time)` | se reconectează · 0:38 |

## Accesibilitate

- Stratul e `role="dialog"` cu `aria-modal="true"` și titlul ca etichetă; banner-ul adversarului e
  `role="status"`.
- Numărătoarea se anunță doar la 30 s, 10 s și la revenire, nu la fiecare secundă.
- „Deconectat” are iconiță și text, nu doar plăcuța estompată.
- `prefers-reduced-motion`: cercul nu se rotește; doar opacitatea pulsează lent.

## Criterii de acceptare

- [ ] Închiderea rețelei pe un client arată stratul în cel mult 2 s; celălalt client vede „se reconectează” și banner-ul.
- [ ] Turele celui căzut trec cu Pas; două ture pierdute la rând dau înfrângere prin abandon.
- [ ] Revenirea în 60 s readuce starea completă și reia animația de la tura curentă.
- [ ] După 60 s fără revenire, meciul se încheie și ambii văd rezultatul potrivit.
- [ ] Nicio stare nu folosește spinner sau procente.

## Propuneri și întrebări deschise

- **Starea de conexiune a adversarului** nu e în starea publică din `DESIGN.md`. Propunere: în schema Colyseus,
  pe fiecare jucător, `connected: boolean` și `reconnectDeadline` (timpul serverului), din care clientul
  afișează numărătoarea; sau `opponent.status` primește valoarea `disconnected`.
- **60 s față de două ture**: cu 30 s pe tură, două ture pierdute pot veni înainte de 60 s. Se aplică ce vine
  întâi (propunere; de confirmat).
- **Revenirea în Rezultat**: după reconectare în `finished`, „Păstrează în Grimoar” rămâne disponibil
  (propunere).
