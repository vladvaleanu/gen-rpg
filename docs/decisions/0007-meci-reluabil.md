# 0007 — Un meci se poate relua: pornire + intrări → evenimente

Data: 12 decembrie 2026 · Stare: acceptată

## Context

Etapa 3 construiește motorul de luptă. Serverul, clientul, crainicul, duelurile simulate și testele
„golden” au nevoie de același contract: ce intră într-o tură, ce iese și cum arată starea.

## Decizie

- **Un meci e o pornire plus intrările fiecărei ture.**
  - Pornirea (`MatchSetup`) cuprinde seed-ul, clasa fiecărui jucător și cele cel mult 3 vrăji din Grimoar.
  - Intrarea unei ture (`TurnInputs`) cuprinde, pentru fiecare jucător, slotul ales sau pas (cu
    `timedOut` când a expirat timpul) și, opțional, improvizația nouă.
  - Împreună formează `MatchRecord`. Reluat prin motor, dă exact aceleași evenimente.
- **Evenimentele și starea sunt ale motorului** (`packages/engine`), nu ale protocolului. Motorul le
  produce, iar `packages/protocol` doar le transportă în mesaje (`turn.resolved`, `match.finished`).
  Așa, motorul rămâne pur și nu depinde de rețea. Lista evenimentelor e în `docs/DESIGN.md`,
  „Evenimentele turei”, verificată de `doc-check`.
- **O vrajă din meci (`MatchSpell`) păstrează alegeri, nu cifre:** id, nume, rune, aspect și seed.
  Cifrele se citesc din catalog la rezolvare, la fel ca în Grimoar.
- **Starea e completă în motor:** HP, mană, scut, stări, Puls în așteptare, sloturi, reîncărcări,
  aruncări pe vrajă, favoare. Serverul derivă din ea starea publică și pe cea privată.
- **Validarea se face la margine, cu zod.** Pornirea și înregistrarea unui meci refuză vrăjile pe care
  clasa nu le poate arunca și id-urile duplicate.
- **`packages/protocol` e pur**, ca `runes` și `engine`: Biome îi blochează I/O-ul și importurile din `apps/`.

## Consecințe

- `resolveTurn(state, inputs) → { state, events }` (PR 3.2) e o funcție pură. Testele „golden” (PR 3.3)
  salvează înregistrări de meci și compară evenimentele.
- Reconectarea poate trimite starea curentă, iar un meci raportat poate fi reluat din înregistrare.
- Mesajele camerei și ale incantației (`prepare`, `incant.*`, `opponent.status`) se adaugă la etapele 4
  și 5. Statisticile din `match.finished` se adaugă la PR 8.4.
