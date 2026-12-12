# Arena de Cenușă

Prototip de joc PvP 1v1, pe ture, dark fantasy. Jucătorii își scriu vrăjile în cuvinte,
iar sistemul le transformă în mecanici echilibrate, compuse din rune predefinite.
Server autoritar, client care doar animă, reguli de joc în pachete pure și deterministe.

**Sursa de adevăr este `docs/DESIGN.md`.** Citește-l înainte de orice schimbare de reguli.
Dacă o cerință contrazice documentul, documentul câștigă: oprește-te și întreabă.
Deciziile noi de design se trec în document; cele de arhitectură, în `docs/decisions/`.

## Documentație

- Harta: `docs/README.md` (ce e unde, sursa de adevăr pe subiect, ierarhia
  DESIGN.md → design system → specificații de ecran → mockup-uri → cod).
- Un ecran se construiește după specificația lui din `docs/screens/`, cu componente din
  `docs/design-system/`; o componentă nouă intră întâi în design system.
- Roadmap: milestone-urile A–I și issues pe GitHub; fiecare PR închide un issue („Closes #N”).
- Arhiva de design: `docs/design-archive/`. Orice mockup sau design arătat lui Vlad se arhivează
  pe revizii, în PR-ul care îl prezintă; nimic nu se șterge (regulile sunt în README-ul arhivei).

## Comenzi

```
pnpm install      # dependențe
pnpm dev          # serverul pe 2567 (terenul de joc la /teren) și clientul pe Vite, la
                  #   http://localhost:5173; pnpm --filter @arena/client build îl pune și la :2567/
pnpm test         # Vitest, toate pachetele, inclusiv verificarea docs/DESIGN.md
pnpm test:coverage  # la fel, cu pragurile de acoperire pentru runes și engine (în CI)
pnpm test -u        # actualizează testele golden după o schimbare voită de reguli sau de catalog
pnpm lint         # Biome: lint + verificare format
pnpm format       # Biome: repară formatul și importurile
pnpm typecheck    # tsc în fiecare pachet
pnpm sim          # analiza pe vrajă și duelurile simulate -> tools/balance-sim/report.md
pnpm sim -- --metric damagePerMana --above 1.25 --below 0.75 --out alt.md
pnpm eval         # cele 50 de descrieri de test prin interpretor (implicit MockInterpreter)
pnpm headless -- --url https://arena-de-cenusa.up.railway.app   # un meci întreg, doi clienți fără interfață
pnpm --filter @arena/client e2e   # Playwright: /ui-lab (capturi, axe) și fluxul cu două browsere
pnpm --filter @arena/server db:generate   # migrațiile SQL din apps/server/src/db/schema.ts
```

## Structură

```
packages/runes      catalog, lexicon, clase, scheme zod, buget, validare, nume, descrieri
packages/engine     starea meciului, evenimentele turei și resolveTurn (etapa 3)
packages/props      catalogul recuzitei, potrivirea unei descrieri cu un obiect
packages/protocol   tipurile mesajelor client <-> server
packages/interpreter  interfața SpellInterpreter, MockInterpreter, pașii 4–7 ai pipeline-ului
apps/server         Colyseus, interpretorul de vrăji, cache, moderare, SQLite
apps/client         Vite + Svelte 5 + PixiJS
tools/balance-sim   analiza pe vrajă și duelurile simulate
tools/spell-eval    cele 50 de descrieri de test prin interpretor
tools/svelte-check  verificarea tipurilor clientului (svelte-check cu TypeScript 6; decizia 0012)
```

## Reguli de arhitectură

- `packages/runes`, `packages/engine`, `packages/props`, `packages/protocol` și `packages/interpreter`
  sunt pure: fără I/O, fără API-uri Node, fără importuri din `apps/`. Biome blochează importurile
  `node:*` și `apps/` acolo. `props` depinde de `runes`, niciodată invers; `protocol` transportă
  evenimentele și starea din `engine` (decizia 0007); `interpreter` folosește `runes` și `props`
  (decizia 0008).
- Toate cifrele de echilibru stau în `packages/runes/src/catalog.ts`. Nicio valoare numerică de
  joc în altă parte; `classes.ts` descrie doar structura.
- Clientul nu calculează niciodată rezultatul unei ture. Primește evenimente și le animă.
- Cheia API a modelului de limbaj există doar pe server, în variabilele de mediu (`.env` local,
  fără commit; variabilele Railway în producție). Niciodată în client.
- Serverul rulează într-o singură instanță: camerele stau în memorie, SQLite pe volumul `arena-data`
  (`/data` pe Railway, `./data` local; decizia 0011). O schimbare de schemă = migrație generată cu
  `db:generate`, în același PR.
- Interpretorul de vrăji e o interfață (`MockInterpreter`, `AnthropicInterpreter`).
- Cache-ul și Grimoarul păstrează alegeri (rune, priorități, fragmente, nume, seed), nu cifre.
- Determinism: aceeași intrare dă același rezultat. Fără `Math.random` sau `Date.now` în
  `runes` și `engine`; variația vine din seed.

## Găzduire

- Cod: GitHub `vladvaleanu/gen-rpg`, ramura `main`.
- CI: `.github/workflows/ci.yml`, la fiecare push pe `main` și la fiecare PR: lint, typecheck,
  teste cu acoperire (inclusiv `tools/doc-check`, care compară `docs/DESIGN.md` cu catalogul, și testele
  golden ale motorului, care cer ca `packages/engine/src/__golden__/` să fie la zi) și
  verificarea că `tools/balance-sim/report.md` e la zi (după o schimbare în catalog, rulează
  `pnpm sim` și fă commit la raport).
- Producție: Railway, proiectul `gen-rpg`, serviciul `server`, deploy automat din `main`, la
  https://arena-de-cenusa.up.railway.app: clientul la `/`, galeria de design la `/design`, terenul de joc
  la `/teren`. Railway construiește clientul (`buildCommand`), iar serverul îl servește (decizia 0012).
  Configurația e cod, în `.railway/railway.ts` (Railpack, Node din `.nvmrc`, health check pe
  `/health`, „Wait for CI”); se aplică cu `railway config plan`, apoi `railway config apply`.
  Schimbările doar în documente nu declanșează deploy. Vezi deciziile 0003 și 0004.
- Secrete: `.env.example` arată variabilele; valorile reale stau în `.env` (fără commit) și în
  variabilele Railway.

## Anti-slop

- Modelul alege doar rune, priorități, straturi vizuale din liste și propune un nume.
  Numerele vin doar din catalog. Textul de pe ecran vine din șabloane scrise de mână.
- Numele de vrăji: 2–4 cuvinte în română, majusculă doar la primul cuvânt, primul cuvânt
  din lista de obiecte ale lumii sau numele unui obiect din recuzită, fără cuvinte din lista
  neagră (suprem, ultim, epic, legendar, infinit, divin, mistic, întunecat, absolut, orice
  superlativ).
- Motivul unei respingeri vine din lista fixă de categorii, cu mesaje scrise de mână.
- Fără imagini generate; efectele vizuale vin dintr-o bibliotecă fixă, limitată de rune.
- Direcția vizuală (A geometric plat, lumina lui C în momentele de magie, cerneala lui B în Grimoar,
  personaje cut-out) e în `docs/DESIGN.md`, „Direcția vizuală”.
- **Interzis în interfață:** „AI”, „prompt”, „model”, „generare”, „Se generează”,
  „Se încarcă”, „analiză”, spinner, bară de progres cu procente, emoji, exclamații.
- **Vocabular de folosit:** incantație, a descifra, rune, a canaliza, grimoar.
- Ton: scurt, direct, la persoana a doua. „Ai nevoie de 4 mană”, nu „Mană insuficientă”.

## Limbi

- Interfața și orice text vizibil jucătorului: română, cu diacritice corecte
  (ș și ț cu virgulă dedesubt, U+0219 și U+021B, nu cu sedilă).
- Codul, identificatorii, comentariile și numele de fișiere: engleză.
- Documentația proiectului (`docs/`): română.

## Mod de lucru

- O etapă din planul de dezvoltare (`docs/DESIGN.md`) pe rând; nu începe următoarea fără acord.
- Nimic nu intră direct în `main`: lucrul se face pe o ramură (`etapa-3-motor`, `chore/...`), apoi un
  PR cu șablonul din `.github/`. `main` cere CI verde; Vlad face merge (squash).
- Fiecare PR are un mediu de preview pe Railway, cu link propriu, când PR environments sunt active.
- Înainte de push: `pnpm test`, `pnpm lint` și `pnpm typecheck` trec.
- O etapă = un PR, cu descrierea etapei.
- Valorile din catalog nu se schimbă fără acordul lui Vlad. Dacă simulatorul arată
  dezechilibre, propune ajustări concrete și așteaptă confirmarea.
- O decizie nouă de arhitectură = un fișier scurt în `docs/decisions/` (NNNN-titlu.md).
- Testele acoperă complet `runes` și `engine` (praguri în `vitest.config.ts`); fiecare rună are
  cel puțin un test. O schimbare în `docs/DESIGN.md` sau în catalog se face în ambele locuri.
- O regulă nouă în motor are test propriu, iar dacă e un invariant (o limită, o conservare),
  intră și în testele pe proprietăți (`packages/engine/src/properties.test.ts`).
