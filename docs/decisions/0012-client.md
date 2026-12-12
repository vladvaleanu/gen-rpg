# 0012 — Clientul e servit de server, de pe aceeași origine

Data: 12 decembrie 2026 · Stare: acceptată

## Context

Etapa 6 aduce clientul (Vite + Svelte 5). Trebuia ales între un serviciu separat pe Railway și clientul
servit de serverul de joc. Matchmaking-ul Colyseus nu trimite antete CORS, iar `DESIGN.md` cere un singur
server.

## Decizie

- **Clientul se construiește în `apps/client/dist`, iar serverul îl servește la `/`.**
  - Fișierele din `/assets/` au hash în nume, deci se păstrează în cache pentru totdeauna.
  - Restul fișierelor nu se păstrează în cache.
  - O cale care încearcă să iasă din folder primește 404.
  - Dacă clientul nu e construit, `/` arată galeria de design.

  Railway construiește clientul (`buildCommand` în `.railway/railway.ts`). CI-ul îl construiește și el.
- **Galeria de design se mută la `/design`**; arhiva rămâne la `/design/…`.
- **Rutarea e după hash** (`#/lobby`): serverul servește o singură pagină, iar butonul „înapoi” merge.
- **Tema vine din `tokens.ts`:** fiecare culoare și fiecare familie de font devine o variabilă CSS
  (`var(--gold)`, `var(--font-ui)`), deci stilurile nu repetă valori.
- **Fonturile** (Cinzel, Inter, JetBrains Mono) vin din pachetele `@fontsource`, servite de noi, nu de pe
  Google Fonts. Jucătorii nu trimit nicio cerere în afara arenei.
- **Dezvoltarea:** `pnpm dev` pornește serverul (2567) și Vite (5173). Local, serverul lasă originile
  `localhost` să-i apeleze API-ul și matchmaking-ul. Pe Railway, unde clientul are aceeași origine ca
  serverul, nu există CORS.
- **Verificarea tipurilor:** `svelte-check` cere TypeScript 6 (sau 7.1, încă în test). El și TypeScript 6
  stau în pachetul `tools/svelte-check`, care verifică `apps/client`.
  - De ce nu direct în client: acolo, TypeScript 6 făcea ca `@colyseus/schema` (care are TypeScript ca
    peer) să se rezolve în a doua variantă. Atunci serverul ajungea cu două copii ale `@colyseus/core`, iar
    camerele nu mai primeau conexiuni.
  - Clientul rămâne, ca restul monorepo-ului, pe TypeScript 7.0.
- **Biome verifică și fișierele `.svelte`.** Regulile care nu văd șablonul (importuri și variabile
  nefolosite) sunt oprite pentru ele.

## Consecințe

- Un singur serviciu și o singură origine: fără CORS în producție, iar cookie-urile și `localStorage`
  aparțin domeniului arenei.
- Un deploy al serverului aduce și clientul. Schimbările doar în client declanșează și ele un deploy
  (`apps/client/**` e în `watchPatterns`).
