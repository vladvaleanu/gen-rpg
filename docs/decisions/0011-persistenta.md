# 0011 — Persistența: SQLite prin `node:sqlite`, cu Drizzle prin driverul proxy

Data: 12 decembrie 2026 · Stare: acceptată

## Context

PR 5.2 păstrează între meciuri și între deploy-uri jucătorii anonimi, Grimoarul, cache-ul de interpretări,
jurnalele meciurilor și telemetria. `DESIGN.md` cere SQLite cu Drizzle, pe un volum Railway.

Drizzle 0.45 nu are driver pentru `node:sqlite`. Celălalt driver, `better-sqlite3`, e un modul nativ care ar
trebui compilat pentru Node 26 pe Windows, în CI și pe Railway.

## Decizie

- **SQLite prin `node:sqlite`**, inclus în Node 26, fără module native. Drizzle ORM se leagă de el prin
  driverul `sqlite-proxy`: un callback rulează fiecare interogare pe `DatabaseSync`, cu rânduri întoarse ca
  tablouri. Interogările rămân scrise în Drizzle, deci trecerea pe Postgres nu cere rescriere.
- **Migrațiile se generează din schemă** cu `drizzle-kit` (`pnpm --filter @arena/server db:generate`), în
  `apps/server/drizzle/`, și rulează la pornire, într-o tranzacție.
- **Fișierul de date stă pe volumul Railway `arena-data`**, montat la `/data`. Volumul e declarat în
  `.railway/railway.ts` și are 5 GB. Serverul află calea din `RAILWAY_VOLUME_MOUNT_PATH`, pe care o setează
  Railway, deci nu administrăm variabile. Local, calea vine din `DATABASE_PATH` sau e `./data/arena.sqlite`.
- **Jucătorii sunt anonimi.** Serverul păstrează doar hash-ul SHA-256 al tokenului. Tokenul îl ține clientul,
  în `localStorage`.
- **Grimoarul și cache-ul păstrează alegeri, nu cifre:** runele, numele, seed-ul, cuvintele jucătorului și
  răspunsul brut al interpretorului. Cifrele vin din catalog la fiecare folosire.
- **Vrăjile de start** sunt scrise în cod (`apps/server/src/db/store.ts`): câte 3 pe clasă, verificate de
  teste.
- **Camera primește tokenul la intrare** (`onAuth`). `prepare` trimite id-urile vrăjilor din Grimoarul
  jucătorului, pentru clasa aleasă.

## Consecințe

- O schimbare de schemă vine cu migrația ei, în același PR.
- Datele rămân după un deploy, cât timp volumul există. Backup-ul volumului e o setare separată, de decis
  mai târziu.
- Limitele de creare a jucătorilor și de incantații vin în PR 4.4 și PR 5.3.
