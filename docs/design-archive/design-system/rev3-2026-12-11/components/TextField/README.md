# TextField

Câmpul de o linie: numele jucătorului la intrare și codul camerei în lobby. Același tipar ca
`IncantationField`, fără ritual.

**Anatomie**

1. Eticheta: Inter 13, 500, `text`, deasupra câmpului, legată cu `<label>`.
2. Câmpul: înălțime 44 px (`sizes.control`), `bg`, contur 1 px `border-strong`, rază 10 px, padding 0 × 14 px,
   Inter 16, `text`; textul de sugestie în `text-muted`.
3. Regula, sub câmp: Inter 12, `text-muted` („Între 3 și 16 caractere.”).
4. Eroarea, în locul regulii: iconița cercului crăpat (16 px, `text-muted`) și mesajul în Inter 12, `text`.
5. Contorul, opțional: JetBrains Mono 12, `text-muted`, în dreapta câmpului.

**Variante**

| Variantă | Ce se schimbă |
| --- | --- |
| `text` | numele jucătorului: 3–16 caractere |
| `code` | codul camerei: JetBrains Mono 28, majuscule, spațiere 0,12em, 5 litere, alfabetul fără O și I; se poate desena în 5 celule (`RoomCode`) |

**Stări**

| Stare | Cum arată |
| --- | --- |
| gol | textul de sugestie; regula dedesubt |
| focus | inelul de focus în jurul câmpului |
| scrii | textul în `text`; regula rămâne |
| eroare | contur 1 px `text` și iconița cercului crăpat în dreapta câmpului; mesajul în locul regulii; `aria-invalid="true"` |
| dezactivat | 45%, fără focus |

Eroarea nu e roșie: roșul înseamnă doar viață. Se recunoaște după iconiță, contur și mesaj.

**Date:** valoarea, eticheta, regula, eroarea (din `ro.ts`), limita de caractere.

**Tastatură:** `Enter` trimite formularul; în varianta `code`, literele mici devin majuscule și orice alt
caracter se ignoră.

**Accesibilitate:** `<label for>`; regula și eroarea sunt legate cu `aria-describedby`; eroarea se anunță
politicos o singură dată.

**Text:** eticheta e un substantiv („Numele tău”, „Codul camerei”); regula și erorile vin din
`apps/client/src/copy/ro.ts`.
