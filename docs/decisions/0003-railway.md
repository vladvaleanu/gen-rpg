# 0003 — Găzduire pe Railway

Data: 11 decembrie 2026 · Stare: acceptată · Înlocuiește rândul „Găzduire” din 0001

## Context

Documentul de design prevedea Docker Compose pe serverul de acasă, în spatele reverse
proxy-ului existent. Vlad a ales să lucreze cu GitHub și Railway, iar Railway înlocuiește
complet serverul de acasă.

## Decizie

- **Codul** stă pe GitHub, în `vladvaleanu/gen-rpg` (public), ramura `main`.
- **Producția** e pe Railway: proiectul `gen-rpg`, mediul `production`, în workspace-ul
  „valeleu's Projects” (ID proiect `def7010a-5df3-45c9-ab95-605cff78536a`).
- **Deploy automat** la fiecare push pe `main`, după ce serviciul de server e legat de repo.
- **SQLite rămâne**, pe un volum persistent Railway. Trecerea la Postgres rămâne posibilă
  prin Drizzle, fără rescriere.
- **O singură replică:** camerele Colyseus stau în memoria procesului și SQLite e un fișier.
- **Secretele** (cheia API a modelului) stau în variabilele Railway; local, în `.env`, fără commit.

## Consecințe

- Serviciul `server` e legat de GitHub de la decizia 0004, cu un schelet care răspunde doar
  la `/health`. Configurația stă în `.railway/railway.ts` (Railpack), vezi 0004.
- La etapa 5: serverul Colyseus înlocuiește scheletul și se adaugă volumul pentru SQLite și
  variabilele de mediu. Tot atunci se decide dacă rămâne Railpack sau se trece la un Dockerfile.
- Clientul (Vite) va fi servit de același server sau ca serviciu separat; se decide la etapa 6.
- Railway dă HTTPS și WebSocket, deci nu mai e nevoie de reverse proxy.
- La etapa 9 se adaugă domeniul propriu.
