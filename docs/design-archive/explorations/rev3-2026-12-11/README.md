# Explorări vizuale — revizia 3 (11 decembrie 2026)

- **Artefact:** [„Arena de Cenușă — explorări vizuale”](https://claude.ai/artifact/YSzv9UcAZYgu5di63NQeY2), slug
  `feac95bc-5e8f-42b8-a5ee-e4d69c1fb623`, canvas din tipul Design
- **Versiunea artefactului la arhivare:** `1797024941-1fe9`
- **Data:** 2026-12-11
- **Issue:** #56
- **Stare:** aprobată de Vlad (11 dec 2026)
- **Direcția aleasă:** nivelul 2, ilustrat; mărimea din luptă rămâne (pizza în zbor, aproape 80 px lățime pe
  ecranul de 1440); restul după recomandări: primul set de zece obiecte rămâne așa, bolovanul, oala și butucul
  pot fi și Puls; flăcările rămân în sus cât obiectul se rotește, gheața se rotește cu el; cardul vrăjii arată
  miniatura obiectului; obiectul adus pe loc are marcajul „nou în arenă”, iar sfera de foc e forma de rezervă
  (Vlad, 11 dec 2026). Se trec în `docs/DESIGN.md`, „Recuzita”.

Fișierele de aici sunt cele ale artefactului la versiunea de mai sus: 47 de panouri (`*.dc.html`), `canvas.json`
și copia tokenurilor design system-ului (`ds/arena-de-cenusa/tokens.json`). Cele 6 panouri noi și `canvas.json`
sunt exportate cu `read_file`, byte cu byte. Celelalte 41 de panouri și tokenurile sunt neschimbate din
revizia 2 (aceleași sha256 în artefact) și sunt copiate din [`../rev2-2026-12-11/`](../rev2-2026-12-11/).

## Ce s-a schimbat față de revizia 2

Revizia 2 a fost aprobată. Vlad a hotărât apoi ca obiectele aruncate să se vadă (`docs/DESIGN.md` revizia 6,
„Recuzita”; `docs/decisions/0005-recuzita.md`). Revizia 3 adaugă patru pagini despre recuzită, toate în
direcția aleasă:

- **Pagina 12, Recuzita · stil:** pizza în trei niveluri de detaliu (plat, ilustrat, detaliat), la 256, 96 și
  48 px și la mărimea din luptă, cu nota despre lizibilitate, PixiJS și potrivirea cu direcția A.
- **Pagina 13, Recuzita · primul set:** cele zece obiecte, în nivelul recomandat: pizza, bolovan, pâine,
  carte, cană, scaun, pește, oală, potcoavă, butuc. Fiecare are desenul de bază, varianta în flăcări, varianta
  înghețată (elementul pus procedural peste desen) și trei cadre de zbor.
- **Pagina 14, Recuzita · în luptă:** ecranul de luptă din mockup-urile rev3 (HUD-ul din `Lupta-rezolvare`),
  cu tribunele, în care Magul aruncă o pizza în flăcări spre Cavaler: lansare, zbor, impact. Al doilea panou e
  aceeași aruncare ca buclă vie de 2,4 s, cu varianta pentru mișcare redusă.
- **Pagina 15, Recuzita · obiect nou:** un obiect adus pe loc (ceainicul) lângă unul din recuzită (pizza),
  forma de rezervă, șablonul de stil, ce se întâmplă în timpul ritualului și stările din cardul vrăjii.
- **Canvasul se deschide pe pagina 14**; pe pagina 12 e o notă cu ce conține revizia 3.

Nicio pagină nu a fost înlocuită, deci canvasul nu are încă o secțiune „Arhivă”.

Toate desenele sunt vectoriale, făcute de mână, inclusiv ceainicul: el arată ținta de stil pentru obiectele
aduse pe loc, nu un rezultat adus pe loc.

## Panouri noi

| Pagina | Fișier | Titlu în canvas | Ce arată |
| --- | --- | --- | --- |
| 12. Recuzita · stil | `Recuzita-stil.dc.html` | Recuzita · stil · trei niveluri de detaliu | Nivelul 1 plat, 2 ilustrat (recomandat), 3 detaliat, la patru mărimi |
| 13. Recuzita · primul set | `Recuzita-set-1.dc.html` | Recuzita · primul set · 1 / 2 | Pizza, bolovan, pâine, carte, cană: desen, în flăcări, înghețat, trei cadre de zbor; sinonime și forme |
| | `Recuzita-set-2.dc.html` | Recuzita · primul set · 2 / 2 | Scaun, pește, oală, potcoavă, butuc, la fel |
| 14. Recuzita · în luptă | `Recuzita-lupta.dc.html` | Recuzita · în luptă · pizza în flăcări | Ecranul de luptă cu pizza în flăcări: lansare, zbor, impact, cu cardul vrăjii „Pizza în flăcări” |
| | `Recuzita-lupta-bucla.dc.html` | Recuzita · în luptă · buclă vie | Aceeași aruncare, animată: pizza se rotește, flăcările rămân în sus, inel de șoc, −20 |
| 15. Recuzita · obiect nou | `Recuzita-obiect-nou.dc.html` | Recuzita · obiect nou și forma de rezervă | Ceainicul adus în arenă lângă pizza, sfera de foc ca formă de rezervă, șablonul de stil, stările cardului |

## Recomandarea

**Nivelul 2, ilustrat.** Pizza se recunoaște la 80 px, în zbor și în flăcări; are același contur și aceleași
plane ca personajele, plus volum și textură, deci e mai realistă fără să pară din alt joc. Ca sprite, o
textură de 256 px (WebP de 10–15 KB) pe obiect, într-un atlas comun; elementul (flăcări, brumă, cristale) se
desenează separat, deasupra, și se rotește doar gheața, nu și flăcările.

## Întrebări pentru Vlad

1. Nivelul de detaliu: 1, 2 (recomandat) sau 3?
2. Pizza în zbor are aproape 80 px lățime pe ecranul de 1440 (pagina 14). E bine sau o vrei mai mare?
3. Primul set: cele zece obiecte rămân așa? Bolovanul, oala și butucul pot fi și Puls (cad din cer).
4. Flăcările rămân mereu în sus cât obiectul se rotește, iar gheața se rotește odată cu el: așa?
5. Cardul vrăjii arată obiectul, cu miniatura lui („Pizza · recuzită”): da?
6. Pentru obiectul adus pe loc: marcajul „nou în arenă” în card și sfera de foc ca formă de rezervă sunt bune?

## Capturi

`captures/` are câte un PNG de 1440 × 900 pentru fiecare dintre cele 6 panouri noi, cu numele fișierului
panoului; capturile panourilor vechi sunt în reviziile 1 și 2. Sunt făcute cu Edge fără interfață, din același
marcaj randat ca HTML simplu, fără runtime-ul canvasului. Bucla vie apare într-un moment oarecare.

## Generatorul

`generator/` are generatorul complet, în forma de la această revizie. Noi sunt `props.mjs` (desenele recuzitei,
elementul procedural, flăcările care rămân în sus) și `p12-recuzita.mjs` (cele patru pagini). Panourile din
pagina 14 refolosesc HUD-ul din `docs/design-archive/mockups/rev3-2026-12-11/Lupta-rezolvare.dc.html`, citit
din repo la construire. Fișierele din arhivă rămân sursa; generatorul doar le explică.
