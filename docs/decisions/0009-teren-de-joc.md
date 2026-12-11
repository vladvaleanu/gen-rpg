# 0009 — Terenul de joc stă pe server, cu textele clientului

Data: 12 decembrie 2026 · Stare: acceptată

## Context

PR 3.8 cere un teren de joc în care doi oameni joacă un meci real fără grafică, în modul local
(`docs/screens/11-mod-local.md`). Încă nu există clientul (etapa 6), iar Vlad trebuie să-l poată deschide
în browser, pe Railway, fără să cloneze nimic.

## Decizie

- **Pagina e servită de server, la `/teren`.** Motorul rezolvă turele pe server, iar incantațiile trec prin
  `incant` cu `MockInterpreter` (hash, seed, limita de 10 s), ca în rețea. Pagina are un singur script fără pas
  de build (`apps/server/src/playground/client.js`), care doar arată ce răspunde serverul.
- **API-ul e un JSON mic, sub `/teren/api/meci`:** pornire, citire, incantație, alegere, revanșă. Fiecare
  cerere e verificată cu zod, iar alegerea trece prin `checkInput`. Corpul unei cereri are cel mult 16 KB.
- **Meciurile stau în memorie:** cel mult 100, șterse după 6 ore fără activitate. La un deploy, dispar.
- **Textele și culorile vin din client.** `apps/client` exportă `./copy` (`ro.ts`) și `./theme` (`tokens.ts`),
  iar serverul le importă. Așa, terenul de joc respectă vocabularul și testele copy-ului. Ca serverul să se
  redeploieze și la o schimbare de text, `.railway/railway.ts` urmărește și `apps/client/**`.
- **Golemul poate fi al doilea luptător.** Alege singur, cu strategia mixtă, ca să poți încerca regulile și
  singur.

## Consecințe

- Terenul de joc e un instrument de dezvoltare. Dispare sau rămâne ca pagină internă când vine clientul.
- Dacă `apps/client` primește dependențe de interfață (Svelte, PixiJS), copy-ul și tokenurile trebuie mutate
  într-un pachet, ca serverul să nu le tragă după el.
- Experimentul cu distanța în arenă (propunerea 7) nu e inclus. Are nevoie întâi de o decizie de reguli.
