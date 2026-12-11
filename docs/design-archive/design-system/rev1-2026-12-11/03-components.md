# Componente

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

## Cum se compun ecranele

| Ecran | Componente |
| --- | --- |
| Intrare | Panel, Button, câmp de nume (tiparul din IncantationField) |
| Alegerea clasei | ClassCard ×2, Button |
| Lobby | Panel, RoomCode, Button, NamePlate (doar portret și nume) |
| Pregătire | SpellCard (compact), Button, TurnTimer (doar timp) |
| Luptă | NamePlate ×2, TurnTimer, TurnLogEntry, AbilitySlot ×7, IncantationField, SpellCard, ManaPips, StatusChip, Tooltip, FailureMessage, RuneCircle |
| Rezultat | ResultSummary, SpellCard (compact), Button |
| Grimoar | IncantationField, RuneCircle, SpellCard, FailureMessage, Button |
