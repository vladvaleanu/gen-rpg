# 0005 — Recuzita: obiecte desenate și obiecte aduse pe loc, contra credite

Data: 11 decembrie 2026 · Stare: acceptată

## Context

Vlad vrea ca un obiect descris de jucător („o pizza în flăcări”) să se vadă pe ecran, cât mai realist.
Până acum, documentul transforma orice obiect din afara lumii în forma vizuală cea mai apropiată și
interzicea imaginile generate. Regula de joc nu se schimbă: puterea vine doar din rune, nu din obiect.

## Decizie

- **Hibrid.** Obiectele vin întâi dintr-o bibliotecă desenată de mână, ilustrată detaliat. Un obiect care
  lipsește se aduce pe loc cu un model de imagini, doar contra credite, și intră în cache pentru toți.
- **Creditele** se acordă, în prototip, dintr-un panou de admin separat. Cumpărarea cu bani vine după
  prototip.
- **Regulile de joc și de stil** sunt în `docs/DESIGN.md`, secțiunea „Recuzita”.

## Arhitectură

- **`packages/props`** (nou, pur): catalogul recuzitei (id, nume și sinonime în română, genul pentru
  nume, formele de vrajă potrivite, fișierul desenului) și potrivirea unei descrieri cu un obiect.
  Fără I/O, ca `runes`. `names.ts` acceptă ca prim cuvânt și numele obiectelor din recuzită.
- **Desenele bibliotecii** stau în repo, ca fișiere statice ale clientului.
- **Interpretorul** întoarce și obiectul: `prop: { kind: "library", id } | { kind: "new", name }`, validat cu zod
  ca restul alegerii. Numele unui obiect nou e scurt și generic; textul jucătorului nu ajunge la modelul de imagini.
- **`PropGenerator`** (server) e o interfață, cu `MockPropGenerator` (o imagine fixă, pentru teste) și o
  implementare pentru modelul ales după un test. Pornește la confirmarea incantației și rulează în paralel cu
  ritualul; are un șablon de stil fix și moderare pe text și pe imagine.
- **Stocarea:** imaginile pe volumul Railway, lângă SQLite. Tabele noi: `props` (nume normalizat, stare:
  `pending` / `approved` / `rejected` / `replaced`, fișier, cine l-a adus, cost) și `credit_ledger`
  (jucător, schimbare, motiv, referință). Soldul se calculează din registru.
- **Panoul de admin** (`apps/admin`) e o aplicație mică, servită de același server sub `/admin`, cu API
  sub `/api/admin`, protejată de o parolă din variabilele de mediu și de o sesiune; are limită de încercări.
- **Clientul** afișează obiectul ca sprite PixiJS și pune elementul procedural deasupra (flăcări, brumă,
  cristale). Fără imagine gata, folosește forma cea mai apropiată.

## Consecințe

- **Principiul „zero imagini generate” are o singură excepție, recuzita.** Personajele, decorul,
  interfața și efectele rămân desenate de mână.
- **Apar costuri pe apel și o dependență nouă** (modelul de imagini), plus un risc de moderare și de
  proprietate intelectuală. De aceea: doar obiecte generice, șablon fix, revizie în panou.
- **Lupta nu așteaptă niciodată după o imagine**, deci determinismul și ritmul turei rămân neatinse.
- **Munca e în milestone-ul „J — Recuzita, creditele și panoul de admin”** și se leagă de etapele 4
  (interpretorul), 5 (server și date) și 7 (scena).
