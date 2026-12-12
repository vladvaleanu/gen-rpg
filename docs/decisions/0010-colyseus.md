# 0010 — Colyseus 0.18 pe portul serverului, cu mașina de stări în afara camerei

Data: 12 decembrie 2026 · Stare: acceptată

## Context

În etapa 5 serverul primește camerele de joc. Pe același port trebuie să funcționeze în continuare galeria
de design, terenul de joc și `/health`, pe care se bazează health check-ul Railway. Colyseus a ajuns la
versiunea 0.18, iar API-ul s-a schimbat față de versiunile mai vechi.

## Decizie

- **Pachete:** `@colyseus/core`, `@colyseus/ws-transport` și `@colyseus/schema` (5), plus
  `@colyseus/sdk` pentru teste.
  - Pachetul `colyseus` complet nu e folosit: aduce uWebSockets dintr-un repository git, pe care politica de
    instalare a pnpm îl refuză.
  - `msgpackr-extract` rulează fără build. msgpackr trece singur pe varianta în JavaScript.
- **Același port, fără `listen()` din Colyseus.** `listen()` ar răspunde cu 404 la orice altă rută. În schimb:
  - middleware-ul de matchmaking (`/matchmake/*`) rulează primul pe serverul nostru `node:http`;
  - orice altă cerere ajunge la rutele aplicației;
  - transportul WebSocket preia conexiunile.

  Pornirea stă în `apps/server/src/server.ts`; testele pornesc serverul întreg pe un port liber.
- **Mașina de stări e separată de Colyseus.** `Duel` (`apps/server/src/room/duel.ts`) are un ceas și o
  ieșire injectate, așa că se testează cu un ceas simulat. Camera doar verifică mesajele cu zod, le dă mai
  departe și copiază starea publică în schemă (`schema()` cu `t.*`, nu decoratori).
- **Fără `@colyseus/testing`.** Încarcă `.env` în `process.env`, deci ar expune cheia API în teste, și
  folosește un port fix. Testele folosesc SDK-ul real.
- **Până la PR 5.2, Grimoarul vine din mesajul `prepare`.** Fiecare vrajă e verificată: runele permise
  clasei, aspectul permis de rune, id-uri unice. În PR 5.2, `prepare` trimite id-urile vrăjilor din
  Grimoarul salvat pe server.
- **Interpretorul e `MockInterpreter` până la PR 4.3,** apoi cel ales în PR 4.4.

## Consecințe

- Reconectarea, codurile de cameră și limitele pe mesaje vin în PR 5.3. Persistența vine în PR 5.2.
- O eroare într-un mesaj sau într-un timer e prinsă de `onUncaughtException` și nu oprește serverul.
