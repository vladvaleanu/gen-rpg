# 0004 — Fluxul de dezvoltare: PR-uri, preview, verificări automate

Data: 11 decembrie 2026 · Stare: acceptată

## Context

Proiectul crește pe etape, lucrate de Vlad și de sesiuni Claude Code. Ca să fie eficient,
fluxul trebuie să prindă greșelile devreme și să facă fiecare schimbare jucabilă înainte de
merge. În plus, documentul de design, codul și mockup-urile trebuie să rămână sincronizate.

## Decizii

- **`main` e protejat.** Orice schimbare intră printr-un PR, cu CI-ul (jobul `check`) verde și
  ramura la zi cu `main`. Nu se cer aprobări, pentru că e un singur om, dar Vlad face merge.
  Force push și ștergerea lui `main` sunt blocate.
- **O ramură și un PR pe etapă**, cu șablonul din `.github/pull_request_template.md`.
- **Preview pe Railway.** Serviciul `server` e legat de GitHub. Cu PR environments activate
  în proiect, fiecare PR are un mediu propriu, cu link, care dispare la închiderea PR-ului.
- **Scheletul de server** (`apps/server`) are de acum un singur endpoint, `/health`, care
  întoarce versiunile catalogului și commit-ul publicat. Lanțul GitHub → Railway e verificat
  înainte să existe joc; etapa 5 înlocuiește scheletul cu serverul Colyseus.
- **`railway.json` ține configurația de deploy în repo:** Railpack, Node din `.nvmrc`, comanda
  de start, health check-ul, repornirea la eroare și `watchPatterns`. Astfel, o schimbare doar
  în documente sau în client nu republică serverul.
- **Documentul și codul sunt verificate unul față de altul** (`tools/doc-check`). Tabelele din
  `docs/DESIGN.md` se compară cu catalogul și cu clasele: resurse, rune, lexicon, clase,
  abilități, exemple, mesaje de respingere, biblioteca vizuală. Testul pică la orice abatere.
- **Acoperirea testelor e impusă:** 98% pe instrucțiuni, linii și funcții și 92% pe ramuri, pentru
  `packages/runes` și `packages/engine` (`pnpm test:coverage`, rulat în CI).
- **Secretele:** `.env.example` documentează variabilele; valorile reale stau în `.env` local
  (ignorat de git) și în variabilele Railway.

## Rămâne de făcut manual, în Railway (o singură dată)

- Pornirea PR environments în setările proiectului (CLI-ul nu are comandă pentru asta).
- Opțional: „Wait for CI” pe serviciul `server`, ca deploy-ul din `main` să aștepte CI-ul verde.
