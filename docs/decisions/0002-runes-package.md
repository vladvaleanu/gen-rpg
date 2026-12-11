# 0002 — Pachetul de rune și simulatorul

Data: 11 decembrie 2026 · Stare: acceptată

## Context

Etapa 2 implementează catalogul de rune, clasele, validarea, numele și simulatorul de
echilibru (`docs/DESIGN.md`, „Catalogul de rune”, „Clase”, „Vrăji create de jucător”).
Deciziile de mai jos sunt de implementare; regulile de joc rămân în documentul de design.

## Decizii

- **Catalogul se validează la import.** `catalog.ts` conține datele brute și le trece prin
  `catalogSchema.parse`. Un catalog greșit nu se încarcă deloc, deci nu ajunge în motor.
- **Identificatorii sunt în engleză, etichetele în română.** `projectile`/„Proiectil”,
  `volley`/„Rafală” etc. Ordinea din catalog e ordinea de departajare.
- **Lexiconul stă lângă cifre, dar are versiune proprie.** `lexiconVersion` intră în cheia de
  cache; `balanceVersion` nu.
- **Pașii 5–7 din pipeline sunt o funcție pură, `buildSpell`.** Primește răspunsul brut al
  interpretorului, textul, clasa și seed-ul, și întoarce vraja finală, o respingere cu
  categorie sau „risipită”. Serverul păstrează doar moderarea, apelul la model, hash-ul și cache-ul.
- **Runele fără fragment valid au prioritatea 0**, sub orice prioritate reală (1–10).
- **Straturile vizuale permise stau în `visuals.ts`.** Interpretorul alege doar forma, mișcarea
  și impactul. Clientul derivă din rune restul: paleta, bazinul, a doua lovitură, scutul,
  eschiva și stările de pe țintă.
- **Seed-ul devine numere cu FNV-1a + mulberry32** (`random.ts`). Fără `Math.random`.
- **Verificarea numelor se face pe cuvinte normalizate**, cu potrivire pe prefix ca să prindă
  flexiunile („întunecată”, „supremul”). Acceptă puține potriviri false („epicentru”).
- **Mesajele de respingere și descrierile sunt în `runes`**, ca date scrise de mână, ca
  serverul și clientul să afișeze același text.
- **Simulatorul are metrica configurabilă.** Implicit e valoarea în HP echivalent pe mană,
  din document; `--metric damagePerMana` dă metrica simplă. Pragul „peste 125%” e strict.
