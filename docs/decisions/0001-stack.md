# 0001 — Stack tehnic

Data: 11 decembrie 2026 · Stare: acceptată; rândul „Găzduire” e înlocuit de 0003

## Context

Prototipul are nevoie de aceleași reguli de joc pe server, în client, în teste și în
simulator, de un server autoritar cu camere și reconectare, și de o scenă care merge la
60 fps pe grafică integrată. Alegerile vin din tabelul de stack din `docs/DESIGN.md`.

## Decizii

| Zonă | Alegere | De ce |
| --- | --- | --- |
| Limbaj | TypeScript strict peste tot (`strict`, `noUncheckedIndexedAccess`) | aceeași logică pe server, client, în teste și în simulator; erorile de index prinse la compilare |
| Pachete | pnpm workspaces | simplu, rapid, legături locale între pachete fără publicare |
| Server de joc | Colyseus (Node) | camere, stare sincronizată și reconectare incluse |
| Client UI | Svelte 5 | HUD reactiv cu puțin cod |
| Scenă și efecte | PixiJS v8 (WebGL) | 60 fps pe grafică integrată, efecte procedurale |
| Date | SQLite + Drizzle ORM | zero administrare acum; trece pe Postgres fără rescriere |
| Model de limbaj | API Anthropic, model rapid, configurabil din `.env` | ieșire structurată fiabilă; în spatele interfeței `SpellInterpreter`, deci înlocuibil |
| Validare | zod | aceeași schemă pentru model, server și client |
| Teste | Vitest | rapid, ESM nativ; o singură configurație la rădăcină |
| Calitate cod | Biome (lint + format) | un singur instrument, rapid |
| Găzduire | ~~Docker Compose pe serverul de acasă~~ → Railway (vezi 0003) | vezi 0003 |

## Detalii de implementare

- **Pachetele interne se exportă ca sursă TypeScript** (`"exports": "./src/index.ts"`), fără
  pas de build. Rezoluția e `moduleResolution: "Bundler"`; Vite, Vitest și tsx le citesc direct.
- **Uneltele (`tools/*`) rulează cu tsx**, ca să pornească direct din sursă.
- **Typecheck cu `tsc` în fiecare pachet** (`pnpm typecheck`). Pachetele pure (`runes`,
  `engine`, `protocol`) nu au tipurile Node încărcate (`types: []`), deci un API Node folosit
  din greșeală nu compilează.
- **Puritatea e verificată și de Biome:** în `packages/runes` și `packages/engine`, regula
  `noRestrictedImports` respinge importurile `node:*` și din `apps/`.
- **Biome nu formatează Markdown**, ca tabelele din documente să rămână lizibile.
- **Fișierele au terminații LF** (`.gitattributes`), pentru că Biome verifică LF și pe Windows.
- **pnpm 12 blochează scripturile de instalare.** esbuild (adus de tsx) e marcat în
  `pnpm-workspace.yaml` ca neavând nevoie de build: binarul vine din pachetul de platformă.
- **Versiuni la data deciziei:** Node 26, pnpm 12.16, TypeScript 7.0, Vitest 5.1, Biome 2.6, tsx 4.23.
