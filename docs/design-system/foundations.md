# Fundații

Culori, tipografie, spațiere, raze, contururi, elevație, iconițe și accesibilitate. Valorile din cod
stau în `apps/client/src/theme/tokens.ts`; culorile sunt identice cu tabelul „Culori” din
[`../DESIGN.md`](../DESIGN.md), care rămâne sursa lor.

## Pe scurt

- Noapte, piatră, aur stins. **Lumina vine doar din magie.**
- **Aurul e pentru interfață**, culorile elementelor doar pentru vrăji și stări.
- **Un singur accent puternic pe ecran**: vraja activă sau butonul de confirmare.
- Text de cel puțin **4,5:1** pe fondul lui; semne fără text (bare, iconițe, focus) de cel puțin **3:1**.
- O stare se recunoaște după **iconiță și text**, nu doar după culoare.

## Culori

Un singur tem: noaptea. Fără temă luminoasă în prototip.

### Suprafețe și linii

| Token | Valoare | Rol | Unde |
| --- | --- | --- | --- |
| `bg` | `#0B0A10` | fundalul aplicației | ecranele din afara luptei, câmpurile de text, pistele barelor |
| `sky` | `#0E0C16` | cerul scenei | doar scena Pixi și manechinul din Grimoar |
| `panel` | `#15111D` | panou | plăcile de nume, dock-ul de jos, cardurile mari |
| `panel-raised` | `#1E1A28` | suprafață ridicată | sloturi, chip-uri, tooltip-uri, rânduri de jurnal |
| `border` | `#3A3145` | contur | marginea panourilor, separatoare |
| `border-strong` | `#6F5D99` | contur activ | câmpuri de text, butoane secundare, sloturi |

Panourile de peste scenă folosesc `panel` la 90% opacitate (`opacity.overlayPanel`), ca arena să se
simtă dedesubt. Nimic altceva nu e transparent.

### Text și semnale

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

### Elementele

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

### Perechi permise pentru text (≥ 4,5:1)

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

**Interzise ca text:** `hp` (3,77 pe `panel`), `frost-deep` (2,53), `border` (1,51), `border-strong` (3,28).
Cifra de HP se scrie cu `text`, lângă bară, nu peste umplerea roșie (`text` pe `hp` are 4,19:1).

### Semne fără text (≥ 3:1)

| Semn | Pe | Raport |
| --- | --- | --- |
| umplerea `hp` | pista `bg` / `panel` | 4,00 / 3,77 |
| piatra de mană `mana` (plină și conturul celei goale) | `panel` | 7,72 |
| umplerea `gold` a barei de echilibru | pista `bg` | 10,40 |
| conturul `gold` al slotului selectat | `panel-raised` | 8,98 |
| inelul de focus `text` | `bg` / `panel` / `panel-raised` | 16,75 / 15,79 / 14,46 |
| iconițe `fire` / `frost` / `text-muted` | `panel-raised` | 8,09 / 9,37 / 6,54 |

`border-strong` (`#6F5D99`) are 3,48:1 pe `bg`, 3,28:1 pe `panel` și 3,00:1 pe `panel-raised`: conturul unui
control se vede fără ajutor, dar nu e niciodată text.

## Tipografie

Trei familii, servite de serverul nostru împreună cu clientul (pachetele `@fontsource`, `font-display: swap`), nu de pe Google Fonts: nicio cerere nu iese din arenă (decizia 0012). Fallback-urile sunt în `fonts.*.stack`.

| Familie | Greutăți | Pentru |
| --- | --- | --- |
| Cinzel | 600, 700 | titluri, nume de vrăji, cifre mari de damage. Nu pentru text lung |
| Inter | 400, 500, 600 | tot textul de interfață |
| JetBrains Mono | 500 | valori numerice mici: HP, mană, costuri, timp, codul camerei |

### Scara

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

## Spațiere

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

## Raze și contururi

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

## Elevație

Adâncimea vine din treptele de lumină ale suprafețelor, nu din umbre.

| Nivel | Suprafață | Contur | Umbră | Exemple |
| --- | --- | --- | --- | --- |
| 0 | `bg` | — | — | fundalul ecranelor, câmpuri, piste |
| 1 | `panel` | `border` | — | panouri, plăci de nume, carduri |
| 2 | `panel-raised` | `border` | — | sloturi, chip-uri, rânduri |
| 3 | `panel-raised` | `border-strong` | `0 8px 24px rgba(0,0,0,.5)` | tooltip, meniuri plutitoare |

## Accentul unic

Pe ecran există un singur element plin și luminos în același timp:

- **În alegere, fără vrajă selectată:** nimic plin; sloturile sunt neutre.
- **Cu o vrajă selectată:** butonul ei de aruncare (plin, culoarea elementului). Slotul ales are doar
  contur `gold`.
- **În Grimoar și pe ecranele din afara luptei:** butonul principal al ecranului (plin `gold`).
- Al doilea buton de pe ecran e mereu secundar (contur). Două butoane pline alăturate sunt o greșeală.

## Iconițe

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

## Accesibilitate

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
- **Mișcare redusă:** vezi [`motion.md`](motion.md). Nimic nu depinde de animație ca să fie înțeles.
- **Limbă:** `lang="ro"` pe document; diacritice corecte (ș, ț cu virgulă).

## Decizii (11 decembrie 2026)

Propunerile de mai jos au fost acceptate de Vlad și trecute în `docs/DESIGN.md` (revizia 4):

1. **`border-strong` → `#6F5D99`.** Valoarea veche, `#4A3E66`, avea 1,92:1 pe `panel` și 2,04:1 pe `bg`,
   sub pragul de 3:1 pentru conturul unui control (WCAG 1.4.11). `#6F5D99` păstrează nuanța și dă 3,28:1 pe
   `panel`, 3,48:1 pe `bg`, 3,00:1 pe `panel-raised`.
2. **Chip-uri cu rază de 6 px**, inclusiv cele de stare, nu pastile.
3. **Butonul principal plin** are text `bg`: aur pentru interfață, `fire-deep` pentru o vrajă de foc, `frost`
   pentru o vrajă de ger.
4. **Confirmarea turei cu Space e finală**; adversarul vede doar „a ales”.
5. **Câmpul de nume** folosește tiparul `IncantationField` până intră în design system o componentă `TextField`.
6. **Iconițele finale** (rune și stări) se desenează în direcția vizuală A, ca fișiere SVG, la etapele 6–7.
