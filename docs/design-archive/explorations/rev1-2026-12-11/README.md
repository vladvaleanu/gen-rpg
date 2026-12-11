# Explorări vizuale — revizia 1 (11 decembrie 2026)

- **Artefact:** [„Arena de Cenușă — explorări vizuale”](https://claude.ai/artifact/YSzv9UcAZYgu5di63NQeY2), slug
  `feac95bc-5e8f-42b8-a5ee-e4d69c1fb623`, canvas din tipul Design
- **Versiunea artefactului la arhivare:** `1797021819-48ac`
- **Data:** 2026-12-11
- **Issue:** #41 (milestone E)
- **Stare:** aprobată de Vlad (PR #45, 11 dec 2026)
- **Direcția aleasă:** A · Geometric plat ca bază, cu lumina din C doar în momentele de magie și cerneala din B doar în Grimoar, în cercul de rune și la runele mari (Vlad, 11 dec 2026; în `docs/DESIGN.md`, „Direcția vizuală”)

Fișierele de aici sunt cele ale artefactului, exportate cu `read_file`, byte cu byte: 31 de panouri
(`*.dc.html`), `canvas.json` și copia tokenurilor design system-ului (`ds/arena-de-cenusa/tokens.json`,
din versiunea `1797019243-bda2` a artefactului „Arena de Cenușă — design system”). Ca toate paginile de
canvas, folosesc runtime-ul tipului (`support.js`, `<x-dc>`) și se văd în artefact, nu singure în browser.

## Ce s-a schimbat

Prima revizie. Canvasul explorează personajele, creaturile, efectele, animațiile, atacurile, obiectele și
arena în trei direcții, toate în stilul de acum (noapte, piatră, aur doar pe interfață, lumină doar din
magie):

| Direcția | Pe scurt |
| --- | --- |
| A · Geometric plat | Plăci geometrice cu trei tonuri, lumină doar în punctele magice. Continuarea mockup-ului de luptă. |
| B · Linie gravată | Contur și hașură, ca ilustrațiile dintr-un grimoar; magia rămâne culoare plină. |
| C · Siluetă și lumină | Siluete aproape negre, desenate de lumina de contur a vrăjilor; scena e mai întunecată. |

**Recomandarea din canvas:** A ca bază; lumina lui C doar în momentele de magie (contur aprins, pata de
lumină care merge cu vraja); cerneala lui B în Grimoar, în cercul de rune și la runele mari.

## Pagini

Paginile canvasului sunt grupuri de panouri de 1440 × 900; în fiecare, aceleași desene în direcțiile A, B și
C, cu o notă despre lizibilitate, PixiJS, regulile anti-slop și stilul de acum.

| Pagina | Fișier | Titlu în canvas | Ce arată |
| --- | --- | --- | --- |
| 1. Personaje | `Main.dc.html` | Personaje · A · Geometric plat | Magul de Cenușă și Cavalerul de Ger: portret, repaus, aruncare, lovit (recul 8 px, flash); portretele la 64 px |
| | `Personaje-B.dc.html` | Personaje · B · Linie gravată | la fel, în direcția B |
| | `Personaje-C.dc.html` | Personaje · C · Siluetă și lumină | la fel, în direcția C |
| 2. Creaturi | `Creaturi-A.dc.html`, `-B`, `-C` | Creaturi · A / B / C | Golemul de Obsidian (prototip, bot de test) și patru idei pentru PvE, după prototip: Strigoiul de cenușă, Salamandra de jar, Lupul de brumă, Corbul de ger |
| 3. Efecte | `Efecte-A.dc.html`, `-B`, `-C` | Efecte · forme și impacturi · A / B / C | Cele 6 forme în paleta focului și a gerului; cele 6 impacturi, cu runa care le cheamă |
| | `Stari-A.dc.html`, `-B`, `-C` | Efecte · stări · A / B / C | Arsură, Bazin, Încetinire, scut de foc, scut de gheață, Eschivă, Puls în așteptare: semnul pe țintă și chip-ul, plus testul fără culoare |
| 4. Animații | `Animatii-ritm.dc.html` | Animații · ritmul unei vrăji | Storyboard Minge de foc cu timpii din document, cronologia pe piste, cele 5 mișcări, ordinea fazelor |
| | `Animatii-ritual.dc.html` | Animații · ritualul incantației | Cele 4 momente ale ritualului și ramurile: risipire, respingere, ce vede adversarul, HUD |
| | `Bucla-A.dc.html` | Buclă vie · A · Minge de foc | Buclă CSS de 2,4 s (lansare, zbor, oprire 60 ms, impact, tremur 3 px, recul 7 px, cifra) și varianta cu mișcare redusă |
| | `Bucla-B.dc.html` | Buclă vie · B · Canalizarea și runele | Cercul gravat (un tur în 12 s), runele la 150 ms, numele literă cu literă; varianta cu mișcare redusă |
| | `Bucla-C.dc.html` | Buclă vie · C · Lovitură de gheață | Pata rece care merge cu lancea, conturul Magului aprins înainte de impact; varianta cu mișcare redusă |
| 5. Atacuri | `Atacuri-mag.dc.html` | Atacuri · abilitățile Magului | Fișe de cadre-cheie: Minge de foc, Scut de cenușă, Flacără lentă |
| | `Atacuri-cavaler.dc.html` | Atacuri · abilitățile Cavalerului | Lovitură de gheață, Zid de brumă, Lamă rece |
| | `Atacuri-exemple.dc.html` | Atacuri · exemplele din document | „Lance de foc care erupe în lavă”, „Ploaie de cioburi de gheață”, „Val de brumă care trece prin armură și îi amorțește mâinile” |
| | `Atacuri-pizza.dc.html` | Atacuri · pizza în flăcări | Pizza devine Sferă de jar: ce vede autorul, ce vede adversarul, cadrele |
| | `Atacuri-directii.dc.html` | Atacuri · aceeași vrajă în trei direcții | Cadrul de impact al lancei care erupe în lavă, în A, B și C |
| 6. Obiecte și rune | `Obiecte-rune.dc.html` | Obiecte · cele 14 rune | Formele, elementele și efectele, în romb, în cele trei direcții |
| | `Obiecte-stari.dc.html` | Obiecte · iconițele stărilor | Iconițele stărilor în A, B, C și fără culoare; chip-uri într-o placă de nume |
| | `Obiecte-grimoar.dc.html` | Obiecte · grimoarul și ornamentele | Grimoarul deschis și ornamentele de interfață (titlu de secțiune, separator, panou activ) |
| | `Obiecte-arme.dc.html` | Obiecte · toiag, sabie, manechin | Toiagul cu cristal de foc, sabia lată cu muchie de gheață, manechinul de antrenament |
| 7. Arena | `Arena-A.dc.html` | Arena · A · Cercul de piatră | Arena din mockup, curățată, cu zonele HUD marcate |
| | `Arena-B.dc.html` | Arena · B · Ruinele | Arc, coloane rupte, lună, în gravură |
| | `Arena-C.dc.html` | Arena · C · Platoul de cenușă | Platou negru, pietre luminate doar de braziere |
| 8. Direcții | `Directii-comparatie.dc.html` | Direcții · comparație | Cele trei direcții față în față, evaluare și ce schimbă fiecare în design system |
| | `Directii-recomandare.dc.html` | Direcții · recomandare | Recomandarea, schimbările în design system, întrebările pentru Vlad |
| — | `canvas.json` | — | Paginile, așezarea panourilor, titlurile, nota „Cum citești canvasul” |

## Propuneri care ating alte documente

Nimic din această revizie nu schimbă `DESIGN.md` sau design system-ul. Dacă direcția aleasă le păstrează,
merită discutate:

1. Tivul auriu al robei Magului din mockup devine violet stins, iar inelul punctat al arenei trece din aur în
   `border-strong`: aurul rămâne doar pe interfață.
2. Scutul de foc și scutul de gheață primesc iconițe diferite (flacără, respectiv fațete în scut), pentru că
   interacțiunile lor diferă.
3. Tokenuri de scenă (robă, armură, piatră), separate de cele de interfață; pentru recomandare, și tokenuri de
   lumină (contur pe element, pata de pe sol).
4. Creaturile pentru PvE rămân în foc și ger până când `DESIGN.md` fixează paletele pentru umbră și natură.

## Întrebări pentru Vlad

1. Care e baza: A, B, C sau combinația recomandată?
2. Cât de întunecată vrei scena: ca mockup-ul (A) sau neagră, cu lumina doar din vrăji (C)?
3. Grimoarul și runele mari în linie gravată (B), chiar dacă scena rămâne geometrică?
4. Scutul de foc și scutul de gheață primesc iconițe diferite?
5. Tivul auriu al robei devine violet stins, ca aurul să rămână doar pe interfață?
6. Creaturile pentru PvE rămân în foc și ger până se hotărăsc paletele pentru umbră și natură?

## Capturi

`captures/` are câte un PNG de 1440 × 900 pentru fiecare panou, cu numele fișierului panoului. Sunt făcute cu
Edge fără interfață, din același marcaj randat ca HTML simplu (fără runtime-ul canvasului; fonturile de pe
Google Fonts). Buclele vii apar într-un moment oarecare al animației. Între capturi și fișierele de aici,
singura diferență de marcaj e la cele trei panouri Personaje: două filtre SVG nefolosite (`xB4`, `xB10`)
există doar în versiunea capturată.

## Generatorul

Panourile au fost scrise de un generator în JavaScript (Node), păstrat în `generator/` ca să poată fi refăcute
sau extinse: `lib.mjs` (paleta, umbrirea pe direcții, cadrul panourilor), `figures.mjs` (personaje,
creaturi), `vfx.mjs` (forme, impacturi, stări, rune), câte un fișier pe pagină și `build.mjs`, care scrie
`project/*.dc.html` și `canvas.json` în `../canvas` față de folderul generatorului. `shot.mjs` face
capturile. Fișierele din arhivă rămân sursa; generatorul doar le explică.
