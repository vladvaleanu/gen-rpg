# ResultSummary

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
