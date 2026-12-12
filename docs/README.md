# Documentația Arena de Cenușă

Harta documentației: ce se află în fiecare loc, care e sursa de adevăr pe fiecare subiect și cum ajunge
un ecran de la idee la cod. Fiecare informație stă într-un singur loc; celelalte locuri trimit la el.

## Unde e ce

| Subiect | Sursa de adevăr | Verificat de |
| --- | --- | --- |
| Reguli de joc, catalog, clase, pipeline-ul vrăjilor, UX, plan | [`DESIGN.md`](DESIGN.md) | `tools/doc-check`, față de cod |
| Cifrele de echilibru | `packages/runes/src/catalog.ts`, oglindite în `DESIGN.md` | `tools/doc-check` |
| Raportul de echilibru | `tools/balance-sim/report.md` (generat de `pnpm sim`) | CI: raportul trebuie să fie la zi |
| Design system: fundații, mișcare, componente | [`design-system/`](design-system/) și artefactul „Arena de Cenușă — design system” | aprobarea lui Vlad |
| Tokenurile de design, în cod | `apps/client/src/theme/tokens.ts` | test de contrast (4,5:1) |
| Specificațiile ecranelor | [`screens/`](screens/) | aprobarea lui Vlad |
| Mockup-urile | [canvasul de mockup-uri](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss) | aprobarea lui Vlad |
| Istoria mockup-urilor și a designurilor, pe revizii | [`design-archive/`](design-archive/) | nimic nu se șterge |
| Textele interfeței | `apps/client/src/copy/ro.ts` | test de vocabular și diacritice |
| Recuzita: obiectele aruncate (biblioteca desenată, obiectele aduse pe loc, creditele) | [`DESIGN.md`](DESIGN.md), „Recuzita”; [decizia 0005](decisions/0005-recuzita.md) | — |
| Catalogul recuzitei și desenele lui | `packages/props/src/catalog.ts`; desenele în `apps/client/public/props/`, tăiate din panourile rev3 | `tools/doc-check`: primul set, formele, desenele byte cu byte |
| Mesajele de respingere | `packages/runes/src/messages.ts`, oglindite în `DESIGN.md` | `tools/doc-check` |
| Decizii de arhitectură | [`decisions/`](decisions/) | — |
| Animații și ținta Discord | [decizia 0006](decisions/0006-animatii-discord.md) | — |
| Datele: jucători, Grimoar, cache, jurnale de meci, telemetrie; API-ul `/api` | [`DESIGN.md`](DESIGN.md), „Arhitectură și stack”; [decizia 0011](decisions/0011-persistenta.md); `apps/server/src/db/` | teste pe server |
| Clientul: Vite + Svelte 5, tema din tokenuri, fonturile, rutarea | [decizia 0012](decisions/0012-client.md); `apps/client/` | `svelte-check`, teste |
| Camera de joc: stările, timpii, mesajele, starea publică | [`DESIGN.md`](DESIGN.md), „Multiplayer”; [decizia 0010](decisions/0010-colyseus.md); `apps/server/src/room/` | teste cu clienți reali |
| Terenul de joc: modul local fără grafică, la `/teren` | [`DESIGN.md`](DESIGN.md), „Modul local”; [`screens/11-mod-local.md`](screens/11-mod-local.md); [decizia 0009](decisions/0009-teren-de-joc.md); `apps/server/src/playground/` | teste pe server |
| Interpretorul de vrăji: interfața, mock-ul, pipeline-ul | [`DESIGN.md`](DESIGN.md), „Pipeline” și „Lexiconul runelor”; [decizia 0008](decisions/0008-interpretor.md); `packages/interpreter` | `doc-check` (exemplele prin mock) |
| Evenimentele turei, starea meciului, meciul reluabil | [`DESIGN.md`](DESIGN.md), „Evenimentele turei”; [decizia 0007](decisions/0007-meci-reluabil.md); `packages/engine/src/events.ts` | `doc-check` |
| Roadmap: etape, PR-uri, ordine | [milestone-urile A–I și issues pe GitHub](https://github.com/vladvaleanu/gen-rpg/milestones) | — |
| Mod de lucru pentru Claude Code | [`../CLAUDE.md`](../CLAUDE.md) | — |

`design-system/`, `screens/`, `tokens.ts` și `ro.ts` vin din PR-urile de design (milestone-ul E).

## Ierarhia

`DESIGN.md` → design system → specificațiile ecranelor → mockup-uri → cod.

- **`DESIGN.md` câștigă** în orice conflict, până e actualizat explicit.
- **Design system-ul** definește fundațiile și componentele, cu toate stările lor. Un ecran nu inventează
  componente noi: o componentă nouă intră întâi în design system.
- **O specificație de ecran** compune componente, spune ce date arată și de unde vin, ce stări are, ce
  taste folosește, ce texte afișează și când e gata. Ea e contractul pentru PR-ul care construiește ecranul.
- **Mockup-ul ilustrează** specificația. Dacă diferă de specificație, specificația câștigă și mockup-ul
  se actualizează.
- **Codul** urmează specificația. `/ui-lab` și `/vfx-lab` arată rezultatul ca să fie aprobat vizual.

## De la idee la cod

1. O regulă sau un ecran nou începe în `DESIGN.md`, printr-un PR.
2. Componentele noi intră în design system: artefactul și `design-system/`.
3. Ecranul primește o specificație în `screens/` și o pagină în canvasul de mockup-uri.
4. Un issue din milestone-ul etapei descrie PR-ul; PR-ul îl închide cu „Closes #N”.
5. CI-ul verifică testele, documentul față de cod, contrastul și textele; Railway publică un preview.

## Convenții

- Documentația e în română, cu diacritice corecte; codul și comentariile sunt în engleză.
- Numele componentelor sunt cele din design system (`SpellCard`, `AbilitySlot`, `RuneChip`…), identice
  în documente, mockup-uri și cod.
- Fișierele din `screens/` au forma `NN-ecran.md`, în ordinea fluxului de ecrane.
- Orice mockup sau design arătat lui Vlad se arhivează în `design-archive/`, după regulile de acolo.
- O decizie de arhitectură înseamnă un fișier nou în `decisions/` (`NNNN-titlu.md`); o decizie de joc
  sau de design se trece în `DESIGN.md`.
