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
