# Explorări vizuale — revizia 2 (11 decembrie 2026)

- **Artefact:** [„Arena de Cenușă — explorări vizuale”](https://claude.ai/artifact/YSzv9UcAZYgu5di63NQeY2), slug
  `feac95bc-5e8f-42b8-a5ee-e4d69c1fb623`, canvas din tipul Design
- **Versiunea artefactului la arhivare:** `1797023343-8c9a`
- **Data:** 2026-12-11
- **Issue:** #41 (milestone E)
- **Stare:** aprobată de Vlad (PR #50, 11 dec 2026)
- **Direcția aleasă:** tribunele cu aspectul „Treptele cercului”, construite ca „Zidul de umbre”; reacția publicului din schimbarea favoarei; salutul „Spre tribune”, cu răspunsul celui învins în picioare; Cavalerul din 10 piese (Vlad, 11 dec 2026; în `docs/DESIGN.md`, „Publicul arenei”)

Fișierele de aici sunt cele ale artefactului, exportate cu `read_file`, byte cu byte: 41 de panouri
(`*.dc.html`), `canvas.json` și copia tokenurilor design system-ului (`ds/arena-de-cenusa/tokens.json`, din
versiunea `1797023203-4ce5` a artefactului „Arena de Cenușă — design system”). Cele 31 de panouri din revizia
1 sunt identice, byte cu byte, cu cele din [`../rev1-2026-12-11/`](../rev1-2026-12-11/); revizia 2 adaugă 10.

## Ce s-a schimbat față de revizia 1

Revizia 1 a fost aprobată: Vlad a ales direcția A · Geometric plat ca bază, cu lumina din C doar în momentele
de magie și cerneala din B doar în Grimoar, în cercul de rune și la runele mari (`docs/DESIGN.md`, „Direcția
vizuală”). Revizia 2 explorează, în această direcție, cele trei teme rămase deschise:

- **Pagina 9, Publicul arenei:** trei variante de tribune, luminate doar de magia duelului, și cele patru
  reacții ale publicului, legate de favoare (`docs/DESIGN.md`, „Publicul arenei”).
- **Pagina 10, Salutul de final:** trei rituri după victorie, fără violență, pentru Mag și pentru Cavaler ca
  învingători, cu gestul celui învins, și salutul recomandat ca buclă vie.
- **Pagina 11, Cavalerul, din piese:** scheletul cut-out al Cavalerului (10 piese, pivoturi, ierarhie, poze) și
  o buclă în care piesele Cavalerului și ale Magului se rotesc în jurul pivoturilor.
- **Note noi în canvas:** pe pagina 8, direcția aleasă; pe pagina 9, ce conține revizia 2. Canvasul se deschide
  acum pe pagina 9.
- **Tokenurile design system-ului** din canvas au fost reîmprospătate (versiunea `1797023203-4ce5`).

Nicio pagină nu a fost înlocuită, deci canvasul nu are încă o secțiune „Arhivă”.

Toate personajele din paginile noi sunt desenate din scheletul cut-out (`generator/rig.mjs`): același desen ca
în direcția A, compus din piese cu pivot, ca în schița Magului din canvasul de propuneri.

## Pagini noi

| Pagina | Fișier | Titlu în canvas | Ce arată |
| --- | --- | --- | --- |
| 9. Publicul arenei | `Public-1.dc.html` | Publicul · 1 · Treptele cercului | Tribune în trepte, în arc, cu aproape 250 de spectatori în glugi; se aprind doar rândurile de lângă vrajă |
| | `Public-2.dc.html` | Publicul · 2 · Balcoanele de piatră | Zid cu șase arcade, câte un grup mic de spectatori în fiecare |
| | `Public-3.dc.html` | Publicul · 3 · Zidul de umbre | Publicul ca umbre pe zid; se vede doar conturul aprins de vrajă |
| | `Public-reactii.dc.html` | Publicul · reacțiile | Liniște, murmur, ovație, se ridică: bucle vii, varianta pentru mișcare redusă, legătura cu favoarea și replici-exemplu ale crainicului |
| 10. Salutul de final | `Salut-1.dc.html` | Salutul · 1 · Spre tribune | Învingătorul ridică arma spre public; cel învins îngenunchează lângă arma lui |
| | `Salut-2.dc.html` | Salutul · 2 · Plecăciunea | Învingătorul se înclină spre adversar; cel învins răspunde în picioare, cu mâna sau sabia la piept |
| | `Salut-3.dc.html` | Salutul · 3 · Stingerea | Învingătorul își stinge magia, cel învins își coboară arma; rămân doar ochii |
| | `Salut-viu.dc.html` | Salutul · recomandat, buclă vie | Varianta 1 pentru învingător și gestul din varianta 2 pentru cel învins, în 4 s, cu varianta pentru mișcare redusă |
| 11. Cavalerul, din piese | `Cutout-cavaler.dc.html` | Cut-out · Cavalerul, din piese | Cele 10 piese cu pivoturi, ierarhia, cinci poze: repaus, aruncare, lovit, îngenunchere, salut |
| | `Cutout-miscare.dc.html` | Cut-out · piesele în mișcare | Buclă de 4,8 s în care piesele se rotesc (repaus, aruncare, lovit), Magul cu cele 4 piese ale lui, comparația 10 piese / 6 piese |

## Recomandările

1. **Tribunele:** aspectul variantei 1 (treptele cercului), construit ca varianta 3: fiecare rând e o singură
   siluetă, adică o singură textură în PixiJS, iar lumina vrăjii aprinde doar conturul și rândurile apropiate.
   Așa publicul umple arena fără să coste mai mult de câteva apeluri de desen.
2. **Reacțiile:** o reacție pe tură, după rezolvare, din schimbarea favoarei: 0 = liniște, −1 = murmur,
   +1 = ovație, +2 într-o tură sau 5 / 5 = publicul se ridică. Reacția mută rânduri întregi, nu spectatori.
3. **Salutul:** învingătorul ridică arma spre tribune (varianta 1); cel învins răspunde în picioare, cu mâna sau
   sabia la piept (gestul din varianta 2), nu în genunchi: în PvP, cel care pierde e un om real.
4. **Cavalerul:** 10 piese, cu genunchi, ca să poată îngenunchea și să se aplece din trunchi. Varianta cu 6
   piese (picioare rigide) e mai simplă, dar pierde îngenuncherea.

## Întrebări pentru Vlad

1. Tribunele: 1, 2, 3 sau recomandarea (aspectul lui 1, construit ca 3)?
2. Corespondența dintre favoare și reacții (liniște, murmur, ovație, se ridică) e cea potrivită?
3. Salutul: combinația recomandată sau una dintre cele trei variante întregi?
4. Cavalerul cu 10 piese (cu genunchi) sau cu 6?
5. Spectatorii din primele rânduri au un oval întunecat în glugă; îl păstrăm sau rămân doar siluete?

## Capturi

`captures/` are câte un PNG de 1440 × 900 pentru fiecare dintre cele 10 panouri noi, cu numele fișierului
panoului; capturile panourilor vechi sunt în revizia 1. Sunt făcute cu Edge fără interfață, din același marcaj
randat ca HTML simplu, fără runtime-ul canvasului. Buclele vii apar într-un moment oarecare al animației.

## Generatorul

`generator/` are generatorul complet, în forma de la această revizie. Noi sunt `rig.mjs` (scheletul cut-out al
Magului și al Cavalerului, cu pozele), `crowd.mjs` (spectatorii și lumina lor), `p9-public.mjs`, `p10-salut.mjs`
și `p11-cutout.mjs`. `lib.mjs` folosește acum `border-strong` `#6F5D99`, deci paginile 1–8 refăcute cu el ar
ieși ușor diferit de cele publicate; pentru ele, sursa rămâne revizia 1. Fișierele din arhivă rămân sursa;
generatorul doar le explică.
