# 0008 — Interpretorul de vrăji: un pachet pur, iar serverul se ocupă de restul

Data: 12 decembrie 2026 · Stare: acceptată

## Context

Etapa 4 adaugă interpretorul: textul jucătorului devine rune. Avem două implementări: `MockInterpreter`, cu reguli pe cuvinte, și `AnthropicInterpreter`, care folosește modelul de limbaj. Mock-ul are nevoie de interfață și de pașii pipeline-ului în trei locuri:
- pe server;
- în terenul de joc (PR 3.8);
- în `tools/spell-eval` (PR 4.2).

Mai târziu, modul local din client (PR 8.5) va folosi și el mock-ul. Clientul nu poate importa din `apps/server`.

## Decizie

- **`packages/interpreter`** e un pachet nou și pur, ca `runes`, cu dependențe doar de `runes` și `props`. Conține:
  - **interfața `SpellInterpreter`**: `interpret({ classId, text })` întoarce răspunsul brut, pe care nu ne bazăm până nu e validat;
  - **`MockInterpreter`**: reguli pe cuvintele lexiconului din catalog, plus liste scrise de mână pentru vindecare, control și invocare;
  - **`castIncantation`**, adică pașii 4–7: cere răspunsul interpretorului, apoi `buildSpell` validează, repară, bugetează și numește vraja. Un interpretor care eșuează face incantația să se risipească.
- **Serverul** (`apps/server/src/incantation.ts`) se ocupă de:
  - normalizare;
  - hash-ul SHA-256 (text normalizat, clasă, versiunea de lexicon);
  - seed-ul vrăjii;
  - limita de 10 s.

  Moderarea și cache-ul vin în PR 4.4. `AnthropicInterpreter` vine în PR 4.3, tot pe server, pentru că acolo e cheia API.
- **Cuvintele lexiconului stau în catalog.** Dacă le schimbi, crește `lexiconVersion`, pentru că versiunea face parte din cheia cache-ului. În acest PR a trecut la 2.

## Consecințe

- Mock-ul și modelul de limbaj pornesc de la același lexicon. `doc-check` trece fiecare exemplu din `DESIGN.md` prin mock.
- Modul local din client poate folosi mock-ul fără server.
