# Arena de Cenușă — document de design (prototip)

Dec 11, 2026 · @Vlad

## Cum se folosește documentul

Acesta e documentul-sursă pentru prototipul **Arena de Cenușă**: un joc PvP 1v1, pe ture, în stil dark fantasy, în care jucătorii își scriu vrăjile în cuvinte, iar sistemul le transformă în mecanici echilibrate. Orice sesiune nouă de Claude Code pornește de aici și nu are nevoie de alt context.

- **Regula de prioritate:** dacă documentul și codul se contrazic, documentul câștigă până e actualizat explicit. Deciziile noi se trec aici, în secțiunea potrivită, nu doar în chat.
- **Ce e fix:** principiile, regulile de luptă, catalogul de rune, arhitectura. Se schimbă doar cu acordul lui Vlad.
- **Ce e ajustabil:** valorile numerice (damage, costuri, HP) sunt punct de plecare. Se reglează după simulatorul de echilibru, nu după impresie.
- **Mockup-urile vizuale** sunt pe canvasul [Mockup joc atacuri AI](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss): ecranul de luptă (referința de stil), Grimoarul și Bazarul. Unde mockup-ul și documentul diferă, documentul e mai nou. Sunt depășite în mockup: textele „Analizează”, „AI-ul analizează”, „Rafinează” și „Re-roll vizual”, creditele, runele cu niveluri („Erupție mare”) și descrierile de atmosferă scrise liber.
- **Limba:** interfața jocului e în română. Codul, comentariile și numele de fișiere sunt în engleză.
- **Harta documentației** e în `docs/README.md`: ce se află unde, care e sursa de adevăr pe fiecare subiect și ierarhia DESIGN.md → design system → specificațiile ecranelor → mockup-uri → cod.
- **Revizia 28 (12 dec 2026):** scena (etapa 7, PR 7.1): PixiJS 8, încadrarea, culorile din tokenuri, luna la mijloc, stâlpii fără foc, ritmul fără GSAP.
- **Revizia 27 (12 dec 2026):** biblioteca VFX (etapa 7, PR 7.2): lista de forme ca ieșire a straturilor, feliile de zbor pe mișcare, hit-stop-ul, Rafala, Pulsul, Eschiva, scuturile, lumina, bugetul.
- **Revizia 26 (12 dec 2026):** Grimoarul (etapa 6, PR 6.4): descifrarea fără păstrare, refuzul vrăjii deja păstrate; un jucător care revine vede pagina de bun venit cu meniul (decizia lui Vlad).
- **Revizia 25 (12 dec 2026):** ecranele clientului (etapa 6, PR 6.3): intrare, clasă, lobby, pregătire, cadrul luptei, rezultat; meniul de pe pagina principală; mesajul `seat` și `sessionId` în starea publică; serverul publică sfârșitul pregătirii.
- **Revizia 24 (12 dec 2026):** clientul (etapa 6, PR 6.1): Vite + Svelte 5, servit de server la `/`; galeria de design se mută la `/design`; fonturile servite de noi.
- **Revizia 23 (12 dec 2026):** meciul fără interfață (etapa 5, PR 5.4): doi clienți joacă un meci complet, cu improvizații, în CI și contra oricărui server (`pnpm headless`).
- **Revizia 22 (12 dec 2026):** reconectarea, abandonul, codurile de cameră și limitele pe mesaje (etapa 5, PR 5.3); motivul de final `forfeit`.
- **Revizia 21 (12 dec 2026):** persistența (etapa 5, PR 5.2): SQLite prin `node:sqlite` și Drizzle, jucători anonimi cu token, vrăjile de start, API-ul pentru Grimoar, cache-ul de interpretări, jurnalele meciurilor, telemetria, volumul Railway.
- **Revizia 20 (12 dec 2026):** camera Colyseus (etapa 5, PR 5.1): mașina de stări, timpii camerei, mesajul `choice.refused`, starea publică; Colyseus pe același port cu restul serverului.
- **Revizia 19 (12 dec 2026):** setul de 50 de descrieri de test (etapa 4, PR 4.2, `pnpm eval`); cuvinte noi în lexicon (lexicon v3).
- **Revizia 18 (12 dec 2026):** terenul de joc (etapa 3, PR 3.8): modul local la `/teren`, pe server, cu `MockInterpreter` și Golemul ca adversar de test.
- **Revizia 17 (12 dec 2026):** interpretorul (etapa 4, PR 4.1): pachetul `packages/interpreter`, `MockInterpreter` pe cuvintele lexiconului, cuvinte noi în lexicon (lexicon v2), cuvintele de respingere ale mock-ului.
- **Revizia 16 (12 dec 2026):** echilibrul după dueluri (PR 3.7, decizia lui Vlad): HP-ul Magului 100 → 70, al Cavalerului 130 → 90, ca meciurile să dureze 5–7 ture; Lama rece rămâne Val + Ger + Străpungere; pragul duelurilor oprește CI-ul. Catalogul trece la echilibru v2.
- **Revizia 15 (12 dec 2026):** duelurile simulate în raportul de echilibru; egalul contează pe jumătate în scorul claselor (etapa 3, PR 3.6).
- **Revizia 14 (12 dec 2026):** Golemul de Obsidian (element, abilități) și strategiile de joc pentru dueluri (etapa 3, PR 3.5).
- **Revizia 13 (12 dec 2026):** testele pe proprietăți ale motorului (etapa 3, PR 3.4).
- **Revizia 12 (12 dec 2026):** jurnalul meciului (pornire + intrări) și testele golden (etapa 3, PR 3.3).
- **Revizia 11 (12 dec 2026):** precizări din motor (PR 3.2): HP-ul se verifică după întreaga fază de atac; scutul pierde doar cât a absorbit; reîncărcarea începe după tura aruncării; limitele favoarei și a treia aruncare stau în catalog.
- **Revizia 10 (12 dec 2026):** trei clarificări pentru motor: Eschiva anulează doar loviturile directe; la 0 HP în faza de atac meciul se oprește (rămâne doar favoarea turei); improvizația aduce favoare doar la prima aruncare.
- **Revizia 9 (12 dec 2026):** evenimentele turei, starea meciului și meciul reluabil (etapa 3, PR 3.1; vezi `docs/decisions/0007-meci-reluabil.md`).
- **Revizia 8 (11 dec 2026):** stilul recuzitei, ales din explorările vizuale rev3: nivelul ilustrat, mărimea din luptă, primul set de zece obiecte, rotația elementului, miniatura din cardul vrăjii.
- **Revizia 7 (11 dec 2026):** animațiile (GSAP, personaje din piese animate din cod, particule și filtre PixiJS) și Discordul ca țintă după prototip (vezi `docs/decisions/0006-animatii-discord.md`).
- **Revizia 6 (11 dec 2026):** recuzita: obiectele descrise de jucător se văd pe ecran, din biblioteca desenată sau aduse pe loc contra credite; creditele și panoul de admin intră în prototip (vezi `docs/decisions/0005-recuzita.md`).
- **Revizia 5 (11 dec 2026):** publicul arenei complet (tribunele, reacțiile, salutul de final, favoarea în protocol), regulile crainicului, modul local, Cavalerul din 10 piese.
- **Revizia 4 (11 dec 2026):** direcția vizuală (A, geometric plat, cu lumina lui C și cerneala lui B), publicul arenei (favoarea și crainicul), animația cut-out, modul local, `border-strong` mai deschis, confirmarea finală a turei.
- **Revizia 3 (11 dec 2026):** găzduirea trece de pe serverul de acasă pe Railway (vezi `docs/decisions/0003-railway.md`).
- **Revizia 2 (11 dec 2026):** catalog reechilibrat (mană = putere ÷ 20), interpretare ancorată în textul jucătorului, reguli de rezolvare complete, validare, categorii de respingere, reguli de nume pentru română și reguli pentru obiectele din afara lumii.

## Viziune și principii

Jucătorul simte că inventează magie pe loc, iar adversarul simte că lupta e corectă. Tot designul servește aceste două senzații.

1. **Creativitatea e liberă, puterea e fixă.** Descrierea poate fi oricât de imaginativă. Mecanica rezultată intră mereu în același buget de putere, compusă din rune predefinite.
2. **Magia, nu tehnologia.** Jucătorul nu vede niciodată cuvintele „AI”, „generare”, „model” sau „prompt”. Vede un grimoar care descifrează o incantație (vezi Incantația).
3. **Nimic nu arată sau nu se simte a AI slop.** Fiecare text, imagine și efect vizibil trece prin reguli scrise de oameni (vezi Reguli anti-slop).
4. **Determinism.** Aceleași acțiuni dau același rezultat. Fără noroc în luptă. Aceeași descriere dă aceeași mecanică.
5. **Serverul are autoritate.** Clientul trimite doar intenții. Toată logica de luptă și toată generarea rulează pe server.
6. **Performanță ca obiectiv.** Lupta merge fluid la 60 fps pe un laptop obișnuit. Efectele sunt procedurale, fără texturi grele.
7. **Prototip mic, dar lucrat bine.** Puține funcții, fiecare terminată: UI curat, arhitectură care crește fără rescriere, teste pe partea critică.
8. **Dark fantasy elegant, fără kitsch.** Atmosferă prin lumină, culoare și ritm, nu prin rame aurii, particule în exces sau pop-up-uri.

## Scope prototip

Prototipul e un meci PvP 1v1 jucabil prin link de invitație, cu vrăji scrise în timpul luptei. Restul vine după.

| Inclus în prototip | Exclus (după prototip) |
| --- | --- |
| PvP 1v1 prin link sau cod de cameră | Matchmaking, clasament |
| Două clase: Mag de Cenușă, Cavaler de Ger | Alte clase, monștri jucabili |
| Vrăji scrise în meci (Improvizație) | Bazarul, economia |
| Recuzita: obiectele descrise se văd, din biblioteca desenată sau aduse pe loc contra credite | Cumpărarea creditelor cu bani |
| Credite acordate din panoul de admin; panou de admin minimal (credite, obiectele noi) | Plăți, abonamente |
| Grimoar minimal: creezi, testezi pe manechin, salvezi | Conturi, autentificare, progres pe nivele |
| Rezultat de meci + salvarea unei improvizații | Tutorial complet, misiuni zilnice |
| Bot de test (Golem de Obsidian), doar pentru dezvoltare | Mod PvE pentru jucători |
| Mod local: doi jucători pe același calculator, pentru terenul de joc și playtesturi | Turnee locale, mai mult de doi jucători |
| Desktop, minimum 1280 px | Mobil |
| Salvare locală per jucător (nume + grimoar) în baza de date a serverului | Sincronizare între dispozitive |

**Criteriul de reușită:** doi oameni pe calculatoare diferite joacă un meci complet de 5–7 ture, fiecare aruncă cel puțin o vrajă scrisă de el, și niciunul nu observă că în spate lucrează un model de limbaj.

## Sistemul de luptă

Lupta e 1v1, pe ture cu alegere simultană, fără poziții și fără noroc. Un meci durează țintit 5–7 ture.

### Tura

1. **Alegere (30 s).** Ambii jucători aleg simultan o acțiune: o abilitate de clasă, o vrajă din Grimoar, Improvizația (vrajă scrisă acum) sau Pas (nu faci nimic, păstrezi mana). Alegerile sunt ascunse până la rezolvare. Confirmarea cu Space e finală: după ea alegerea nu se mai schimbă, iar adversarul vede doar „a ales”.
2. **Rezolvare, în trei faze fixe:**
   1. **Apărare:** scuturile și eschivele se aplică primele. Un scut de gheață stinge arsura purtătorului.
   2. **Atac:** întâi lovesc Pulsurile aruncate în tura trecută, apoi ambele vrăji noi, simultan. Dacă ambii ajung la 0 HP, meciul e egal.
   3. **Final de tură:** efectele în timp (arsură, bazin), apoi scăderea duratelor și a reîncărcărilor, apoi regenerarea manei.
3. **Prezentare.** Clientul animă rezultatul (2–3 s). Serverul a calculat deja tot; animația doar arată.

### Resurse

| Parametru | Valoare |
| --- | --- |
| Mană la început | 4 |
| Regenerare pe tură | +3 |
| Mană maximă | 10 |
| Cost vrajă | putere ÷ 20, rotunjit în sus (2–5 mană) |
| HP Mag de Cenușă | 70 |
| HP Cavaler de Ger | 90 |
| HP Golem de Obsidian (bot de test) | 150 |
| Favoarea publicului | 0–5, ±1 pe eveniment, −1 la a 3-a aruncare a aceleiași vrăji (doar cosmetică) |
| Timp de alegere | 30 s pe tură |
| Timp de incantație (generare) | până la 10 s, separat de cele 30 s |

### Reguli de bază

- **Pas automat:** dacă timpul expiră fără alegere, jucătorul trece tura.
- **Fără noroc:** nu există șansă de critic sau ratare. Toate efectele sunt deterministe.
- **Reîncărcare:** o vrajă folosită nu mai poate fi aruncată un număr de ture (din catalog: 1 pentru cost 2, 2 pentru cost 3–5), numărate după tura în care ai aruncat-o.
- **Efectele nu se cumulează la infinit:** aceeași stare aplicată din nou reîmprospătează durata, nu dublează valoarea.
- **Interacțiuni între elemente (doar două, ambele decizii):** *gheața stinge focul*: un scut de gheață primit stinge arsura de pe purtător; *focul sparge gheața*: o vrajă cu Explozie distruge scutul de gheață al țintei înainte de impact.
- **Victorie:** adversarul ajunge la 0 HP. După tura 12, câștigă cine are procentul de HP mai mare; la procent egal, meciul e egal.

### Reguli de rezolvare

Detaliile care fac rezolvarea deterministă. Motorul le implementează exact așa.

- **Numere întregi.** Toate valorile din catalog sunt întregi. Singura împărțire (scutul luat pe jumătate de Val) se rotunjește în jos. Un scut pierde doar cât a absorbit.
- **Ținta efectelor.** Scutul Orbitei, Scutul și Eschiva sunt pe tine; toate celelalte, pe adversar.
- **Scutul.** Un singur scut pe personaj. Orbita și Scutul din aceeași vrajă se adună (10 + 15 = 25). Un scut nou păstrează valoarea mai mare dintre cel rămas și cel nou și reîmprospătează durata. Orice scut ține până la finalul turei următoare și oprește doar loviturile directe; arsura și bazinul trec prin el.
- **Ordinea în faza de atac.** Întâi Pulsurile din tura trecută, apoi vrăjile noi, simultan. Un Puls în așteptare se vede pe personajul care l-a aruncat. Toate atacurile fazei lovesc, iar HP-ul se verifică abia la finalul ei: un Puls care te aduce la 0 nu-ți oprește vraja aruncată în aceeași tură.
- **Lovituri.** Fiecare formă dă o lovitură directă. Rafala adaugă o a doua lovitură, separată: scutul o absoarbe separat, Străpungerea se aplică și ei, Explozia doar primei.
- **Eschiva** anulează toate loviturile primei vrăji care te atinge în tura asta (un Puls în așteptare e primul). Anulează doar loviturile directe: Arsura, Bazinul și Încetinirea acelei vrăji trec.
- **Efecte în timp.** Arsura și Bazinul lovesc prima dată la finalul turei în care au fost aplicate. Pot fi active amândouă; fiecare, aplicată din nou, își reîmprospătează durata.
- **Încetinirea** scade cel mult 1 mană pe regenerare.
- **Fără efecte duble.** Un efect apare cel mult o dată într-o vrajă.
- **Meciul se oprește la 0 HP.** Dacă cineva ajunge la 0 HP în faza de atac, faza finală nu mai rulează (fără arsură, bazin, regenerare); se calculează doar favoarea turei, apoi meciul se termină. Dacă ajunge la 0 HP din arsură sau bazin, meciul se termină la finalul turei. În ambele cazuri, dacă amândoi ajung la 0 HP, meciul e egal.
- **Slotul de Improvizație.** O improvizație nouă o înlocuiește pe cea din slot și poate fi aruncată imediat; reîncărcarea vrăjii vechi nu se transferă.

### Publicul arenei

Arena are public. Publicul nu schimbă rezultatul luptei: răsplătește creativitatea, adică exact ce face jocul unic.

- **Favoarea:** fiecare jucător are o favoare între 0 și 5; meciul începe de la 0.
- **Crește cu 1** când arunci prima oară o improvizație nouă, când arunci prima oară în meci o vrajă (abilitate sau vrajă din Grimoar) și când vraja ta declanșează o interacțiune între elemente (gheața stinge focul, focul sparge gheața). Aceeași vrajă poate aduce mai multe puncte în aceeași tură.
- **Scade cu 1** când arunci a treia oară în meci aceeași vrajă, improvizațiile incluse. Pas nu schimbă favoarea.
- **În prototip, răsplata e doar cosmetică:** reacția publicului după tură, ovațiile, titlul „Favoritul mulțimii” pe ecranul de rezultat la 5 / 5. Un bonus de mecanică intră doar dacă îl confirmă duelurile simulate și Vlad.
- **E deterministă:** motorul calculează favoarea și o trimite în evenimentele turei (`favor`: jucătorul, schimbarea, motivul: `improvisation`, `newSpell`, `interaction`, `repeat`); clientul doar o arată. Starea publică ține favoarea fiecărui jucător, ca să se vadă și după reconectare.
- **Rezultatul** arată favoarea finală și, pe surse, câte evenimente au fost și cât au adus. Suma poate trece de 5, pentru că favoarea se oprește la 0 și la 5 la fiecare pas.
- **Crainicul arenei** citește jurnalul turei: o replică scurtă, scrisă de mână, din șabloane pe tip de eveniment, la persoana a treia, fără exclamații. Îi numește pe luptători după clasă („Magul”, „Cavalerul”) și scrie numele vrăjii ca nume propriu, fără articol, ca acordul să iasă mereu corect („Cavalerul ridică Zid de brumă. Scutul ține 25.”). Cifrele exacte rămân lângă replică.
- **Tribunele** arată ca varianta „Treptele cercului” din explorări și sunt construite ca „Zidul de umbre”: un rând de tribună e o singură siluetă repetată, deci o singură textură. Lumina vine doar din magia duelului.
- **Reacția publicului** urmează schimbarea favoarei din tura respectivă: 0 = liniște, −1 = murmur, +1 = ovație, +2 sau atingerea lui 5 / 5 = publicul se ridică. Sub `prefers-reduced-motion` rămân doar sunetul și textul.
- **Salutul de final,** fără violență: învingătorul salută tribunele; cel învins răspunde în picioare, cu mâna sau cu sabia la piept. Referința: `docs/design-archive/explorations/rev2-2026-12-11/`.

### Evenimentele turei

Motorul întoarce, pentru fiecare tură, starea nouă și lista ordonată a evenimentelor. Serverul le trimite în `turn.resolved`; clientul le animă exact în ordinea primită, fără să calculeze nimic, iar crainicul și HUD-ul le citesc. Tipurile stau în `packages/engine/src/events.ts`.

| Eveniment | Fază | Ce spune |
| --- | --- | --- |
| `cast` | dezvăluire | vraja aleasă: jucătorul, slotul, numele, runele și aspectul; mana plătită și cea rămasă |
| `pass` | dezvăluire | jucătorul trece; dacă a expirat timpul |
| `shieldApplied` | apărare | scut pe cel care aruncă: valoarea după regula „rămâne cel mai mare”, dacă e de gheață, câte ture mai ține |
| `dodgeReady` | apărare | Eschiva e pregătită pentru tura asta |
| `pulsePending` | atac | un Puls aruncat acum: așteaptă pe cel care l-a aruncat și lovește tura următoare |
| `dodged` | atac | Eschiva anulează loviturile directe ale primei vrăji care ajunge la jucător; efectele ei pe țintă trec |
| `hit` | atac | o lovitură directă: valoarea, cât a absorbit scutul, cât a ajuns la HP, dacă a străpuns, HP-ul și scutul rămase |
| `statusApplied` | atac | Arsură sau Bazin aplicat ori reîmprospătat: damage pe tură, ture rămase |
| `slowApplied` | atac | Încetinire: câtă mană pierde ținta la următoarea regenerare |
| `shieldEnded` | atac, final | scutul dispare: spart de Explozie înainte de impact, consumat sau expirat |
| `statusTick` | final | Arsura sau Bazinul lovește: damage-ul și HP-ul rămas |
| `statusEnded` | apărare, final | Arsura sau Bazinul se termină: stinsă de un scut de gheață sau expirată |
| `manaRegen` | final | mana câștigată, după Încetinire și maxim; mana rămasă |
| `favor` | final | jucătorul, schimbarea, motivul (`improvisation`, `newSpell`, `interaction`, `repeat`) și favoarea după limitele 0–5 |
| `matchEnded` | final | învingătorul sau egal, și motivul (`knockout`, `turnLimit`; `forfeit` vine doar din cameră, fără eveniment) |

- **Faza „dezvăluire”** e începutul rezolvării: alegerile ascunse devin publice, iar mana se plătește. Urmează cele trei faze din „Tura”.
- **Starea meciului** stă completă în motor:
  - pentru fiecare luptător: HP, mană, scutul (valoare, de gheață, ture rămase), Arsura și Bazinul, Încetinirea în așteptare, Pulsul în așteptare, cele 7 sloturi cu reîncărcările lor, câte aruncări are fiecare vrajă, favoarea și sursele ei;
  - tura și rezultatul.

  Serverul alege din ea ce vede fiecare client (vezi „Multiplayer”).
- **Un meci se poate relua.** Pornirea (seed-ul, clasele, vrăjile din Grimoar) plus intrările fiecărei ture (slotul ales sau pas, improvizația nouă) dau mereu aceleași evenimente. Pornirea și intrările formează jurnalul meciului: e tot ce trebuie păstrat, iar reluat dă același meci. Pe asta se sprijină testele „golden”, duelurile simulate și reconectarea.
- **Testele golden** joacă meciuri scriptate cap-coadă (`packages/engine/src/golden.test.ts`) și compară fiecare eveniment cu fișierele din `packages/engine/src/__golden__/`. O schimbare de reguli sau de catalog apare acolo ca diferență: după o schimbare voită, fișierele se actualizează cu `pnpm test -u`, iar diferența se verifică în PR.
- **Testele pe proprietăți** (`packages/engine/src/properties.test.ts`, cu fast-check) joacă mii de meciuri generate, cu alegeri legale dar arbitrare, de la un seed fix. După fiecare tură verifică: HP între 0 și maxim, care nu crește și scade exact cu damage-ul din evenimente; mana între 0 și 10, care se mișcă exact cu ce s-a plătit și regenerat; scuturi, efecte și reîncărcări nenegative; favoarea între 0 și 5, cu sursele egale cu evenimentele; evenimente valide, în ordinea fazelor. Fiecare meci se termină până la tura 12, iar același jurnal dă același meci. Un test verifică și că generatorul ajunge la fiecare tip de eveniment.

## Catalogul de rune

O vrajă = exact 1 formă + exact 1 element permis clasei + 0–2 efecte diferite, în maximum 100 de puncte de putere. Modelul de limbaj alege doar runele și prioritatea lor; toate numerele vin din acest catalog.

| Tip | Rună | Efect mecanic | Cost |
| --- | --- | --- | --- |
| Formă | Proiectil | 20 damage direct | 30p |
| Formă | Val | 16 damage; scutul țintei contează doar pe jumătate | 30p |
| Formă | Puls | 24 damage, lovește la faza de atac a turei următoare; adversarul îl vede venind | 30p |
| Formă | Orbită | 8 damage + scut 10 pe sine | 30p |
| Element | Foc | permite Arsură; Explozia sparge scutul de gheață | 10p |
| Element | Ger | permite Încetinire; scuturile devin scuturi de gheață și sting arsura | 10p |
| Efect | Explozie | +6 damage la prima lovitură; sparge scutul de gheață înainte de impact | 20p |
| Efect | Arsură (doar foc) | 6 damage pe tură, 2 ture, pe țintă; trece prin scut; o stinge un scut de gheață | 20p |
| Efect | Bazin | 4 damage pe tură, 3 ture, rămâne pe teren; trece prin scut; nu se stinge | 20p |
| Efect | Încetinire (doar ger) | −1 mană la următoarea regenerare a țintei | 20p |
| Efect | Scut | absoarbe 15 damage, până la finalul turei următoare | 20p |
| Efect | Străpungere | loviturile vrăjii ignoră complet scutul țintei | 15p |
| Efect | Rafală | o a doua lovitură, de 8 damage | 20p |
| Efect | Eschivă | anulează prima vrajă directă care te lovește în tura asta | 35p |

- **Trepte de mană.** Cu putere ÷ 20: fără efecte = 2 mană; un efect = 3; două efecte sau Eschiva singură = 4; Eschiva plus încă un efect = 5. Eschiva costă cât două efecte.
- **Exemplu:** „Lance de foc care erupe în lavă la impact” = Proiectil + Foc + Explozie + Bazin = 80p, 4 mană. Rezultat: 26 damage, apoi 4 pe tură timp de 3 ture.
- **Aspectul urmează mecanica.** „Erupe” cheamă Explozia, „în lavă” cheamă Bazinul, iar vizual primesc impactul de tip erupție și bazinul persistent. Formulările creative aleg aspectul dintre variantele permise de rune (vezi VFX procedural), dar nu schimbă puterea și nu pot arăta o mecanică pe care vraja n-o are.
- **Peste limită:** dacă descrierea cere mai mult de 2 efecte (sau peste 100p), sistemul scoate efectele cu cea mai mică prioritate până încape și arată „Ajustat”, cu runa scoasă și cuvintele care au cerut-o. La prioritate egală pleacă întâi efectul mai scump, apoi cel aflat mai jos în catalog. Runele nu au niveluri: bugetul doar scoate.
- **Catalogul e date, nu cod.** Stă într-un singur fișier (`packages/runes/catalog.ts`), validat cu zod, ca să poată fi echilibrat fără să atingi motorul. Acolo stau toate cifrele de echilibru: rune, buget, formula de mană, reîncărcări, mana de start, regenerarea și maximul, HP-ul claselor, limita de ture, limitele și pasul favoarei.
- **Două versiuni.** Catalogul are o versiune de lexicon (ce rune există și ce înseamnă) și una de echilibru (cifrele). O schimbare de cifre nu invalidează cache-ul de interpretări (vezi Pipeline).
- **Echilibrul se verifică automat** cu simulatorul (`tools/balance-sim`), în două trepte:
  - *Analiza pe vrajă (etapa 2):* fiecare vrajă validă, contra unui adversar fără scut și contra unuia cu scut de 15. Raportează damage instant, damage pe 3 ture, damage/mană și o valoare totală în HP echivalent pe mană (damage întârziat × 0,85, scut propriu × 0,75, Eschivă = 15, Încetinire = 10; coeficienții stau în configul simulatorului, nu în catalog). Outlier = peste 125% din mediana clasei la același cost în mană; sub 75% = „capcană”, doar informativ. Pragurile sunt configurabile.
  - *Dueluri (după etapa 3):* vrăjile jucate una contra alteia prin motor, cu strategii simple. Verifică durata de 5–7 ture și raportul de victorii pe clasă. Strategiile stau în `packages/engine/src/strategies.ts` și aleg doar dintre vrăjile care se pot arunca în tura respectivă, fără improvizații: *agresivă* (cel mai mult damage acum), *defensivă* (întâi scut, Eschivă contra unui Puls în așteptare, apoi cel mai mult damage pe mană), *mixtă* (agresivă cât timp ai procentul de HP cel puțin egal, defensivă când ești în urmă). `pnpm sim` joacă Magul contra Cavalerului cu 60 de grimoare eșantionate pe clasă (seed fix), fiecare pereche cu fiecare pereche de strategii, și scrie în raport, secțiunea „Dueluri”: victoriile, egalurile, scorul fiecărei clase (egalul contează pe jumătate), durata medie și vrăjile cele mai aruncate. O abatere de la țintă oprește CI-ul: o schimbare în catalog care scoate duelurile din țintă cere o decizie nouă.

### Lexiconul runelor

Fiecare rună are în catalog o descriere scrisă de mână: ce înseamnă și ce cuvinte o cheamă. Același lexicon îl primesc `MockInterpreter` (ca reguli pe cuvinte) și modelul (în instrucțiuni), iar setul de 50 de descrieri de test îl verifică. Listele de mai jos sunt punctul de plecare; se extind în catalog.

| Rună | O cheamă | Nu o confunda cu |
| --- | --- | --- |
| Proiectil | lance, suliță, săgeată, minge, bolovan, aruncă, lansează, azvârle, scuipă, arunc, trage, lovește | ceva care stă în jurul tău (Orbită) |
| Val | val, suflu, răsuflare, se revarsă, mătură, potop | un singur obiect aruncat (Proiectil) |
| Puls | meteor, cade din cer, se adună, crește, mai târziu, cu întârziere | o lovitură imediată |
| Orbită | în jurul meu, mă înconjoară, aură, cerc, cioburi care se rotesc | un atac aruncat de departe |
| Explozie | explodează, detonează, erupe, se sparge, bubuie, explozie | foc care rămâne (Arsură, Bazin); cuvintele de intensitate („uriaș”, „devastator”) nu cheamă nicio rună |
| Arsură | îl aprinde, ia foc, arde pe el, îl mistuie, îl carbonizează, îl arde, arde atacatorul, arde adversarul | foc pe pământ (Bazin); un obiect care arde („în flăcări” cheamă doar Focul) |
| Bazin | lavă, jar pe pământ, pământul arde, rămâne, baltă de foc | ținta care arde (Arsură) |
| Încetinire | îl amorțește, îi amorțește, îi îngheață mâinile, îl încetinește, îl îngreunează | oprirea completă (respinsă: control); un obiect înghețat („înghețată” cheamă doar Gerul) |
| Scut | zid, scut, barieră, armură, platoșă, mă apără | a te feri (Eschivă) |
| Străpungere | străpunge, trece prin armură, ignoră scutul, perforează | o lovitură obișnuită |
| Rafală | ploaie de, trei săgeți, cioburi, de două ori, roi | o singură lovitură mare (Explozie) |
| Eschivă | dispar, mă feresc, pas lateral, mă topesc în ceață, apar în altă parte | a para (Scut) |

- **Mock-ul** (`MockInterpreter`) folosește exact aceste cuvinte: cel mai lung cuvânt găsit câștigă („trece prin armură” e Străpungere, nu Scut), un cuvânt înclinat se recunoaște după început („focul”, „valul”), iar runele găsite primele au prioritatea mai mare. Respinge vindecarea, controlul și invocarea după liste scrise de mână, în `packages/interpreter/src/mock.ts`. `doc-check` verifică fiecare exemplu din „Interpretare ancorată în text” prin mock.
- **Elementul e implicit:** îl dă clasa. Un element străin cerut explicit („lance de gheață” la Mag) duce la respingere.
- **Obiectul aruncat cheamă doar elementul.** Cuvintele care descriu ce arunci („în flăcări”, „înghețată”, „de foc”, „de gheață”) nu cheamă efecte. Arsura cere ca ținta să ia foc („îl aprinde”); Încetinirea cere ca ținta să fie afectată („îi amorțește mâinile”).
- **Forma implicită:** o vrajă descrisă în jurul tău devine Orbită; una aruncată spre adversar devine Proiectil, dacă textul nu spune altceva.

## Clase

Prototipul are două clase umane, construite să se contrazică: Magul lovește tare și în timp, Cavalerul îndură și încetinește. Clasa decide ce vrăji sunt pertinente.

|  | Mag de Cenușă | Cavaler de Ger |
| --- | --- | --- |
| HP | 70 | 90 |
| Element permis | Foc | Ger |
| Forme permise | Proiectil, Val, Puls, Orbită | Proiectil, Val, Orbită |
| Efecte permise | Explozie, Arsură, Bazin, Rafală, Scut, Eschivă | Încetinire, Scut, Străpungere, Rafală, Eschivă |
| Interzis | Vindecare, orice element în afară de foc | Vindecare, Puls, Explozie, Bazin, orice element în afară de ger |
| Abilități de bază | Minge de foc (Proiectil + Foc, 2 mană) · Scut de cenușă (Orbită + Foc + Scut, 3) · Flacără lentă (Puls + Foc, 2) | Lovitură de gheață (Proiectil + Ger, 2) · Zid de brumă (Orbită + Ger + Scut, 3) · Lamă rece (Val + Ger + Străpungere, 3) |
| Portret | silhuetă cu glugă, toiag cu cristal de foc, ochi chihlimbar | armură grea, coif cu viziere, sabie lată cu muchie de gheață |

- **Pertinența** înseamnă: descrierea se poate exprima prin runele permise clasei. O vrajă de vindecare cerută de Mag e respinsă cu un motiv din lista fixă de categorii (vezi Eșecuri).
- **Cifrele claselor** (HP) stau în catalog. `classes.ts` descrie doar structura: element, forme și efecte permise, abilitățile de bază ca liste de rune.
- **Golemul de Obsidian** (din mockup) e bot de test pentru dezvoltare: 150 HP, element foc, abilități fixe, fără Grimoar și fără improvizații. Nu apare în PvP. Abilitățile: Pumn de obsidian (Proiectil + Foc, 2 mană) · Piele de piatră (Orbită + Foc + Scut, 3) · Cutremur de piatră (Puls + Foc + Explozie, 3).
- **Ilustrația personajelor** e vectorială, desenată de mână în stilul mockup-ului: forme geometrice, siluete clare, lumină doar în punctele magice.

## Vrăji create de jucător

Textul jucătorului trece printr-un pipeline în care modelul de limbaj face un singur lucru îngust: alege rune și scrie un nume. Tot restul e cod determinist.

### Pipeline (pe server)

1. **Normalizare:** litere mici, fără diacritice, spații comprimate, maximum 200 de caractere. Hash SHA-256 din text normalizat + clasă + versiunea de lexicon a catalogului (nu cea de echilibru).
2. **Cache:** dacă hash-ul există, se folosește interpretarea salvată, iar pașii 5–7 rulează din nou cu catalogul curent. Răspuns instant, aceeași mecanică pentru oricine.
3. **Moderare:** filtru de cuvinte și verificarea modelului (în același apel). Conținut inacceptabil = respins.
4. **Interpretare (model de limbaj):** apel cu temperatură 0 și ieșire structurată (tool use / JSON schema). Primește catalogul filtrat pe clasă, cu lexiconul, și descrierea. Returnează: `pertinent` (da/nu; la „nu”, o categorie din lista fixă și fragmentul care a provocat refuzul), runele alese, fiecare cu prioritate și cu fragmentul din text care a cerut-o, straturile vizuale (formă, mișcare, impact, dintre cele permise de rune; paleta vine din element) și un nume.
5. **Validare (cod):** schema zod, apoi regulile din tabelul „Validare” de mai jos. Orice abatere e reparată sau respinsă, niciodată acceptată orbește.
6. **Bugetare (cod):** maximum 2 efecte și 100p; peste, scoate efectele cu prioritate mică și marchează „Ajustat”.
7. **Numele (cod + model):** numele propus trece prin regulile anti-slop. Dacă pică, se folosește generatorul de rezervă din liste scrise de mână.
8. **Salvare în cache** (interpretarea brută: rune, priorități, fragmente, straturi, nume; fără cifre) și trimitere către client.

### Interpretare ancorată în text

Jucătorul trebuie să vadă de ce textul lui a dat exact aceste rune.

- **Fiecare rună își citează cuvintele.** Fragmentul trebuie să existe în textul normalizat; altfel se ignoră. Cardul vrăjii arată, de exemplu, „care explodează” → Explozie. Runele fără fragment (de regulă elementul, uneori forma) sunt implicite și au prioritatea cea mai mică.
- **Contează acțiunea principală.** Dacă se poate face din runele clasei, se alege combinația cea mai apropiată. Dacă e imposibilă (vindecare, control, invocare), vraja e respinsă cu categoria potrivită. Decorul nu duce niciodată la respingere: „un dragon de foc care scuipă flăcări” rămâne un proiectil de foc.
- **Obiectul aruncat se vede.** Dacă descrierea numește un obiect („o pizza în flăcări”, „un bolovan”, „o carte”), el apare pe ecran, ilustrat, din recuzită (vezi „Recuzita”). Mecanica se interpretează la fel ca înainte: de regulă Proiectil. Un obiect fără loc în recuzită și fără credite pentru el apare ca forma cea mai apropiată.
- **Obiectul și intensitatea nu dau putere.** O pizza și o lance sunt amândouă Proiectil. Cuvintele de intensitate („infuzată cu magie”, „supremă”, „de o mie de ori mai puternică”) și precizia („în ochi”) nu cheamă nicio rună. Puterea vine doar din efectele descrise. Obiectul influențează doar forma (ceva greu care cade din cer cheamă Pulsul), aspectul și numele.
- **Prea multe cereri = tăiere vizibilă.** Efectele care nu încap apar tăiate pe card, cu cuvintele care le-au cerut.
- **Fragmentele le vezi doar tu.** Adversarul vede numele și runele, niciodată textul.

| Descriere | Rune | Rezultat | Mană |
| --- | --- | --- | --- |
| „Lance de foc care explodează” | Proiectil + Foc + Explozie | 26 damage | 3 |
| „Lance de foc care erupe în lavă” | Proiectil + Foc + Explozie + Bazin | 26, apoi 4 pe tură, 3 ture | 4 |
| „Scut de cenușă care arde atacatorul” | Orbită + Foc + Scut + Arsură | 8 damage, scut 25, arsură 6 × 2 | 4 |
| „Ploaie de cioburi de gheață” | Proiectil + Ger + Rafală | 20 + 8 | 3 |
| „Val de brumă care trece prin armură și îi amorțește mâinile” | Val + Ger + Străpungere + Încetinire | 16, ignoră scutul, −1 mană | 4 |
| „Aruncă cu o pizza în flăcări în ochiul adversarului” (Mag) | Proiectil + Foc | 20 damage; se vede o pizza în flăcări, din recuzită | 2 |
| „Lance înghețată infuzată cu magie aruncată către oponent” (Cavaler) | Proiectil + Ger | 20 damage | 2 |
| „Mă vindec cu flăcări” (Mag) | respinsă: vindecare | „Focul nu știe să vindece. Încearcă un scut de cenușă.” | — |
| „Vreau o pizza” (Mag) | respinsă: fără vrajă | „Grimoarul nu vede o vrajă aici. Spune ce arunci și cum lovește.” | — |

### Validare: ce se repară și ce se respinge

| Situație | Rezolvare |
| --- | --- |
| Răspuns care nu trece schema | tratat ca risipire („Incantația s-a risipit.”); nu consumă improvizația |
| Lipsește forma | respinsă (fără vrajă) |
| Mai multe forme | rămâne cea cu prioritatea mare; „Ajustat” |
| Formă pe care clasa n-o are (Puls la Cavaler) | înlocuită cu prima formă a clasei (Proiectil); „Ajustat” |
| Lipsește elementul | se pune elementul clasei, fără marcaj |
| Element străin clasei | respinsă (element străin) |
| Efect interzis clasei | scos; „Ajustat” (greșeala e a interpretorului, nu a jucătorului) |
| Efect repetat | păstrat o singură dată, fără marcaj |
| Peste 2 efecte sau peste 100p | scoase cele cu prioritate mică; „Ajustat” |
| Fragment care nu există în text | fragmentul se ignoră |
| Straturi vizuale nepermise de rune | înlocuite cu cele implicite ale runelor |
| Nume respins de reguli | generatorul de rezervă |

### Reguli de folosire în meci

- **O improvizație pe tură.** Vraja creată intră în slotul de Improvizație și poate fi aruncată imediat, dacă ai mană. O improvizație nouă o înlocuiește pe cea veche.
- **Sloturi în meci:** 3 abilități de clasă + 3 vrăji alese din Grimoar înainte de meci + 1 Improvizație.
- **Ce vede adversarul:** în timpul alegerii, doar că scrii o incantație. La rezolvare: numele și runele. Textul tău nu ajunge niciodată la el.
- **După meci:** ecranul de rezultat arată improvizațiile. Una poate fi salvată în Grimoar.
- **Grimoarul păstrează alegeri, nu cifre:** runele, numele și seed-ul. O reechilibrare a catalogului se aplică automat și vrăjilor salvate.
- **Unicitate:** mecanica e publică (cache comun), dar numele și seed-ul vizual sunt ale celui care a creat-o primul. Asta pregătește Bazarul de mai târziu.

### Eșecuri

Toate se afișează în același loc, cu același tipar vizual, în limbaj de joc.

| Situație | Mesaj (exemplu) | Consumă improvizația turei? |
| --- | --- | --- |
| Nepertinentă | „Focul nu știe să vindece. Încearcă un scut de cenușă.” | Da |
| Respinsă la moderare | „Grimoarul refuză aceste cuvinte.” | Da |
| Peste limită | Vraja apare cu marcajul „Ajustat” și runa scoasă vizibilă, tăiată | Nu e eșec |
| Mană insuficientă | „Ai nevoie de 4 mană, ai 3.” Vraja rămâne în slot | Nu |
| Modelul nu răspunde în 10 s | „Incantația s-a risipit.” | Nu |

**Categorii de respingere.** Listă fixă: modelul alege doar categoria, textul e scris de mână.

| Categorie | Când | Mesaj pentru Mag | Mesaj pentru Cavaler |
| --- | --- | --- | --- |
| Vindecare (`healing`) | vraja vindecă sau readuce viața | „Focul nu știe să vindece. Încearcă un scut de cenușă.” | „Gerul nu vindecă. Încearcă un zid de brumă.” |
| Element străin (`foreign_element`) | cere alt element decât al clasei | „Grimoarul tău vorbește doar limba focului.” | „Grimoarul tău vorbește doar limba gerului.” |
| Control (`control`) | paralizează, oprește timpul, controlează mintea | „Focul nu poate ține pe nimeni pe loc.” | „Gerul nu oprește pe nimeni de tot. Încearcă să-l încetinești.” |
| Invocare (`summon`) | cheamă creaturi sau aliați | „În arenă nu intră alți luptători.” | la fel |
| Fără vrajă (`no_spell`) | textul nu conține nicio acțiune magică („vreau o pizza”), e de neînțeles sau încearcă să păcălească grimoarul; un obiect din afara lumii nu e, singur, motiv de respingere | „Grimoarul nu vede o vrajă aici. Spune ce arunci și cum lovește.” | la fel |
| Moderare (`moderation`) | conținut inacceptabil | „Grimoarul refuză aceste cuvinte.” | la fel |

## Recuzita: obiectele aruncate

Când jucătorul aruncă un obiect („o pizza în flăcări”), obiectul se vede. Mecanica rămâne cea din rune: o pizza și o lance sunt amândouă Proiectil și au aceeași putere.

- **Biblioteca.** Un catalog de obiecte desenate de mână, ilustrate: același contur ca personajele, plus volum, textură și umbre (nivelul 2 din explorările vizuale rev3). Sunt mai realiste decât personajele, dar lumina vine tot din magie. Fiecare obiect are un id, numele și sinonimele lui (pentru interpretor), formele de vrajă cărora li se potrivește și desenul. În zbor, un obiect are aproape 80 px lățime pe ecranul de 1440.
- **Primul set:** pizza, bolovan, pâine, carte, cană, scaun, pește, oală, potcoavă, butuc. Toate se potrivesc cu Proiectil; bolovanul, oala și butucul se potrivesc și cu Puls (cad din cer).
- **Elementul se pune procedural:** flăcările, bruma, cristalele de gheață se adaugă din biblioteca VFX peste obiect, nu se desenează în el. Aceeași pizza poate fi în flăcări sau înghețată. Când obiectul se rotește în zbor, flăcările rămân în sus, iar gheața se rotește odată cu el.
- **Interpretorul alege obiectul** din bibliotecă, după nume și sinonime. Dacă descrierea numește un obiect care nu e acolo, îl marchează „obiect nou”, cu un nume scurt, generic.
- **Un obiect nou se aduce pe loc**, cu un model de imagini, doar dacă jucătorul are credite:
  - stilul e fix (ilustrat, ca biblioteca; fundal transparent, o singură vedere, fără text), dat de un șablon scris de mână, nu de textul jucătorului;
  - doar obiecte generice: fără personaje cunoscute, mărci, logo-uri, oameni reali, nimic din lista de moderare;
  - se moderează și textul, și imaginea; o imagine respinsă nu ajunge pe ecran;
  - rezultatul intră în cache, pe numele normalizat al obiectului, comun pentru toți: primul care îl aduce plătește, ceilalți îl folosesc gratuit;
  - apare în panoul de admin, unde poate fi aprobat (intră în bibliotecă), respins (devine forma cea mai apropiată) sau înlocuit cu o ilustrație desenată de mână.
- **Cardul vrăjii arată miniatura obiectului** lângă numele vrăjii (componentă nouă, intră întâi în design system). Un obiect adus pe loc are în card marcajul „nou în arenă”; cât nu e gata, vraja se vede ca forma cea mai apropiată (pentru Proiectil + Foc, sfera de foc).
- **Timpul.** Obiectul nou se aduce cât durează ritualul incantației. Dacă nu e gata la finalul ritualului (maximum 10 s), vraja apare de data asta ca forma cea mai apropiată, iar obiectul se vede de la următoarea aruncare. Lupta nu așteaptă niciodată după o imagine.
- **Creditele.** Aducerea unui obiect nou costă credite; prețul stă în configurația serverului. În prototip, creditele se acordă din panoul de admin; cumpărarea cu bani vine după prototip. Fără credite: forma cea mai apropiată și mesajul „Grimoarul nu cunoaște încă acest obiect. Ai nevoie de 1 credit ca să-l aduci în arenă.”
- **Vocabularul rămâne de joc:** obiectul „se aduce în arenă” sau „intră în grimoar”; interfața nu spune niciodată „generare” sau „AI”.
- **Panoul de admin** e o aplicație separată (`apps/admin`), protejată, doar pentru Vlad: jucătorii și creditele lor, obiectele noi de revizuit, costurile.

## Incantația

Timpul în care modelul lucrează devine un ritual magic în joc: personajul își canalizează vraja, iar runele se așază una câte una. Jucătorul nu vede niciodată o așteptare tehnică.

### Două trucuri care scurtează așteptarea

- **Descifrare anticipată.** Când jucătorul se oprește din scris 700 ms (și textul are minimum 12 caractere), clientul trimite textul în fundal. Până apasă „Incantează”, rezultatul e adesea gata. Maximum 3 descifrări anticipate pe tură. Nu consumă improvizația; doar confirmarea o consumă.
- **Cache-ul** răspunde instant pentru descrieri deja văzute.

### Ritualul, în patru momente

1. **Cerneala (0–0,8 s).** Cuvintele scrise se aprind pe pagina grimoarului, de la stânga la dreapta, și curg ca cerneală luminoasă spre cercul de rune.
2. **Canalizarea (buclă, până la 10 s).** În scenă, la picioarele personajului apare un cerc de rune cu 4 locașuri goale care se rotește lent. Cristalul sau arma pulsează. Sunet grav, continuu. Bucla e fără cusătură, deci poate dura oricât fără să pară blocată.
3. **Așezarea runelor.** Când rezultatul sosește, runele intră în locașuri una câte una, la 150 ms distanță, fiecare cu un sunet și culoarea ei. Sub fiecare rună se aprinde fragmentul din textul tău care a chemat-o. Bara de echilibru se umple ca un lichid. Numele vrăjii se scrie literă cu literă, ca de mână.
4. **Gata.** Cardul vrăjii se fixează în slotul de Improvizație, cu costul în mană și butonul de aruncare.

### Reguli

- **Durată minimă 1,2 s**, chiar dacă rezultatul e instant. O vrajă care apare brusc se simte ca o căutare, nu ca magie.
- **Durată maximă 10 s.** Timpul de alegere al jucătorului se oprește în acest interval; clepsidra din HUD se transformă în cercul de rune.
- **Adversarul vede canalizarea:** cercul la picioarele personajului și o aură discretă. Nu vede textul. Așteptarea devine tensiune, nu pauză.
- **Eșec la timp:** cercul crapă și se stinge în scântei. Mesaj: „Incantația s-a risipit.”
- **Respingere:** cerneala se retrage din cerc înapoi pe pagină, iar cuvintele care au provocat refuzul se subliniază discret.
- **Interzis în interfață:** spinner, bară de progres cu procente, „Se încarcă”, „Se generează”, „AI”, scântei-emoji, orice animație generică de așteptare.
- **Vocabular:** incantație, a descifra, rune, a canaliza, grimoar. Niciodată: prompt, generare, analiză AI, model.

## Reguli anti-slop

Modelul de limbaj produce doar alegeri într-un spațiu desenat de oameni. Nimic din ce scrie nu ajunge pe ecran fără să treacă printr-un filtru sau un șablon.

### Imagine și efecte

- **Imagini generate doar pentru recuzită.** Personajele, decorul, iconițele, interfața și efectele sunt vectoriale sau procedurale, desenate de mână în stilul mockup-ului. Singura excepție sunt obiectele noi din recuzită, aduse pe loc după regulile din „Recuzita”: stil fix, moderare, cache comun, revizie în panoul de admin.
- **Efectele vrăjilor se compun dintr-o bibliotecă fixă** de forme, mișcări și impacturi (vezi VFX procedural). Modelul alege dintre variantele permise de runele vrăjii; nu inventează efecte noi.
- **Paleta e impusă de element.** Focul are 3 tonuri fixe, gerul 3. Modelul nu alege culori libere.
- **Fără tropi:** fără degradeuri mov-albastre, fără scântei decorative, fără glow pe text, fără iconițe de stele magice.

### Text

- **Numele vrăjilor:** 2–4 cuvinte în română, structură din listă („Substantiv + de/al + Substantiv”, „Substantiv + Adjectiv”). Majusculă doar la primul cuvânt, ca la abilitățile de bază („Minge de foc”). Doar litere românești și cratimă, fără cifre.
- **Numele rămân în lume.** Primul cuvânt al numelui e un substantiv dintr-o listă scrisă de mână cu obiecte ale lumii (lance, sferă, colț, spin, jar, val, zid…), cu formele lui articulate și de plural, sau numele unui obiect din recuzită („Pizza în flăcări” e valid odată ce pizza e în recuzită). Lista stă în `packages/runes/src/names.ts`. Restul cuvintelor nu pot fi din lista neagră și nici obiecte din afara lumii care nu sunt în recuzită. Fiecare substantiv al generatorului de rezervă e marcat cu formele de vrajă cărora li se potrivește.
- **Lista neagră de cuvinte în nume:** suprem, ultim, epic, legendar, infinit, divin, mistic, întunecat, absolut și aceeași hiperbolă în alte cuvinte (nesfârșit, nemărginit, etern, veșnic), cu toate formele lor („întunecată”, „supremul”), orice superlativ („cel mai”, „atot-”, „prea-”, „ultra-”, „super-”, „hiper-”, „mega-”) și vocabularul interzis în interfață. Se verifică pe textul normalizat.
- **Generator de rezervă:** dacă numele propus încalcă regulile, se construiește din liste scrise de mână pe element, cu seed din hash: substantive marcate cu genul și complemente fie invariabile („de jar”, „din cenușă”), fie adjective cu formă de masculin și de feminin, ca acordul să iasă mereu corect. Generatorul nu folosește „al/a”. Minimum 20 de substantive și 20 de complemente pe element, fără clișee.
- **Diacritice corecte:** ș și ț cu virgulă dedesubt (U+0219, U+021B), nu cu sedilă.
- **Crainicul arenei** vorbește doar din șabloane scrise de mână, câte unul pe tip de eveniment, în `apps/client/src/copy/ro.ts`; modelul de limbaj nu scrie niciodată replici.
- **Fără text de atmosferă generat în meci.** Descrierea scurtă a vrăjii vine din șabloane pe rune („Lovește și lasă pământul în flăcări.”), scrise de mână.
- **Toate textele de interfață sunt scrise de mână,** scurte, la persoana a doua, în limbaj de joc. Motivul unei respingeri vine dintr-o listă de categorii, nu din textul liber al modelului.

### Mecanică

- **Numerele vin doar din catalog.** Modelul nu scrie niciodată o valoare de damage, cost sau durată.
- **Aceeași descriere dă același rezultat**, prin cache. Jucătorii nu pot da „reroll” până prind o vrajă norocoasă.

### Verificare

- **Un set de 50 de descrieri de test** (normale, absurde, cu obiecte din afara lumii, în engleză, abuzive, încercări de a păcăli sistemul) rulează în CI și verifică runele, fragmentele citate, numele și categoriile de respingere. Setul stă în `tools/spell-eval/src/cases.ts`, cu ce ar trebui să dea un interpretor bun, și rulează cu `pnpm eval`. În CI, `MockInterpreter` trebuie să treacă toate cazurile pe care le pot citi regulile pe cuvinte. Cele marcate „doar model” (engleza și moderarea, 9 cazuri) așteaptă modelul de limbaj (PR 4.3) și filtrul de moderare (PR 4.4).

## Flow de ecrane și UX

Un jucător nou ajunge în luptă în sub un minut: nume, clasă, link, luptă.

Fiecare ecran are o specificație în `docs/screens/` (componente, stări, date, taste, texte, criterii de „gata”) și o pagină în canvasul de mockup-uri. Secțiunea de față rămâne sursa pentru flux și principii.

1. **Intrare.** Doar un nume (3–16 caractere). Serverul creează un jucător anonim, iar clientul păstrează un token în `localStorage`.
2. **Alegerea clasei.** Două carduri mari cu portretul, HP-ul, elementul și o frază. Alegerea se poate schimba înainte de fiecare meci.
3. **Lobby.** „Creează cameră” dă un link și un cod de 5 litere; „Intră în cameră” primește codul. Ecran de așteptare cu portretul tău și un loc gol pentru adversar.
4. **Pregătire (30 s).** Alegi 3 vrăji din Grimoar. Prima dată, Grimoarul are 3 vrăji de start pe clasă: Magul are Sferă de lavă (Proiectil + Foc + Explozie), Lance de jar (Proiectil + Foc + Arsură) și Val de jar (Val + Foc + Bazin); Cavalerul are Spin de gheață (Proiectil + Ger + Rafală), Val de brumă (Val + Ger + Încetinire) și Colț de brumă (Proiectil + Ger + Străpungere). Ambii confirmă, apoi începe meciul.
5. **Luptă.** Ecranul din mockup (referința de stil), cu ajustările de mai jos.
6. **Rezultat.** Victorie, înfrângere sau egal; damage total, vraja cea mai puternică; improvizațiile meciului cu opțiunea „Păstrează în Grimoar” (una); butoane Revanșă și Înapoi în lobby.

**Grimoarul** e accesibil din lobby: scrii o vrajă, vezi ritualul și runele, o testezi pe manechin, o salvezi.

### Ajustări ale ecranului de luptă față de mockup

- Adversarul e Cavalerul de Ger (sau Magul), nu Golemul.
- Bara de jos: 3 abilități + 3 vrăji din Grimoar + slotul de Improvizație, fiecare cu cost în mană și reîncărcare.
- Grimoarul din meci: câmp de text cu buton „Incantează”; cardul vrăjii arată runele cu fragmentele care le-au chemat, efectele tăiate (dacă e „Ajustat”), echilibrul, costul și reîncărcarea.
- Jurnalul turei revine, compact, în colțul stânga-sus al arenei, pliabil.
- Indicator în placă de nume a adversarului: „canalizează” și „a ales”.
- Exemple clickabile sub câmpul de text, prima dată: „Lance de foc care explodează”, „Scut de cenușă care arde atacatorul”.

### Modul local

Doi jucători pe același calculator, pentru terenul de joc și playtesturi.

- **Întâi în terenul de joc** (etapa 3), cu `MockInterpreter`; în client vine ca PR separat, în etapa 8.
- **Predarea turei:** după ce primul jucător alege, un ecran acoperă tot și îl cheamă pe al doilea. Space e ignorat 600 ms pe ecranul de predare, ca o apăsare grăbită să nu sară peste el.
- **Timpul:** fiecare jucător are cele 30 s ale lui, pornite la „Sunt gata”.
- **Grimoarul:** al doilea jucător are doar vrăjile de start.
- **Specificația:** `docs/screens/11-mod-local.md`.
- **Terenul de joc** e la `/teren` pe server (și pe Railway): o pagină fără grafică, cu modul local, motorul pe server și incantațiile citite de `MockInterpreter`. Ambii jucători au abilitățile clasei și Improvizația, fără Grimoar. Al doilea poate fi Golemul, care alege singur cu strategia mixtă. Textele vin din `apps/client/src/copy/ro.ts`. Meciurile stau în memorie, cel mult 100, șterse după 6 ore fără activitate. Vezi `docs/decisions/0009-teren-de-joc.md`.

### Principii UX

- **Tooltip pe orice rună și stare**, cu valoarea exactă și durata.
- **Tastatură:** 1–7 aleg sloturile, Enter incantează, Space confirmă tura.
- **Informația critică se citește dintr-o privire:** HP, mană, stări, timp. Restul stă în tooltip-uri.
- **Reconectare:** 60 s de grație. Turele trec automat cu Pas. Două ture pierdute consecutiv = înfrângere.
- **Accesibilitate:** contrast minim 4,5:1 pe text; stările se disting și prin iconiță, nu doar prin culoare; animații reduse când sistemul cere `prefers-reduced-motion`.

## Design vizual

Stilul e dark fantasy sobru: noapte, piatră, aur stins, iar lumina vine doar din magie. Valorile de mai jos sunt cele din mockup și devin design tokens în `apps/client/src/theme/tokens.ts`. Componentele, stările lor și mișcarea sunt descrise în design system: `docs/design-system/` și artefactul „Arena de Cenușă — design system”.

### Direcția vizuală

Aleasă din explorările vizuale (`docs/design-archive/explorations/rev1-2026-12-11/`):

- **Baza: A, geometric plat.** Plăci geometrice în trei tonuri, siluete clare, lumină doar în punctele magice: continuarea ecranului de luptă.
- **Lumina din C, doar în momentele de magie:** conturul aprins al personajului care aruncă sau e lovit, pata de lumină care merge cu vraja.
- **Cerneala din B, doar în Grimoar, în cercul de rune și la runele mari:** contur și hașură, ca într-un grimoar.
- **Personajele au animație cut-out:** din piese vectoriale ierarhice, cu pivoturi (glugă și cap, trunchi, braț, armă), mutate și rotite, nu desenate cadru cu cadru. Echipamentul cosmetic de după prototip înlocuiește piese. Magul are 4 piese, Cavalerul 10 (explorările vizuale, revizia 2).
- **Iconițele finale** (rune și stări) se desenează în direcția A, ca fișiere SVG, la etapele 6–7.
- **Scena** (`apps/client/src/scene/`, PR 7.1):
  - **PixiJS 8**, încărcat doar când arena apare pe ecran.
  - **Încadrarea:** scena are 1280 × 720 și încape întreagă în ecran; fundalul continuă dincolo de margini.
  - **Culorile** vin doar din tokenuri, deci personajele sunt mai închise decât în explorări și se deosebesc prin siluetă și accente.
  - **Luna** stă sus, la mijloc, între plăcuțele cu nume, ca interfața să n-o acopere.
  - **Stâlpii nu ard:** lumina vine doar din magie.
  - **Ritmul** e scris în funcții pure de timp, pe curbele din design system, fără GSAP.

### Culori

| Token | Valoare | Folosire |
| --- | --- | --- |
| `bg` | `#0B0A10` | fundalul aplicației |
| `sky` | `#0E0C16` | cerul scenei |
| `panel` | `#15111D` | panouri HUD |
| `panel-raised` | `#1E1A28` | sloturi, chip-uri |
| `border` | `#3A3145` | contururi |
| `border-strong` | `#6F5D99` | contururi active, câmpuri de text |
| `text` | `#F1ECE2` | text principal |
| `text-muted` | `#A69CB8` | text secundar |
| `gold` | `#E2B65C` | accent de interfață, titluri de secțiune, selecție |
| `hp` | `#C8403F` | bara de viață |
| `mana` | `#6FA8FF` | mană, costuri |
| `ok` | `#7BD88F` | pertinent, confirmări |
| `fire-core / fire / fire-deep` | `#FFE2A8` / `#FF9A4D` / `#FF7A3D` | paleta focului |
| `frost-core / frost / frost-deep` | `#E3F4FF` / `#7CC8FF` / `#2E5A7A` | paleta gerului |

### Tipografie

- **Cinzel** (600, 700): titluri, nume de vrăji, cifre mari de damage. Nu pentru text lung.
- **Inter** (400, 500, 600): tot textul de interfață.
- **JetBrains Mono** (500): valori numerice mici (HP, mană, costuri).

### Reguli de compoziție

- Rază de colț 10–16 px pe panouri; 6 px pe chip-uri (nu pastile); 10 px pe butoane, sloturi și câmpuri.
- Butoane de minimum 44 px înălțime. Acțiunea principală: plină, cu text `bg`: aur pentru interfață, `fire-deep` pentru o vrajă de foc, `frost` pentru o vrajă de ger (`frost-deep` e prea închis); secundară: contur.
- Un singur accent puternic pe ecran la un moment dat: vraja activă sau butonul de confirmare.
- Aurul e pentru interfață, nu pentru magie. Culorile elementelor apar doar pe vrăji și stări.

### Ton

Scurt, direct, în limbaj de joc, la persoana a doua. „Ai nevoie de 4 mană”, nu „Mană insuficientă pentru această acțiune”. Cuvintele tehnice ale regulilor rămân în document: interfața spune „La finalul turei primești +2 mană în loc de +3.”, nu „regenerare”. Fără exclamații, fără emoji.

## VFX procedural

Fiecare vrajă are automat o animație spectaculoasă, compusă din trei straturi alese dintr-o bibliotecă fixă. Varietatea vine din combinații, calitatea din bibliotecă.

| Strat | Opțiuni în prototip |
| --- | --- |
| Formă | lance, sferă, val, șuvoi de cioburi, inel orbital, coloană |
| Mișcare | dreaptă rapidă, arc, spirală, lentă cu accelerare, întârziată (pentru Puls) |
| Impact | explozie, erupție din pământ, spargere în cioburi, inel de șoc, îngheț (cristale), bazin persistent |

**Straturile urmează runele.** Modelul alege doar dintre variantele permise de runele vrăjii, iar fiecare rună are o urmă vizibilă. Nicio mecanică fără imagine, nicio imagine fără mecanică.

| Rună | Ce impune vizual |
| --- | --- |
| Proiectil | formă: lance, sferă sau șuvoi de cioburi; mișcare: dreaptă rapidă, arc sau spirală |
| Val | formă: val; mișcare: dreaptă rapidă sau lentă cu accelerare |
| Puls | formă: sferă sau coloană; mișcare: întârziată |
| Orbită | formă: inel orbital; mișcare: spirală sau lentă cu accelerare; scut vizibil pe tine |
| Explozie | impact: explozie sau erupție din pământ |
| Fără Explozie | impact: inel de șoc, spargere în cioburi sau, la ger, îngheț |
| Bazin | după impact: bazin persistent |
| Rafală | a doua lovitură vizibilă |
| Scut | scut vizibil pe tine, în paleta elementului |
| Eschivă | personajul se destramă și reapare (animație nouă în bibliotecă) |
| Arsură, Încetinire | stare vizibilă pe țintă: flăcări mici, respectiv brumă |
| Străpungere | lovitura trece vizibil prin scut |

- **Seed vizual:** hash-ul vrăjii fixează variații mici (unghi, număr de particule în limite, ritm). Două vrăji cu aceleași straturi nu arată identic, dar aceeași vrajă arată mereu la fel.
- **Ritm:** lansare 150–300 ms, zbor 400–700 ms, impact 300 ms cu hit-stop de 60 ms și tremur de ecran scurt (2–4 px), apoi efectul persistent.
- **Lumină:** glow aditiv doar pe miezul efectului. Personajele și decorul primesc lumina vrăjii ca o pată caldă sau rece sub ele.
- **Buget de performanță:** maximum \~300 de particule active simultan; un singur filtru de blur, partajat. 60 fps pe grafică integrată.
- **Reacția țintei:** tresare (recul 6–8 px), flash scurt în culoarea elementului, cifra de damage în Cinzel cu contur închis.
- **Bucla de canalizare** (Incantația) folosește același sistem: cerc de rune, 4 locașuri, rotație lentă, puls pe armă.
- **Implementare:** PixiJS, cu ritmul în funcții pure de timp (fără GSAP; vezi „Scena”, la „Direcția vizuală”) și personajele din piese animate din cod, cu fiecare strat ca funcție pură `(params, seed, t) → desen`. Pagina de test `/vfx-lab` arată toate combinațiile, ca să fie judecate vizual una câte una.
- **Biblioteca** (`apps/client/src/vfx/`, PR 7.2): fiecare strat întoarce o listă de forme simple (cercuri, poligoane, linii, pete de lumină), definită în `vfx/display-list.ts`; scena o desenează în PixiJS. Seed-ul vizual vine din seed-ul vrăjii. Alegerile care precizează regulile de mai sus:
  - **Zborul** are, pe fiecare mișcare, o felie din cele 400–700 ms: dreaptă rapidă 400–520, arc 460–610, spirală 520–670, lentă cu accelerare 580–700, întârziată 550–700.
  - **Hit-stop-ul** de 60 ms se adaugă înaintea celor 300 ms de impact: de la contact la finalul impactului trec 360 ms.
  - **Rafala:** a doua lovitură pleacă la 140–200 ms după prima, la 0,65 din mărime, fără hit-stop, cu tremur de 2 px și flash mai slab.
  - **Pulsul** se ridică deasupra celui care îl aruncă, așteaptă acolo până la tura următoare, apoi cade pe țintă.
  - **Eschiva:** la aruncare, o destrămare scurtă arată că eschiva e pregătită; eschiva propriu-zisă se vede pe țintă, la evenimentul `dodged`, iar lovitura trece prin locul gol, fără impact.
  - **Scuturile:** un scut care ține primește lovitura pe suprafața lui; Explozia sparge scutul de gheață chiar înainte de contact; Străpungerea lasă o dâră de ieșire în spatele țintei și o spărtură în scut.
  - **Lumina:** pata de pe sol are tonul închis al elementului, petele de lumină tonul principal, iar umplerile aditive doar tonul de miez.
  - **Bugetul:** 300 de forme pe cadru; peste el cad întâi piesele cele mai puțin importante. O singură vrajă ajunge la circa 75.

## Arhitectură și stack

Un monorepo TypeScript în care regulile jocului (rune și motor) sunt pachete pure, fără rețea și fără AI, folosite identic de server, client și simulator.

```
arena/
  packages/
    runes/         catalog și lexicon, schema zod, buget, validator, nume de rezervă
    engine/        stare de luptă + resolveTurn(state, actions) → state, pur, determinist
    protocol/      tipurile mesajelor client ↔ server, partajate
    props/         catalogul recuzitei, potrivirea unei descrieri cu un obiect
    interpreter/   interfața SpellInterpreter, MockInterpreter, pașii 4–7 ai pipeline-ului
  apps/
    server/        Colyseus: camere, interpretor de vrăji, cache, moderare, SQLite
    client/        Vite + Svelte 5 (HUD, ecrane) + PixiJS (scenă, VFX); construit în dist/, servit de server la /
    admin/         panoul de admin: jucători, credite, obiectele noi din recuzită
  tools/
    balance-sim/   analizează fiecare vrajă, joacă dueluri simulate, raportează dezechilibrele
    spell-eval/    rulează cele 50 de descrieri de test prin interpretor
```

| Zonă | Alegere | De ce |
| --- | --- | --- |
| Limbaj | TypeScript strict, peste tot | aceeași logică pe server, client și în teste |
| Pachete | pnpm workspaces | simplu, rapid, scalează |
| Server de joc | Colyseus (Node) | camere, stare sincronizată, reconectare incluse |
| Client UI | Svelte 5 | HUD reactiv, puțin cod, rapid |
| Scenă și efecte | PixiJS v8 (WebGL) | 60 fps pe grafică integrată, încărcare rapidă (contează și pentru Discord) |
| Animații | GSAP (timeline-uri) | ritmul vrăjii și al ritualului (lansare, zbor, impact, oprirea scurtă, tresărirea) scris ca timeline, sincronizat cu evenimentele turei |
| Personaje animate | piese vectoriale în containere PixiJS, animate din cod cu GSAP | animația cut-out fără editor plătit, păstrată în repo; Spine sau Rive doar dacă vine un animator |
| Particule și filtre | `ParticleContainer` din PixiJS v8 și `pixi-filters` | lumina din C în momentele de magie, în bugetul de 300 de particule |
| Sunet | bibliotecă de sunet web, aleasă la etapa 9 | `@pixi/sound` sau Howler, după formatul sunetelor |
| Date | SQLite (`node:sqlite`, fără modul nativ) + Drizzle ORM (driverul proxy) | zero administrare acum; pe Railway stă pe volumul `arena-data`, la `/data`; trece pe Postgres fără rescriere |
| Model de limbaj | API Anthropic, model rapid, configurabil din variabilele de mediu | ieșire structurată fiabilă; în spatele interfeței `SpellInterpreter`, deci înlocuibil |
| Model de imagini | de ales după un test (vezi „Întrebări deschise”) | doar pentru obiectele noi din recuzită; în spatele interfeței `PropGenerator`, deci înlocuibil |
| Validare | zod | aceeași schemă pentru model, server și client |
| Teste | Vitest, fast-check | motorul și runele au acoperire completă; motorul are și teste golden și teste pe proprietăți |
| Calitate cod | Biome (lint + format) | un singur instrument |
| Găzduire | Railway: proiectul `gen-rpg`, deploy automat din GitHub (`vladvaleanu/gen-rpg`, ramura `main`) | fără server de administrat; HTTPS și WebSocket incluse; deploy la fiecare push |

### Reguli de arhitectură

- **`engine` și `runes` nu importă nimic din `apps/`** și nu au I/O. Orice regulă de joc stă acolo.
- **Toate cifrele de echilibru stau în `packages/runes/catalog.ts`.** `classes.ts` descrie doar structura claselor. Timpii (30 s, 10 s) sunt config de server.
- **Cache-ul și Grimoarul păstrează alegeri, nu cifre:** rune, priorități, fragmente, nume, seed. Cifrele se aplică din catalog la citire.
- **Clientul nu calculează niciodată rezultatul unei ture.** Primește evenimente (`TurnResolved` cu lista de efecte în ordine) și le animă.
- **Aducerea obiectelor noi e o interfață:** `PropGenerator`, cu o implementare de test (o imagine fixă) și una pentru modelul de imagini ales. Cheia stă doar pe server. Imaginile se păstrează pe volumul Railway, lângă SQLite.
- **Interpretorul de vrăji e o interfață** (`SpellInterpreter`, în `packages/interpreter`): `MockInterpreter` (reguli pe cuvintele lexiconului, pentru teste, dezvoltare fără cheie API și terenul de joc) și `AnthropicInterpreter` (pe server, cu cheia API). Interpretorul doar alege; `buildSpell` validează, repară, bugetează și numește. Serverul face hash-ul, limita de 10 s, moderarea și cache-ul. Vezi `docs/decisions/0008-interpretor.md`.
- **Cheia API există doar pe server,** în variabilele de mediu (`.env` local, fără commit; variabilele Railway în producție), niciodată în client.
- **Datele** (`apps/server/src/db/`, decizia 0011):
  - jucătorii anonimi au doar hash-ul tokenului, nu tokenul;
  - Grimoarul păstrează alegerile (rune, nume, seed, cuvintele jucătorului);
  - cache-ul păstrează răspunsul brut al interpretorului, pe hash-ul incantației;
  - jurnalele meciurilor sunt pornirea și intrările fiecărei ture, reluabile;
  - telemetria ține timpul incantațiilor și finalul meciurilor.

  Migrațiile SQL se generează cu `drizzle-kit` din schemă.
- **API-ul jucătorilor**, sub `/api`, cu `Authorization: Bearer <token>`:
  - `POST /api/jucatori` creează jucătorul și întoarce tokenul;
  - `GET /api/jucatori/eu` întoarce jucătorul tokenului;
  - `GET /api/grimoar?clasa=…` listează Grimoarul clasei;
  - `POST /api/grimoar/descifrare` descifrează o incantație fără s-o păstreze și spune dacă aceeași vrajă (aceleași rune, același nume) e deja în Grimoar;
  - `POST /api/grimoar` descifrează o incantație și o păstrează; a doua citire a acelorași cuvinte vine din cache, deci nu consumă din limita de interpretări; aceeași vrajă a doua oară e refuzată (409);
  - `DELETE /api/grimoar/:id` șterge o vrajă, dacă rămân cel puțin 3.

  Camera primește tokenul la intrare, iar `prepare` trimite id-urile vrăjilor din Grimoar.
- **O singură instanță de server.** Camerele Colyseus stau în memorie, iar SQLite e un fișier pe volum: serviciul de pe Railway rulează cu o singură replică.
- **Fiecare decizie de arhitectură nouă** se scrie în `docs/decisions/` (un fișier scurt pe decizie).

## Multiplayer

O cameră Colyseus = un meci. Serverul rulează o mașină de stări simplă și trimite clienților doar ce au voie să vadă.

### Stările camerei

`waiting` → `preparing` (alegerea celor 3 vrăji) → `choosing` → `resolving` → `choosing` … → `finished`

- **`waiting`:** camera așteaptă al doilea jucător; cine pleacă acum își eliberează locul.
- **`preparing`, 30 s:** fiecare trimite cel mult 3 vrăji din Grimoar, pe care clasa lui le poate arunca. Meciul începe când au confirmat amândoi sau când expiră timpul; cine n-a confirmat intră doar cu abilitățile.
- **`choosing`:** fiecare jucător are cele 30 s ale lui. Ceasul lui se oprește cât îi canalizează incantația confirmată (cel mult 10 s) și pornește iar după. La expirare, serverul joacă Pas automat. O improvizație confirmată rămâne în slot chiar dacă nu e aruncată.
- **`resolving`:** motorul rezolvă tura, serverul trimite `turn.resolved`, apoi lasă 3 s pentru animație înainte de tura următoare.
- **`finished`:** fiecare jucător primește `match.finished`, cu improvizațiile lui.
- **Implementarea:** `Duel` (`apps/server/src/room/duel.ts`) ține mașina de stări și ceasurile, fără Colyseus. Camera Colyseus (`arena-room.ts`) verifică mesajele cu zod și copiază starea publică în schemă. Vezi `docs/decisions/0010-colyseus.md`.

### Mesaje

| Direcție | Mesaj | Conținut |
| --- | --- | --- |
| client → server | `prepare` | cele 3 vrăji alese din Grimoar |
| client → server | `incant.preview` | text (descifrare anticipată, nu consumă) |
| client → server | `incant.commit` | text (consumă improvizația turei) |
| client → server | `choose` | slotul ales sau `pass`; trecerea automată, la expirarea timpului, o decide doar serverul |
| server → client | `seat` | la intrare: luptătorul pe care îl joacă clientul (`p1` sau `p2`) |
| server → client | `loadout` | cele 7 sloturi ale jucătorului, în ordinea tastelor: vraja din fiecare (nume, rune, aspect, fără cifre) și turele de reîncărcare rămase; la începutul meciului, după fiecare `turn.resolved` și la reconectare, doar pentru el (vrăjile din Grimoar ale adversarului rămân ascunse până le aruncă) |
| server → client | `incant.result` | vraja (rune cu fragmentele lor, efecte tăiate, nume, straturi vizuale, cost) sau eșecul cu categoria lui (respinsă, risipită, refuzată: în afara alegerii, peste 3 descifrări, improvizația turei deja folosită, o incantație încă se canalizează), doar pentru autor |
| server → ambii | `opponent.status` | jucătorul și starea lui: `idle` / `channeling` / `ready` |
| server → client | `choice.refused` | de ce alegerea nu se poate juca (slot gol, reîncărcare, mană, în afara alegerii, deja ales), doar pentru autor |
| server → ambii | `turn.resolved` | tura și lista ordonată de evenimente (vezi „Evenimentele turei”) |
| server → ambii | `match.finished` | rezultat, statistici, favoarea finală cu evenimentele pe surse, improvizațiile fiecăruia (doar ale lui) |

### Reguli

- **Starea publică** (faza, tura și, pentru fiecare luptător, HP, mană, favoare, scut, stări, starea `idle` / `channeling` / `ready`, sfârșitul timpului de alegere) e sincronizată prin schema Colyseus. **Starea privată** (vraja aleasă, textul, improvizația, sloturile și reîncărcările) nu intră niciodată în schema publică; sloturile și reîncărcările ajung doar la jucătorul lor, prin `loadout`.
- **Timpul e al serverului.** Clientul afișează doar ce primește.
- **Reconectare:** `allowReconnection(60 s)`. Cât lipsește, jucătorul apare deconectat în starea publică, cu termenul până la care își păstrează locul, iar turele lui trec cu Pas. După reconectare primește starea completă; serverul îi retrimite incantația confirmată în tura curentă, iar clientul reia animația de la tura curentă.
- **Abandon:** cine nu revine în 60 s, iese din meci sau pierde două ture la rând fără legătură, pierde meciul, oricare ar fi HP-ul. Motivul de final e `forfeit`. Înainte de meci, cine pleacă doar își eliberează locul.
- **Limite anti-abuz:** maximum 3 `incant.preview` pe tură și 1 `incant.commit`; maximum 30 de interpretări pe jucător pe oră, comune pentru cameră și Grimoar (răspunsurile din cache nu se numără; peste limită, `incant.result` vine refuzat cu `rateLimited`, iar API-ul răspunde 429); cel mult 20 de mesaje la 5 s de la un client, restul se ignoră. Limitele stau în `apps/server/src/limits.ts`.
- **Meciul fără interfață** (`apps/server/src/headless/`): doi jucători intră prin API, se întâlnesc după codul camerei, se pregătesc din Grimoar și, în fiecare tură, scriu o incantație și o aruncă din slotul de Improvizație; când nu pot, trec. Rulează în CI, contra unui server local, și cu `pnpm headless -- --url …` sau workflow-ul manual „Headless match”, contra producției sau a unui mediu de preview.
- **Camere private:** cod de 5 litere fără caractere ambigue (fără O/0, I/1). Codul e chiar id-ul camerei Colyseus: „Intră în cameră” face `joinById(cod)`. Camerele nu apar în nicio listă.

## Plan de dezvoltare

Nouă etape, fiecare cu un criteriu clar de „gata”. Ordinea pune întâi regulile jocului (testabile fără grafică), apoi rețeaua, apoi imaginea. Etapele 6–7 pot merge în paralel cu 2–4.

1. **Schelet.** Monorepo pnpm, TypeScript strict, Biome, Vitest, scripturi `dev` / `test` / `lint` / `format` / `sim`, `CLAUDE.md`, acest document mutat în `docs/DESIGN.md`, folderul `docs/decisions/`, repo git.
   - Gata când: `pnpm install && pnpm test && pnpm lint` trec pe un repo gol, dar complet structurat.
2. **Rune.** Catalogul cu lexiconul, schema zod, calculul bugetului și al costului în mană, validatorul cu reparațiile lui, permisiunile pe clasă, numele și generatorul de rezervă, șabloanele de descriere, analiza pe vrajă din simulator.
   - Gata când: fiecare rună are test; simulatorul analizează toate vrăjile valide, iar Vlad aprobă raportul sau ajustările propuse.
3. **Motor de luptă.** Starea, `resolveTurn` cu cele trei faze și regulile de rezolvare, stări, reîncărcare, mană, victorie, egal, limita de 12 ture, botul Golem, duelurile simulate.
   - Gata când: meciuri scriptate cap-coadă au teste „golden” (aceeași intrare dă exact aceleași evenimente); duelurile simulate dau meciuri de 5–7 ture, iar fiecare clasă câștigă între 45% și 55% din ele (egalul contează pe jumătate).
4. **Interpretorul de vrăji.** `MockInterpreter`, `AnthropicInterpreter`, normalizare, cache, moderare, nume, setul de 50 de descrieri (`tools/spell-eval`).
   - Gata când: evaluarea trece; latența p95 e măsurată și sub 4 s.
5. **Server.** Camera Colyseus cu mașina de stări, mesajele, timpii, reconectarea, limitele; SQLite pentru jucători, Grimoar și cache; serviciul de server pe Railway, legat de GitHub, cu volum pentru SQLite.
   - Gata când: un test automat cu doi clienți fără interfață joacă un meci complet, cu improvizații.
6. **Ecranele clientului.** Design tokens, intrare, alegerea clasei, lobby, pregătire, rezultat, Grimoar.
   - Gata când: două browsere ajung împreună în ecranul de luptă.
7. **Scenă și VFX.** Arena Pixi, Magul și Cavalerul, straturile de efecte, pagina `/vfx-lab`, ritualul de Incantație.
   - Gata când: 60 fps; Vlad aprobă vizual fiecare combinație din `/vfx-lab`.
8. **Lupta completă.** HUD-ul, sloturile, Grimoarul din meci, jurnalul, tooltip-urile, animarea evenimentelor primite de la server.
   - Gata când: criteriul de reușită din Scope e îndeplinit cu doi oameni reali.
9. **Finisare și publicare.** Sunet, `prefers-reduced-motion`, domeniu propriu pe Railway.
   - Gata când: un link trimis unui prieten pornește un meci.

**Mod de lucru cu Claude Code:** o etapă pe sesiune sau două, pe o ramură proprie; la final, testele trec, documentul e actualizat dacă s-a decis ceva nou, iar PR-ul descrie etapa și are un mediu de preview pe Railway. Vlad face merge în `main` (vezi `docs/decisions/0004-dev-flow.md`).

## După prototip

Aceste idei sunt păstrate, dar nu se construiesc acum. Nicio decizie din prototip nu trebuie să le blocheze.

| Subiect | Direcția stabilită |
| --- | --- |
| Bazar | Vrăji unice (nume + seed vizual + istoric de victorii) vândute pe credite; taxă 5%; limită de tranzacții pe zi; mockup existent pe canvas |
| Credite | Din victorii, înfrângeri, misiuni zilnice; plătesc interpretările peste o cotă zilnică gratuită |
| PvE | Golemul și alți monștri ca adversari controlați de server, cu misiuni |
| Clase noi | Fiecare cu element, forme și efecte proprii; elemente noi (umbră, natură) |
| Poziții în arenă | Întâi un experiment cu două distanțe (aproape / departe) în terenul de joc din etapa 3; apoi, poate, 3 rânduri, dacă zona și teleportul cer mai multă profunzime |
| Scara arenei | Adversari tot mai grei, controlați de server, și campioni cu vrăji-semnătură; Golemul e primul |
| Ranguri și titluri | Câștigate din victorii („Ucenic al Cenușii” → „Campion”), doar cosmetice; pregătesc potrivirea după nivel |
| Echipament cosmetic | Piese de personaj (glugi, coifuri, toiege) deblocate din victorii, puse în locul pieselor cut-out; puterea rămâne fixă; se vând apoi în Bazar |
| Crearea personajului | Doar cosmetică: siluetă, culori din paletă, nume, titlu; fără atribute |
| Provocări cu manechinul | Tutorial prin provocări („sparge scutul de gheață cu o Explozie”) |
| Conturi | Autentificare reală, progres, sincronizare între dispozitive |
| Mobil | HUD adaptat pentru ecran vertical; câmpul de text e provocarea principală |
| Discord | Jocul ca Activity în Discord (aplicație web într-un iframe, prin Embedded App SDK), cu același stack: conexiunile prin proxy-ul Discord, logarea cu contul de Discord, HUD-ul adaptat pentru ferestre mici și mobil. Întâi browserul; Discordul după prototip |
| Matchmaking | Clasament și potrivire după nivel |

### Întrebări deschise

- Numele final al jocului („Arena de Cenușă” e de lucru).
- Sunetul: bibliotecă liberă de drepturi sau compoziție proprie.
- Ce model exact se folosește în producție, după măsurătorile de latență și cost din etapa 4.
- Modelul de imagini pentru recuzită: de ales după un test de calitate, stil, cost și latență (ținta: sub 10 s).
- Prețul unui obiect nou în credite și câte credite primește un jucător nou.
- Coeficienții de valoare din simulator (Eschivă = 15 HP, Încetinire = 10, damage întârziat × 0,85, scut propriu × 0,75) sunt estimări; se confirmă sau se corectează cu duelurile din etapa 3.

## Glosar

| Termen | Înțeles | În cod |
| --- | --- | --- |
| Vrajă | orice acțiune ofensivă sau defensivă aruncată în luptă | `Spell` |
| Rună | piesă mecanică din catalog (formă, element, efect) | `Rune` |
| Lexicon | ce înseamnă fiecare rună și ce cuvinte o cheamă | `lexicon` |
| Fragment | cuvintele din incantație care au chemat o rună | `quote` |
| Categorie de respingere | motivul fix pentru care o vrajă e refuzată | `RejectionCategory` |
| Putere / buget | suma costurilor runelor, maximum 100p | `power` |
| Incantație | descrierea scrisă de jucător și ritualul care o transformă în vrajă | `incant` |
| Descifrare | interpretarea descrierii (pe server, cu modelul de limbaj) | `interpret` |
| Improvizație | vraja creată în meci; o singură pe tură | `improvisation` |
| Grimoar | colecția permanentă de vrăji a jucătorului | `grimoire` |
| Pertinentă | exprimabilă prin runele permise clasei | `pertinent` |
| Ajustat | redusă automat ca să încapă în buget | `adjusted` |
| Straturi vizuale | formă, mișcare, impact, paletă | `VisualLayers` |
| Seed | valoare din hash care fixează variațiile vizuale | `seed` |
| Pas | trecerea turei fără acțiune | `pass` |
| Favoare | aprecierea publicului, 0–5, doar cosmetică în prototip | `favor` |
| Recuzită | obiectele care se văd când sunt aruncate: biblioteca desenată și obiectele aduse pe loc | `props` |
| Credit | unitatea cu care se plătește aducerea unui obiect nou | `credits` |
| Crainic | vocea care citește jurnalul turei, din șabloane scrise de mână | `announcer` |
