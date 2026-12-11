# Arhivă

Paginile înlocuite ale design system-ului, neschimbate, cu revizia și data în titlu. Istoria completă, cu fișierele exportate și capturile, e în repo, în `docs/design-archive/design-system/`.

## README — rev1, 11 decembrie 2026

Înlocuit în rev2 de README-ul de mai sus, care adaugă secțiunea „Pentru mockup-uri și cod”. Titlurile de mai jos sunt coborâte cu două niveluri; textul e neschimbat.

Sistemul vizual al prototipului **Arena de Cenușă**: un duel 1v1 pe ture, dark fantasy, în care jucătorii își scriu vrăjile în cuvinte. Stilul e noapte, piatră și aur stins; lumina vine doar din magie. Totul aici e vectorial sau CSS, desenat de mână, fără imagini generate.

**Ierarhia surselor:** `docs/DESIGN.md` (repo `vladvaleanu/gen-rpg`) câștigă în orice conflict. Urmează acest design system (oglindit în `docs/design-system/`), apoi specificațiile ecranelor (`docs/screens/`), apoi mockup-urile, apoi codul. Tokenurile din cod stau în `apps/client/src/theme/tokens.ts` și sunt aceleași ca aici.

#### Cum se folosește

- **Un ecran se compune din componentele de aici,** cu exact aceleași nume (`SpellCard`, `AbilitySlot`, `RuneChip`…), în documente, mockup-uri și cod. Un ecran nu inventează componente: o componentă nouă intră întâi aici.
- **Culorile se iau după rol,** nu după aspect: `panel` pentru panouri, `panel-raised` pentru sloturi și chip-uri, `text` și `text-muted` pentru text, `gold` doar pentru interfață, `fire*` și `frost*` doar pentru vrăji și stări.
- **Textul stă doar pe perechile permise** din secțiunea Fundații (toate ≥ 4,5:1). `hp`, `frost-deep`, `border` și `border-strong` nu sunt niciodată text.
- **Cifrele de joc nu se scriu de mână în interfață:** damage, cost, durată și reîncărcare vin din catalog (`packages/runes`), prin server. Exemplele de aici folosesc valorile reale din catalogul de la revizia 3.
- **Textele finale** ale interfeței stau în `apps/client/src/copy/ro.ts`. Cele de aici arată tonul și locul lor.

#### Principii

1. **Lumina vine din magie.** Fundalurile și panourile sunt întunecate și mate. Ce strălucește e o vrajă, o stare sau accentul unic al ecranului.
2. **Un singur accent puternic pe ecran:** vraja activă sau butonul de confirmare. Restul e contur și text.
3. **Aurul e al interfeței, elementele sunt ale magiei.** Un buton de lobby e aur; butonul de aruncare al unei vrăji de foc e foc.
4. **Informația critică se citește dintr-o privire:** HP, mană, stări, timp. Restul stă în tooltip-uri, cu valoarea exactă și durata.
5. **Nimic nu arată a mașină.** Fără spinner, fără bară cu procente, fără „Se încarcă”. Așteptarea e un ritual: cercul de rune, cerneala, runele care se așază.
6. **Dark fantasy elegant, fără kitsch:** fără rame aurii ornamentate, fără particule în exces, fără glow pe text, fără degradeuri mov-albastre, fără stele magice.

#### Ton și text

Scurt, direct, la persoana a doua, în limbaj de joc. Fără exclamații, fără emoji.

| Așa | Nu așa |
| --- | --- |
| Ai nevoie de 4 mană, ai 3. | Mană insuficientă pentru această acțiune! |
| Incantația s-a risipit. | Eroare: timpul de răspuns a expirat. |
| Focul nu știe să vindece. Încearcă un scut de cenușă. | Vraja nu este pertinentă pentru clasa selectată. |
| Grimoarul nu vede o vrajă aici. Spune ce arunci și cum lovește. | Nu am putut genera o vrajă. |
| Timpul stă cât canalizezi. | Timpul se oprește cât AI-ul analizează. |
| Incantează | Analizează · Generează · Rafinează |

- **Vocabular:** incantație, a descifra, rune, a canaliza, grimoar, improvizație, Pas.
- **Interzis oriunde în interfață:** „AI”, „prompt”, „model”, „generare”, „Se generează”, „Se încarcă”, „analiză”, spinner, bară de progres cu procente, emoji, exclamații.
- **Majuscule:** doar la începutul frazei și la nume proprii („Mag de Cenușă”, „Grimoar”). Butoanele sunt verbe: „Incantează”, „Aruncă”, „Creează cameră”, „Păstrează în Grimoar”.
- **Numele vrăjilor:** 2–4 cuvinte, majusculă doar la primul („Lance de jar”, „Zid de brumă”), primul cuvânt un obiect al lumii. Se scriu în Cinzel, în miezul elementului.
- **Fragmentele** din textul jucătorului apar între ghilimele românești: „care explodează” → Explozie. Le vede doar autorul.
- **Diacritice corecte:** ș și ț cu virgulă dedesubt (U+0219, U+021B), niciodată cu sedilă.
- **Unități:** „3 mană”, „2 ture”, „26 damage”, „scut 25”. Cifrele mici singure în celulă (slot, bară) sunt în JetBrains Mono.

#### Fundații pe scurt

- **Suprafețe:** `bg` (aplicație, câmpuri, piste) → `panel` (panouri, la 90% peste scenă) → `panel-raised` (sloturi, chip-uri, tooltip). Adâncimea vine din aceste trepte; doar ce plutește (Tooltip) are umbra `shadow-float`.
- **Contururi:** 1 px `border` pe panouri, `border-strong` pe controale. Panoul activ primește marginea de sus `gold`; nicio altă margine colorată.
- **Raze:** `radius-sm` 6 px chip-uri, `radius-md` 10 px butoane, sloturi, câmpuri, `radius-lg` 14 px panouri și carduri, `radius-xl` 16 px dock-ul de jos, `radius-round` doar portrete.
- **Spațiere:** grilă de 4 px, de la `space-1` (4) la `space-12` (48). HUD-ul stă la `space-6` (24) de margini.
- **Tipografie:** Cinzel 600/700 pentru titluri, nume de vrăji și cifre mari de damage; Inter 400/500/600 pentru interfață; JetBrains Mono 500 pentru cifre mici. Nimic sub 12 px.
- **Focus:** inel `text` de 2 px la 2 px distanță; selecția e `gold`. Cele două nu se confundă.
- **Mișcare:** ritmul luptei din document (rune la 150 ms, ritual 1,2–10 s, lansare 150–300 ms, zbor 400–700 ms, impact 300 ms cu oprire de 60 ms, tremur 2–4 px, tresărire 6–8 px). Sub `prefers-reduced-motion`, mișcarea dispare, sensul rămâne.

#### Iconografie

- Vectoriale, desenate de mână, pe grilă de 24 px, linie de 1,8 px, capete rotunjite, fără umplere. Piatra de mană e singurul romb plin.
- Fiecare rună are iconița ei, într-un romb; fiecare stare refolosește iconița runei care a dat-o, plus cifra de ture. Arsura și Bazinul, amândouă de foc, se deosebesc prin desen, nu prin culoare.
- Culoare: neutre `text-muted`, de interfață `gold`, de stare în culoarea elementului.
- Fără stele magice, scântei decorative, emoji sau iconițe de încărcare.

#### Accesibilitate

- Text ≥ 4,5:1, semne ≥ 3:1, verificate în CI (`apps/client/src/theme/tokens.test.ts`).
- Ținte de minimum 44 × 44 px. Tastatură: `1`–`7` aleg sloturile, `Enter` incantează, `Space` confirmă tura, `Esc` închide și deselectează.
- Nicio stare doar prin culoare: reîncărcarea are cifra de ture, mana insuficientă are cifra lipsă, „Ajustat” are iconiță și text, runa tăiată e tăiată.
- Rezultatul incantației, refuzurile și finalul turei se anunță cu `aria-live`.

#### Așa / nu așa

| Așa | Nu așa |
| --- | --- |
| Un singur buton plin pe ecran | Două butoane pline alăturate |
| Numele vrăjii în `fire-core` pe `panel` | Titlu de secțiune în `fire` |
| Cifra de HP în `text`, lângă bară | Cifra de HP albă peste umplerea roșie |
| Refuz în `text`, cu iconița cercului crăpat | Refuz în roșu, cu „Eroare” |
| Cercul de rune care se rotește lent cât durează descifrarea | Spinner, „Se încarcă…”, bară cu procente |
| Runa tăiată, cu fragmentul care a cerut-o | Runa scoasă fără urmă |
| Chip-uri cu rază de 6 px | Pastile rotunde, carduri cu bandă colorată pe stânga |

## README — rev2, 11 decembrie 2026

Înlocuit în rev3. Titlurile de mai jos sunt coborâte cu două niveluri; textul e neschimbat. Previzualizarea din rev2 e în repo, în `docs/design-archive/design-system/rev2-2026-12-11/`.

- **Artefact:** [„Arena de Cenușă — design system”](https://claude.ai/artifact/MpsRM9v9ArLbkoKAtK9GPa), slug
  `a8a5cd7c-d032-4984-8e16-3cdfd33826b9`, tipul Design System
- **Versiunea artefactului la arhivare:** `1797020904-7476`
- **Stare:** aprobată de Vlad (PR #39, 11 dec 2026). Următoarea revizie trece `border-strong` la `#6F5D99` și adaugă componentele propunerilor adoptate.
- **Capturi:** `captures/`, câte una pe componentă și coperta, randate local cu Edge headless din aceleași fișiere,
  la 960 px lățime.

#### Pagini

| Fișier | Titlu în artefact | Ce conține |
| --- | --- | --- |
| `README.md` | (pagina principală) | ca în rev1, plus „Pentru mockup-uri și cod” |
| `01-foundations.md` | Fundații | neschimbat față de rev1 |
| `02-motion.md` | Mișcare | ritmul luptei și al incantației, timpii interfeței, curbe, mișcare redusă |
| `03-components.md` | Componente | neschimbat față de rev1 |
| `99-archive.md` | Arhivă | README-ul din rev1, neschimbat, cu revizia și data în titlu |
| `components/<Nume>/README.md` | pagina componentei | anatomie, stări, date, tastatură, accesibilitate, text (din `docs/design-system/components.md`) |
| `components/<Nume>/preview.html` | previzualizarea | componenta în toate stările |
| `components/Cover/preview.html` | coperta | numele, paleta și cercul de rune |
| `components/bundle.css` | — | stilurile de referință ale componentelor (clasele `ac-*`) |
| `components/bundle.js` | — | `window.Arena`: iconițele, portretele și cercul de rune |
| `tokens.json`, `tokens.css` | Culori, Tipografie… | tokenurile; `tokens.css` le dă ca variabile CSS |
| `design-system.json` | — | indexul artefactului |

Componentele, cu previzualizare și pagină: AbilitySlot, Button, ClassCard, FailureMessage, HpBar,
IncantationField, ManaPips, NamePlate, Panel, ResultSummary, RoomCode, RuneChip, RuneCircle, SpellCard,
StatusChip, Tooltip, TurnLogEntry, TurnTimer.

#### Ce s-a schimbat față de rev1

- Cele 18 componente au previzualizare cu toate stările și pagină proprie.
- Coperta și secțiunea Mișcare.
- `tokens.json` are trei timpi noi ai ritualului: `dur-circle-turn` (12 s), `dur-dissipate` (400 ms),
  `dur-ink-retract` (600 ms), ca în `apps/client/src/theme/tokens.ts`.
- `tokens.css`, `bundle.css` și `bundle.js`, ca un mockup să poată folosi aceleași stiluri.
- README-ul primește secțiunea „Pentru mockup-uri și cod”; versiunea din rev1 e în pagina Arhivă.
- Între rev1 și rev2, pagina artefactului a salvat o versiune (`1797020273-7622`); rev2 a înlocuit peste ea
  `README.md`, `design-system.json` și `tokens.json`. Dacă Vlad a modificat ceva în aceste trei fișiere
  direct în pagină în acel interval, modificarea nu mai e în versiunea curentă.

Iconițele de rune și de stări sunt cele de lucru; setul final vine din explorările vizuale.

## Fundații — rev2, 11 decembrie 2026

Înlocuit în rev3. Titlurile de mai jos sunt coborâte cu două niveluri; textul e neschimbat. Previzualizarea din rev2 e în repo, în `docs/design-archive/design-system/rev2-2026-12-11/`.

Culori, tipografie, spațiere, raze, contururi, elevație, iconițe și accesibilitate. Valorile din cod
stau în `apps/client/src/theme/tokens.ts`; culorile sunt identice cu tabelul „Culori” din
`docs/DESIGN.md`, care rămâne sursa lor.

#### Pe scurt

- Noapte, piatră, aur stins. **Lumina vine doar din magie.**
- **Aurul e pentru interfață**, culorile elementelor doar pentru vrăji și stări.
- **Un singur accent puternic pe ecran**: vraja activă sau butonul de confirmare.
- Text de cel puțin **4,5:1** pe fondul lui; semne fără text (bare, iconițe, focus) de cel puțin **3:1**.
- O stare se recunoaște după **iconiță și text**, nu doar după culoare.

#### Culori

Un singur tem: noaptea. Fără temă luminoasă în prototip.

##### Suprafețe și linii

| Token | Valoare | Rol | Unde |
| --- | --- | --- | --- |
| `bg` | `#0B0A10` | fundalul aplicației | ecranele din afara luptei, câmpurile de text, pistele barelor |
| `sky` | `#0E0C16` | cerul scenei | doar scena Pixi și manechinul din Grimoar |
| `panel` | `#15111D` | panou | plăcile de nume, dock-ul de jos, cardurile mari |
| `panel-raised` | `#1E1A28` | suprafață ridicată | sloturi, chip-uri, tooltip-uri, rânduri de jurnal |
| `border` | `#3A3145` | contur | marginea panourilor, separatoare |
| `border-strong` | `#4A3E66` | contur activ | câmpuri de text, butoane secundare, sloturi |

Panourile de peste scenă folosesc `panel` la 90% opacitate (`opacity.overlayPanel`), ca arena să se
simtă dedesubt. Nimic altceva nu e transparent.

##### Text și semnale

| Token | Valoare | Rol | Nu se folosește pentru |
| --- | --- | --- | --- |
| `text` | `#F1ECE2` | text principal, cifre, inelul de focus | — |
| `text-muted` | `#A69CB8` | etichete, text secundar, iconițe neutre | informație critică singură (HP, mană, timp) |
| `gold` | `#E2B65C` | accent de interfață: titluri de secțiune, selecție, butonul principal | magie, VFX, stări |
| `hp` | `#C8403F` | umplerea barei de viață | text (3,8:1 pe `panel`), erori |
| `mana` | `#6FA8FF` | pietre de mană, costuri | alte cifre |
| `ok` | `#7BD88F` | „Pertinentă”, confirmări | decor |

Nu există o culoare de eroare. Un refuz e o întâmplare din lume, nu o eroare de formular: se spune în
text (`text`), cu iconiță (`text-muted`), fără roșu. Roșul înseamnă doar viață.

##### Elementele

| Element | Miez (`*-core`) | Principal | Adânc (`*-deep`) |
| --- | --- | --- | --- |
| Foc | `fire-core` `#FFE2A8` | `fire` `#FF9A4D` | `fire-deep` `#FF7A3D` |
| Ger | `frost-core` `#E3F4FF` | `frost` `#7CC8FF` | `frost-deep` `#2E5A7A` |

- **Unde apar:** VFX, numele vrăjilor, chip-ul runei de element, iconițele și chip-urile de stare, butonul
  de aruncare al vrăjii. **Nu apar** pe rame, titluri, navigație, butoane de interfață.
- **Miezul** e pentru numele vrăjii și cifra de damage (cel mai luminos punct). **Principalul** e pentru
  rune, stări și iconițe. **Adâncul** e umbra efectului și fondul scutului.
- `frost-deep` nu e niciodată text (2,5:1 pe `panel`); pe el se scrie cu `text`.
- Elementul vine din clasa celui care aruncă: o Arsură e mereu de foc, o Încetinire mereu de ger, un
  Scut ia elementul celui care l-a pus.
- **Butonul de aruncare**: foc = plin `fire-deep` cu text `bg`; ger = plin `frost` cu text `bg`
  (`frost-deep` e prea închis pentru cerneală închisă). Butonul principal de interfață: plin `gold`,
  text `bg`.

##### Perechi permise pentru text (≥ 4,5:1)

Orice altă pereche e interzisă pentru text. Testul `apps/client/src/theme/tokens.test.ts` le verifică pe
toate.

| Text \ Fond | `bg` | `sky` | `panel` | `panel-raised` |
| --- | --- | --- | --- | --- |
| `text` | 16,75 | 16,47 | 15,79 | 14,46 |
| `text-muted` | 7,58 | 7,45 | 7,14 | 6,54 |
| `gold` | 10,40 | 10,23 | 9,81 | 8,98 |
| `mana` | 8,19 | 8,05 | 7,72 | 7,07 |
| `ok` | 11,32 | 11,14 | 10,68 | 9,78 |
| `fire-core` | 15,68 | 15,42 | 14,78 | 13,53 |
| `fire` | 9,37 | 9,22 | 8,83 | 8,09 |
| `fire-deep` | 7,61 | 7,48 | 7,17 | 6,57 |
| `frost-core` | 17,51 | 17,22 | 16,51 | 15,12 |
| `frost` | 10,86 | 10,68 | 10,23 | 9,37 |

Pe umpleri:

| Text | Fond | Raport | Folosire |
| --- | --- | --- | --- |
| `bg` | `gold` | 10,40 | butonul principal de interfață |
| `bg` | `fire-deep` | 7,61 | „Aruncă”, Mag de Cenușă |
| `bg` | `frost` | 10,86 | „Aruncă”, Cavaler de Ger |
| `text` | `frost-deep` | 6,24 | text pe fond de scut de gheață |
| `text` | `border` | 10,46 | tasta de pe slot (1–7) |

**Interzise ca text:** `hp` (3,77 pe `panel`), `frost-deep` (2,53), `border` (1,51), `border-strong` (1,92).
Cifra de HP se scrie cu `text`, lângă bară, nu peste umplerea roșie (`text` pe `hp` are 4,19:1).

##### Semne fără text (≥ 3:1)

| Semn | Pe | Raport |
| --- | --- | --- |
| umplerea `hp` | pista `bg` / `panel` | 4,00 / 3,77 |
| piatra de mană `mana` (plină și conturul celei goale) | `panel` | 7,72 |
| umplerea `gold` a barei de echilibru | pista `bg` | 10,40 |
| conturul `gold` al slotului selectat | `panel-raised` | 8,98 |
| inelul de focus `text` | `bg` / `panel` / `panel-raised` | 16,75 / 15,79 / 14,46 |
| iconițe `fire` / `frost` / `text-muted` | `panel-raised` | 8,09 / 9,37 / 6,54 |

`border-strong` are 1,92:1 pe `panel`: un control desenat doar cu el (câmpul de text, butonul secundar)
trebuie să aibă și etichetă vizibilă și fond diferit de panou. Vezi propunerea de mai jos.

#### Tipografie

Trei familii, încărcate de pe Google Fonts cu `display=swap`; fallback-urile sunt în `fonts.*.stack`.

| Familie | Greutăți | Pentru |
| --- | --- | --- |
| Cinzel | 600, 700 | titluri, nume de vrăji, cifre mari de damage. Nu pentru text lung |
| Inter | 400, 500, 600 | tot textul de interfață |
| JetBrains Mono | 500 | valori numerice mici: HP, mană, costuri, timp, codul camerei |

##### Scara

| Stil (`typeScale`) | Familie | Mărime / rând | Greutate | Folosire |
| --- | --- | --- | --- | --- |
| `damage` | Cinzel | 44 / 1 | 700 | cifra de damage din scenă, cu contur `bg` de 4 px |
| `titleXl` | Cinzel | 32 / 1,1 | 700 | „Victorie”, titlul ecranului de rezultat |
| `titleLg` | Cinzel | 26 / 1,15 | 700 | „Tura 7”, titlul unui ecran |
| `titleMd` | Cinzel | 20 / 1,2 | 700 | numele vrăjii pe `SpellCard`, numele clasei pe `ClassCard` |
| `titleSm` | Cinzel | 18 / 1,25 | 700 | numele jucătorului pe `NamePlate` |
| `spellName` | Cinzel | 16 / 1,25 | 600 | numele vrăjii în jurnal și în tooltip |
| `section` | Cinzel | 15 / 1,3 | 700 | eticheta de secțiune în `gold` („Grimoar”) |
| `body` | Inter | 16 / 1,5 | 400 | câmpul de incantație, paragrafe scurte |
| `ui` | Inter | 14 / 1,43 | 500 | butoane secundare, etichete de rând |
| `uiStrong` | Inter | 14 / 1,43 | 600 | butonul principal, chip-uri importante |
| `label` | Inter | 13 / 1,38 | 500 | runele, stările, mesajele de refuz |
| `caption` | Inter | 12 / 1,33 | 400 | text secundar, contorul de caractere |
| `code` | JetBrains Mono | 28 / 1,1 | 500 | codul camerei, spațiere 0,12em |
| `numMd` | JetBrains Mono | 15 / 1,33 | 500 | timpul turei, „80 / 100” la echilibru |
| `numSm` | JetBrains Mono | 12 / 1,33 | 500 | costul pe slot, HP-ul, mana |

- Nimic sub 12 px. Fără text cu majuscule spațiate, fără glow pe text.
- Majusculă doar la începutul frazei și la nume proprii („Mag de Cenușă”). Numele vrăjilor: majusculă
  doar la primul cuvânt („Lance de jar”).
- Cifrele de lângă text („3 mană”) sunt în mono doar când stau singure într-o celulă (slot, bară); în
  propoziții rămân în Inter.

#### Spațiere

Grilă de 4 px. Valori (`space`):

| Token | px | Folosire tipică |
| --- | --- | --- |
| `space.1` | 4 | între piatră și piatră, între iconiță și cifră |
| `space.2` | 8 | între chip-uri, între sloturi |
| `space.3` | 12 | padding în chip-uri mari, în rânduri de jurnal |
| `space.4` | 16 | padding în carduri și panouri mici |
| `space.5` | 20 | padding în dock-ul de jos |
| `space.6` | 24 | marginea ecranului față de HUD, padding în carduri mari |
| `space.8` | 32 | între blocuri pe ecranele din afara luptei |
| `space.12` | 48 | între secțiuni mari (alegerea clasei, rezultat) |

Ecranul are minimum 1280 px lățime. HUD-ul de luptă stă la 24 px de margini.

#### Raze și contururi

| Token | px | Pentru |
| --- | --- | --- |
| `radii.sm` | 6 | `RuneChip`, `StatusChip`, tasta de pe slot |
| `radii.md` | 10 | `Button`, `AbilitySlot`, câmpuri, `Tooltip`, `FailureMessage` |
| `radii.lg` | 14 | `Panel`, `NamePlate`, `SpellCard`, `ClassCard` |
| `radii.xl` | 16 | dock-ul de jos, `ResultSummary` |
| `radii.round` | 999 | doar portrete (cerc) |

- Chip-urile nu sunt pastile: au 6 px, ca în `docs/DESIGN.md` (mockup-ul vechi folosea pastile).
- Contur de 1 px peste tot (`borders.hairline`). Focus: 2 px, la 2 px distanță (`borders.focus`,
  `borders.focusOffset`).
- Un panou activ (dock-ul în timpul alegerii) primește marginea de sus în `gold`. E singura margine
  colorată; nu există carduri cu bandă colorată pe stânga.

#### Elevație

Adâncimea vine din treptele de lumină ale suprafețelor, nu din umbre.

| Nivel | Suprafață | Contur | Umbră | Exemple |
| --- | --- | --- | --- | --- |
| 0 | `bg` | — | — | fundalul ecranelor, câmpuri, piste |
| 1 | `panel` | `border` | — | panouri, plăci de nume, carduri |
| 2 | `panel-raised` | `border` | — | sloturi, chip-uri, rânduri |
| 3 | `panel-raised` | `border-strong` | `0 8px 24px rgba(0,0,0,.5)` | tooltip, meniuri plutitoare |

#### Accentul unic

Pe ecran există un singur element plin și luminos în același timp:

- **În alegere, fără vrajă selectată:** nimic plin; sloturile sunt neutre.
- **Cu o vrajă selectată:** butonul ei de aruncare (plin, culoarea elementului). Slotul ales are doar
  contur `gold`.
- **În Grimoar și pe ecranele din afara luptei:** butonul principal al ecranului (plin `gold`).
- Al doilea buton de pe ecran e mereu secundar (contur). Două butoane pline alăturate sunt o greșeală.

#### Iconițe

- Desenate de mână, vectoriale, pe grilă de 24 px, linie de 1,8 px, capete rotunjite, fără umplere
  (excepție: piatra de mană, romb plin). La 16 px, linia rămâne 1,8.
- Culoarea iconiței urmează regula culorilor: neutre în `text-muted`, de interfață în `gold`, de stare în
  culoarea elementului.
- **Rune:** fiecare rună are o iconiță proprie, așezată într-un romb (pătrat rotit 45°), ca în mockup.
  Formele: săgeată (Proiectil), val (Val), meteor (Puls), inel (Orbită). Elementele: flacără (Foc),
  fulg (Ger). Efectele: stea spartă (Explozie), flacără pe țintă (Arsură), baltă (Bazin), mână
  înghețată (Încetinire), scut (Scut), vârf care trece prin linie (Străpungere), două săgeți
  (Rafală), siluetă punctată (Eschivă).
- **Stări:** aceleași desene ca runele care le dau, plus cifra de ture. O stare se recunoaște fără
  culoare: Arsură și Bazin, amândouă de foc, au desene diferite.
- **Interzise:** stele magice, scântei decorative, emoji, iconițe generice de „încărcare”.
- Fiecare iconiță care transmite ceva are un nume accesibil (`aria-label` sau text vizibil alături).
  Cele decorative au `aria-hidden="true"`.

#### Accesibilitate

- **Contrast:** doar perechile din tabelele de mai sus. Testul de contrast rulează în CI.
- **Focus:** fiecare element interactiv are inel de focus vizibil (`text`, 2 px, la 2 px distanță),
  diferit de selecție (`gold`). Focus-ul nu se ascunde niciodată; se afișează doar la tastatură
  (`:focus-visible`).
- **Tastatură:** `1`–`7` aleg sloturile, `Enter` incantează (în câmp), `Space` confirmă tura, `Esc`
  închide tooltip-ul și deselectează. Ordinea de tab urmează ordinea vizuală: placa ta, câmpul, sloturile,
  cardul vrăjii.
- **Ținte:** minimum 44 × 44 px (butoane 44, sloturi 56).
- **Stări prin iconiță:** nicio informație doar prin culoare (stări, reîncărcare, mană insuficientă,
  „Ajustat”, rune tăiate).
- **Anunțuri:** rezultatul incantației, refuzurile și finalul turei se anunță prin `aria-live="polite"`;
  doar „Incantația s-a risipit.” și sfârșitul meciului sunt `assertive`.
- **Mișcare redusă:** vezi secțiunea Mișcare. Nimic nu depinde de animație ca să fie înțeles.
- **Limbă:** `lang="ro"` pe document; diacritice corecte (ș, ț cu virgulă).

#### Propuneri pentru DESIGN.md

Valorile de mai sus sunt exact cele din document. Ce ar merita schimbat, cu acordul lui Vlad:

1. **`border-strong` → `#6F5D99`.** Acum are 1,92:1 pe `panel` și 2,04:1 pe `bg`, sub pragul de 3:1 pentru
   conturul unui control (WCAG 1.4.11). `#6F5D99` păstrează nuanța și dă 3,28:1 pe `panel`, 3,48:1 pe
   `bg`, 3,00:1 pe `panel-raised`.
2. **Chip-uri cu rază de 6 px**, nu pastile, cum le arăta mockup-ul: documentul spune 6–10 px pe
   chip-uri. De confirmat că pastilele nu erau o alegere voită pentru stări.
3. **Butonul de aruncare al Cavalerului** e plin `frost`, nu `frost-deep`: de trecut în „Reguli de
   compoziție” care ton din element umple butonul principal.

## Mișcare — rev2, 11 decembrie 2026

Înlocuit în rev3. Titlurile de mai jos sunt coborâte cu două niveluri; textul e neschimbat. Previzualizarea din rev2 e în repo, în `docs/design-archive/design-system/rev2-2026-12-11/`.

Ritmul luptei, al incantației și al interfeței. Timpii de joc vin din `docs/DESIGN.md`
(„Incantația” și „VFX procedural”); timpii de interfață sunt ai design system-ului. În cod:
`motion` și `reducedMotion` din `apps/client/src/theme/tokens.ts`.

#### Principii

- **Mișcarea spune ce s-a întâmplat.** Fiecare animație de luptă arată un eveniment primit de la server
  (`turn.resolved`). Clientul nu animă nimic ce serverul n-a decis.
- **Ritual, nu așteptare.** Timpul de descifrare e o buclă fără cusătură (cercul de rune), nu un indicator
  de încărcare. Nicio animație generică de așteptare.
- **Scurt în interfață, ritmat în scenă.** Butoanele și panourile răspund în sub 200 ms; scena are timp de
  respirație (2–3 s pe tură).
- **Mișcare redusă = același sens, fără deplasare.** Nimic nu se înțelege doar din animație.

#### Lupta (VFX)

| Moment | Token | Valoare | Ce se vede |
| --- | --- | --- | --- |
| Lansare | `motion.launchMs` | 150–300 ms | arma pulsează, vraja se desprinde |
| Zbor | `motion.flightMs` | 400–700 ms | forma vrăjii pe mișcarea ei (dreaptă, arc, spirală…), easing `flight` |
| Impact | `motion.impactMs` | 300 ms | explozie, erupție, cioburi, inel de șoc sau îngheț |
| Oprire la impact | `motion.hitStopMs` | 60 ms | scena îngheață o clipă la contact |
| Tremur de ecran | `motion.screenShakePx` | 2–4 px | scurt, doar la impact |
| Tresărirea țintei | `motion.recoilPx` | 6–8 px | ținta se dă înapoi și revine, cu un flash scurt în culoarea elementului |
| Cifra de damage | `motion.ui.damageNumberMs` | 900 ms | apare deasupra țintei în Cinzel 44, contur `bg`, urcă 16 px și se stinge |
| Efect persistent | — | până la final de tură | bazinul rămâne pe teren, flăcările mici pe țintă |
| O tură întreagă | `motion.presentationMs` | 2–3 s | apărare → Pulsuri → vrăji noi → final de tură |

Ordinea din scenă urmează fazele din document: scuturile și eschivele apar primele, apoi Pulsurile din
tura trecută, apoi ambele vrăji noi simultan, apoi efectele în timp, apoi regenerarea manei.

#### Incantația

| Moment | Token | Valoare | Ce se vede |
| --- | --- | --- | --- |
| Cerneala | `motion.inkMs` | 0–0,8 s | cuvintele se aprind pe pagină, de la stânga la dreapta, și curg spre cerc |
| Canalizarea | `motion.circleTurnMs` | buclă, până la 10 s; un tur în 12 s | `RuneCircle` cu 4 locașuri goale se rotește lent; arma pulsează |
| Așezarea runelor | `motion.runePlacementStaggerMs` | 150 ms între rune | fiecare rună intră în locașul ei, cu culoarea ei; sub ea se aprinde fragmentul |
| Bara de echilibru | `motion.ui.balanceFillMs` | 450 ms | se umple ca un lichid, easing `liquid` |
| Numele | `motion.ui.nameLetterMs` | 30 ms pe literă | se scrie literă cu literă, ca de mână |
| Gata | `motion.ui.panelMs` | 180 ms | `SpellCard` se fixează în slotul de Improvizație |
| Durată totală | `motion.ritual` | min. 1,2 s, max. 10 s | chiar dacă rezultatul e instant, ritualul ține 1,2 s |

- **Timpul de alegere stă** cât ține ritualul: `TurnTimer` își transformă clepsidra în cercul de rune.
- **Adversarul vede canalizarea:** cercul la picioarele personajului și o aură discretă; pe placa lui de
  nume, „canalizează”. Nu vede textul.
- **Risipire** (peste 10 s sau răspuns invalid): cercul crapă și se stinge în scântei, în 400 ms (`motion.dissipateMs`); apare
  `FailureMessage` cu „Incantația s-a risipit.”.
- **Respingere:** cerneala se retrage din cerc înapoi pe pagină (inversul cernelii, 600 ms, `motion.inkRetractMs`); cuvintele care
  au provocat refuzul se subliniază discret.

#### Interfața

| Ce | Token | Valoare | Easing |
| --- | --- | --- | --- |
| Hover pe butoane și sloturi | `motion.ui.hoverMs` | 120 ms | `standard` |
| Apăsare | `motion.ui.pressMs` | 80 ms | `standard` |
| Apariția unui panou, mesaj, card | `motion.ui.panelMs` | 180 ms | `enter` (opacitate + 4 px pe verticală) |
| Dispariție | `motion.ui.panelMs` | 180 ms | `exit` |
| Tooltip la hover | `motion.ui.tooltipDelayMs` | după 300 ms | `enter`; la focus de tastatură, imediat |
| Urma de damage pe bara de viață | `motion.ui.hpDrainMs` | se scurge în 400 ms, după impact | `standard` |
| Reîncărcarea pe slot | — | cifra se schimbă la final de tură, fără animație de ceas | — |

Ce nu se animă: textul (fără glow, fără pulsații), conturul de focus (apare instant), cifrele de cost.

##### Curbe

| Token | Valoare | Pentru |
| --- | --- | --- |
| `easing.standard` | `cubic-bezier(0.2, 0.7, 0.2, 1)` | interfață |
| `easing.enter` | `cubic-bezier(0, 0, 0.2, 1)` | ce apare |
| `easing.exit` | `cubic-bezier(0.4, 0, 1, 1)` | ce pleacă |
| `easing.flight` | `cubic-bezier(0.3, 0.7, 0.4, 1)` | zborul vrăjii |
| `easing.liquid` | `cubic-bezier(0.45, 0, 0.2, 1)` | bara de echilibru |

#### Mișcare redusă (`prefers-reduced-motion: reduce`)

| În mod normal | Cu mișcare redusă |
| --- | --- |
| Tremur de ecran 2–4 px | fără tremur |
| Tresărirea țintei 6–8 px | fără deplasare; doar flash-ul în culoarea elementului |
| Oprire la impact 60 ms | fără |
| Zborul vrăjii 400–700 ms | vraja apare direct la impact, cu un fade de 150 ms |
| Rune la 150 ms una după alta | toate runele apar deodată, fade 150 ms |
| Cerneala care curge | textul rămâne pe loc |
| Cercul care se rotește | cercul stă pe loc, locașurile pulsează doar în opacitate |
| Bara de echilibru care curge | valoarea finală, direct |
| Numele scris literă cu literă | numele întreg |
| Cifra de damage care urcă | apare pe loc și se stinge |
| Urma de damage care se scurge | dispare după 400 ms, fără tranziție |

- **Durata minimă a ritualului rămâne 1,2 s**: e un timp de percepție, nu o mișcare.
- **Efectele persistente** (bazin, flăcări pe țintă) rămân vizibile, statice.
- Fade-ul de 150 ms (`reducedMotion.fadeMs`) e singura tranziție păstrată.

## Componente — rev2, 11 decembrie 2026

Înlocuit în rev3. Titlurile de mai jos sunt coborâte cu două niveluri; textul e neschimbat. Previzualizarea din rev2 e în repo, în `docs/design-archive/design-system/rev2-2026-12-11/`.

Cele 18 componente ale prototipului, cu numele exacte folosite în documente, mockup-uri și cod. Fiecare are o pagină proprie cu anatomia, toate stările, datele, tastatura, accesibilitatea și textele.

| Componentă | Grup | Ce face | Unde apare |
| --- | --- | --- | --- |
| `Button` | Acțiuni | Buton principal (plin) sau secundar (contur), minimum 44 px | peste tot |
| `Panel` | Structură | Suprafața de bază: panou, card, dock | peste tot |
| `AbilitySlot` | Luptă | Un slot din bara de jos: iconiță, cost, tastă 1–7, reîncărcare | luptă |
| `RuneChip` | Vrăji | O rună (formă, element, efect) cu fragmentul care a chemat-o; tăiată dacă „Ajustat” a scos-o | SpellCard, Tooltip, jurnal |
| `SpellCard` | Vrăji | Vraja descifrată: nume, rune, „Pertinentă”/„Ajustat”, echilibru, cost, reîncărcare, descriere, „Aruncă” | luptă, Grimoar, pregătire |
| `HpBar` | Stare | Bara de viață, cu cifra lângă ea și urma ultimei lovituri | NamePlate |
| `ManaPips` | Stare | 10 pietre de mană, cu cele care se vor cheltui | NamePlate, SpellCard |
| `StatusChip` | Stare | Arsură, Bazin, Încetinire, Scut, Eschivă, Puls în așteptare: iconiță și ture | NamePlate |
| `Tooltip` | Informație | Valoarea exactă și durata, pe orice rună și stare | peste tot |
| `FailureMessage` | Informație | Un singur tipar pentru orice refuz, mană insuficientă și risipire | luptă, Grimoar |
| `NamePlate` | Luptă | Portret, nume, clasă, HP, mană, stări; la adversar, „canalizează” / „a ales” | luptă |
| `TurnTimer` | Luptă | Tura și clepsidra; în timpul incantației, clepsidra devine cercul de rune | luptă |
| `RuneCircle` | Vrăji | Cercul cu 4 locașuri: canalizare, așezarea runelor, crăpare, retragere | TurnTimer, scenă, Grimoar |
| `TurnLogEntry` | Luptă | Un rând din jurnalul turei, pliabil, stânga-sus | luptă |
| `IncantationField` | Vrăji | Câmpul de text, „Incantează” și exemplele clicabile | luptă, Grimoar |
| `ClassCard` | Ecrane | Cardul unei clase: portret, HP, element, frază | alegerea clasei |
| `RoomCode` | Ecrane | Codul de 5 litere: afișat, copiat, introdus | lobby |
| `ResultSummary` | Ecrane | Victorie, înfrângere sau egal, statistici, improvizații, Revanșă | rezultat |

#### Cum se compun ecranele

| Ecran | Componente |
| --- | --- |
| Intrare | Panel, Button, câmp de nume (tiparul din IncantationField) |
| Alegerea clasei | ClassCard ×2, Button |
| Lobby | Panel, RoomCode, Button, NamePlate (doar portret și nume) |
| Pregătire | SpellCard (compact), Button, TurnTimer (doar timp) |
| Luptă | NamePlate ×2, TurnTimer, TurnLogEntry, AbilitySlot ×7, IncantationField, SpellCard, ManaPips, StatusChip, Tooltip, FailureMessage, RuneCircle |
| Rezultat | ResultSummary, SpellCard (compact), Button |
| Grimoar | IncantationField, RuneCircle, SpellCard, FailureMessage, Button |

## Componenta NamePlate — rev2, 11 decembrie 2026

Înlocuit în rev3. Titlurile de mai jos sunt coborâte cu două niveluri; textul e neschimbat. Previzualizarea din rev2 e în repo, în `docs/design-archive/design-system/rev2-2026-12-11/`.

Placa unui luptător: portret, nume, clasă, HP, mană, stări și, la adversar, ce face acum.

**Anatomie**

1. Container: `Panel` `overlay`, lățime 430 px, padding 14 px, rază 14 px; colțul stânga-sus (tu) sau
   dreapta-sus (adversarul).
2. Portret: cerc de 64 px (`sizes.portrait`), vectorial; contur 2 px `gold` la tine, `border-strong` la
   adversar.
3. Nume: Cinzel 18, 700, `text`. Clasă: Inter 12, `text-muted` („Mag de Cenușă”).
4. `HpBar`.
5. `ManaPips` (la adversar: aceleași pietre, fără previzualizare de cost).
6. Rândul de stări: `StatusChip`.
7. Indicatorul adversarului, lângă nume: „canalizează” (cerc de rune mic care se rotește, în culoarea
   elementului lui) sau „a ales” (bifă, `text`). Inter 12, 500.

**Stări**

| Stare | Cum arată |
| --- | --- |
| tu | portret la stânga, contur `gold` |
| adversar, alege | fără indicator |
| adversar, canalizează | „canalizează” cu cercul mic; în scenă, cercul la picioarele lui |
| adversar, a ales | „a ales”, cu bifă |
| se reconectează | portretul la 45%, „se reconectează · 0:48” (60 s de grație) |
| oglindită | la adversar, ordinea e inversată: portretul la dreapta, barele aliniate la dreapta |

**Date:** numele jucătorului, clasa, HP-ul, mana, stările, starea adversarului
(`idle` / `channeling` / `ready` din `opponent.status`), timpul de reconectare.

**Accesibilitate:** `<section aria-label="Tu">` și `<section aria-label="Adversarul">`; schimbarea
indicatorului se anunță politicos („Adversarul a ales.”). Fără niveluri: prototipul nu are progres.

## Componenta TurnLogEntry — rev2, 11 decembrie 2026

Înlocuit în rev3. Titlurile de mai jos sunt coborâte cu două niveluri; textul e neschimbat. Previzualizarea din rev2 e în repo, în `docs/design-archive/design-system/rev2-2026-12-11/`.

Un rând din jurnalul turei. Jurnalul e compact, în colțul stânga-sus al arenei, pliabil.

**Anatomie**

1. Tura: „T7”, JetBrains Mono 12, `text-muted`.
2. Cine: „Tu” sau numele adversarului, Inter 12, 600.
3. Vraja: numele (Cinzel 16, 600, în miezul elementului) și iconițele runelor (16 px).
4. Rezultatul: Inter 13, `text` („26 damage, Arsură 2 ture”), cu iconițele stărilor.

**Variante**

| Variantă | Exemplu |
| --- | --- |
| vraja ta | T7 · Tu · Lance de jar → 26 damage, Arsură 2 ture |
| vraja adversarului | T7 · Andrei · Lamă rece → 16 damage, ignoră scutul |
| efect de final de tură | T7 · Arsură → 6 damage |
| sistem | T7 · Andrei trece tura. · +3 mană |

**Stări**

| Stare | Cum arată |
| --- | --- |
| tura curentă | text `text`, fond `panel-raised` |
| ture vechi | text `text-muted`, fără fond |
| jurnal pliat | doar ultimul rând, cu butonul „Jurnal” (44 px) care îl deschide |
| jurnal deschis | toate turele, cele noi sus, defilare |

**Date:** evenimentele din `turn.resolved`, în ordinea lor: cine, ce vrajă (nume și rune), țintă, damage,
stări aplicate, scuturi, regenerare.

**Tastatură:** butonul „Jurnal” are `aria-expanded`; lista deschisă e focalizabilă și se derulează cu săgețile.

**Accesibilitate:** lista e `role="log"` cu `aria-live="polite"`: fiecare tură nouă se anunță o dată.

**Text:** propoziții scurte, la persoana a doua pentru tine („Ai trecut tura.”). Adversarul apare doar cu
numele vrăjii și runele, niciodată cu textul lui.

## Componenta RoomCode — rev2, 11 decembrie 2026

Înlocuit în rev3. Titlurile de mai jos sunt coborâte cu două niveluri; textul e neschimbat. Previzualizarea din rev2 e în repo, în `docs/design-archive/design-system/rev2-2026-12-11/`.

Codul de 5 litere al unei camere: afișat, copiat sau introdus.

**Anatomie**

1. 5 celule de 48 × 56 px, `panel-raised`, contur `border-strong`, rază 10 px, 8 px între ele.
2. Litera: JetBrains Mono 28, 500, `text`, spațiere 0,12em.
3. Acțiunea: la afișare, `Button` secundar „Copiază linkul”; la introducere, `Button` principal „Intră”.
4. Indiciul: Inter 12, `text-muted` („Trimite linkul sau codul adversarului.”).

**Alfabet:** A–Z fără O și I (fără cifre): `ABCDEFGHJKLMNPQRSTUVWXYZ`. Literele mici se transformă în
majuscule; orice alt caracter se ignoră.

**Stări**

| Stare | Cum arată |
| --- | --- |
| afișat | celulele pline; codul poate fi selectat |
| copiat | butonul spune „Link copiat”, cu bifă, 2 s |
| introducere, gol | celule cu contur punctat, cursorul în prima |
| introducere, parțial | celulele completate pline, următoarea cu inel de focus |
| complet | „Intră” devine principal |
| cameră negăsită / plină | `FailureMessage` sub celule; codul rămâne, editabil |
| aștepți adversarul | codul afișat, iar alături locul gol al adversarului din lobby |

**Date:** codul, linkul de invitație, starea introducerii, rezultatul încercării.

**Tastatură:** scrii direct literele; `Backspace` șterge; lipirea unui link sau a unui cod extrage codul;
`Enter` intră.

**Accesibilitate:** la afișare, `aria-label` cu literele despărțite („K V R T M”); la introducere, un singur
`<input>` cu `aria-label="Codul camerei, 5 litere"`, desenat în 5 celule.

## Componenta ResultSummary — rev2, 11 decembrie 2026

Înlocuit în rev3. Titlurile de mai jos sunt coborâte cu două niveluri; textul e neschimbat. Previzualizarea din rev2 e în repo, în `docs/design-archive/design-system/rev2-2026-12-11/`.

Rezultatul meciului: victorie, înfrângere sau egal, cifrele, improvizațiile și ce urmează.

**Anatomie**

1. Container: `Panel` cu rază 16 px, centrat, lățime 720 px, padding 32 px.
2. Titlul: „Victorie”, „Înfrângere” sau „Egal”, Cinzel 32, 700, `text`.
3. Subtitlul: Inter 14, `text-muted` („În 6 ture.”).
4. Cifrele: damage total și vraja cea mai puternică (nume în miezul elementului, damage în Cinzel 20).
5. Improvizațiile tale: `SpellCard` `compact`, fiecare cu `Button` secundar „Păstrează în Grimoar”.
6. Acțiunile: „Revanșă” (principal, `interface`) și „Înapoi în lobby” (secundar).

**Stări**

| Stare | Cum arată |
| --- | --- |
| victorie / înfrângere / egal | doar titlul se schimbă; fără confetti, fără culori noi |
| fără improvizații | un rând în `text-muted`: „N-ai improvizat în meciul ăsta.” |
| una păstrată | cardul ei arată „Păstrată” cu bifă; celelalte butoane „Păstrează” se dezactivează (se poate păstra una) |
| adversarul a plecat | subtitlul spune de ce („Adversarul a părăsit meciul.”) |
| revanșă cerută | „Revanșă” rămâne apăsat; „Adversarul vrea revanșă.” când celălalt a cerut-o |

**Date:** rezultatul (`match.finished`), turele, damage-ul total, vraja cea mai puternică, improvizațiile
tale (doar ale tale), care a fost păstrată, cererea de revanșă.

**Tastatură:** focusul pornește pe titlu; `Tab` trece prin improvizații, apoi prin acțiuni.

**Accesibilitate:** titlul e `h1`, anunțat `assertive` la intrare; fiecare improvizație e un `<article>`.
