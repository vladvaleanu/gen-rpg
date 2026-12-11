# Design system

Sistemul vizual al Arenei de Cenușă: fundațiile, direcția vizuală, mișcarea și cele 21 de componente ale prototipului, cu toate
stările lor. Ecranele (`docs/screens/`) se construiesc doar din aceste componente.

- **Artefactul:** [„Arena de Cenușă — design system”](https://claude.ai/artifact/MpsRM9v9ArLbkoKAtK9GPa),
  cu componentele desenate în toate stările, tokenurile și regulile. Aceleași nume și valori ca aici.
- **În cod:** `apps/client/src/theme/tokens.ts` (tokenurile), `apps/client/src/theme/contrast.ts`
  (calculul de contrast) și `apps/client/src/theme/tokens.test.ts` (perechile de contrast, în CI).
- **Istoria:** reviziile artefactului, exportate și cu capturi, sunt în
  [`../design-archive/design-system/`](../design-archive/design-system/).
- **Sursa de adevăr:** [`../DESIGN.md`](../DESIGN.md) câștigă în orice conflict. Culorile din `tokens.ts`
  sunt exact cele din tabelul „Culori” al documentului.

## Fișiere

| Fișier | Ce conține |
| --- | --- |
| [`foundations.md`](foundations.md) | culori și roluri, perechi de contrast, elemente, tipografie, spațiere, raze, contururi, elevație, accentul unic, iconițe, accesibilitate, propuneri pentru `DESIGN.md` |
| [`visual-direction.md`](visual-direction.md) | direcția vizuală: A ca bază, lumina din C, cerneala din B, personajele cut-out, iconițele finale |
| [`motion.md`](motion.md) | ritmul luptei și al incantației, timpii interfeței, curbe, mișcare redusă |
| [`components.md`](components.md) | fiecare componentă: anatomie, stări, date, tastatură, accesibilitate, text |

## Principii

1. **Lumina vine din magie.** Fundalurile și panourile sunt întunecate și mate; strălucește doar o vrajă,
   o stare sau accentul unic al ecranului.
2. **Un singur accent puternic pe ecran:** vraja activă sau butonul de confirmare.
3. **Aurul e al interfeței, elementele sunt ale magiei.** Focul și gerul apar doar pe vrăji și stări.
4. **Informația critică se citește dintr-o privire** (HP, mană, stări, timp); restul, în tooltip-uri cu
   valoarea exactă.
5. **Nimic nu arată a mașină:** fără spinner, fără procente, fără „Se încarcă”. Așteptarea e ritual.
6. **Accesibil din prima:** contrast verificat în CI, focus vizibil, tastatură completă, stări prin
   iconiță și text, mișcare redusă.

## Cum se folosește

**Când construiești un ecran**

1. Citește specificația ecranului din `docs/screens/`: ea spune ce componente folosește și cu ce date.
2. Pentru fiecare componentă, urmează secțiunea ei din [`components.md`](components.md): anatomia, toate
   stările din tabel, tastatura și accesibilitatea fac parte din „gata”.
3. Ia valorile doar din `tokens.ts`: culori (`colors`, `cssVar`), tipografie (`typeScale`, `fonts`),
   spațiere (`space`), raze (`radii`), mărimi (`sizes`), mișcare (`motion`, `reducedMotion`). Nicio
   valoare hex sau px scrisă direct într-o componentă.
4. Textele vin din `apps/client/src/copy/ro.ts`; cifrele de joc vin de la server, din catalog.
5. Arată componenta în `/ui-lab`, în toate stările, ca s-o aprobe Vlad.

**Când ai nevoie de ceva nou**

- O componentă nouă intră întâi aici (`components.md` și artefactul), apoi în ecran.
- O culoare nouă intră întâi în `docs/DESIGN.md`, apoi în `tokens.ts`; testul de contrast trebuie să treacă.
- O pereche text/fond nouă se adaugă în `TEXT_PAIRS` sau `NON_TEXT_PAIRS`, cu folosirea ei; testul o
  verifică.

**Ce verifică CI-ul**

- Fiecare pereche din `TEXT_PAIRS` are cel puțin 4,5:1, fiecare din `NON_TEXT_PAIRS` cel puțin 3:1.
- Fiecare culoare e fie într-o pereche verificată, fie declarată decorativă (`DECORATIVE_ONLY`).
- Razele, înălțimea controalelor, grila de 4 px și textul de minimum 12 px.

## Componentele, pe scurt

`Button`, `Panel`, `AbilitySlot`, `RuneChip`, `SpellCard`, `HpBar`, `ManaPips`, `StatusChip`, `Tooltip`,
`FailureMessage`, `NamePlate`, `TurnTimer`, `RuneCircle`, `TurnLogEntry`, `IncantationField`,
`ClassCard`, `RoomCode`, `ResultSummary`, `FavorMeter`, `CrowdReaction`, `TextField`. Lista cu grupul și rolul fiecăreia e la începutul lui
[`components.md`](components.md).

## Ton

Scurt, direct, la persoana a doua, în limbaj de joc, fără exclamații și fără emoji. „Ai nevoie de 4 mană,
ai 3.”, nu „Mană insuficientă”. Vocabular: incantație, a descifra, rune, a canaliza, grimoar. Interzis în
interfață: „AI”, „prompt”, „model”, „generare”, „Se generează”, „Se încarcă”, „analiză”, spinner, bară
de progres cu procente. Detaliile: `CLAUDE.md` („Anti-slop”) și `DESIGN.md` („Reguli anti-slop”).
