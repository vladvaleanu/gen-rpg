# Mockup-uri — revizia 2 (11 decembrie 2026)

- **Artefact:** [canvasul de mockup-uri](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss), slug
  `1b7035c7-0463-48e9-bce1-9d9e1ffd2ea0`
- **Versiunea artefactului la arhivare:** `1797020666-e274` (eticheta „rev2 · DESIGN.md rev 3”)
- **Titlul canvasului:** „Arena de Cenușă — mockup-uri” (înainte: „Mockup joc atacuri AI”)
- **Aliniată la:** `docs/DESIGN.md` revizia 3 și design system-ul din PR #39 (nume de componente, chip-uri cu
  rază 6 px, cifra de HP lângă bară, sloturi de 56 px, `FailureMessage` deasupra câmpului de incantație)
- **Specificațiile:** [`docs/screens/`](../../../screens/), câte un fișier pe ecran; specificația câștigă în
  fața mockup-ului
- **Stare:** aprobată de Vlad (PR #42, 11 dec 2026). Următoarea revizie aduce `border-strong` nou și propunerile adoptate din genul arenei.

## Pagini

Canvasul are două pagini: „Ecrane · rev2” și „Arhivă”.

| Fișier | Titlu în canvas | Pagina | Ce arată |
| --- | --- | --- | --- |
| `Intrare.dc.html` | 01 · Intrare | Ecrane · rev2 | numele (3–16 caractere) și „Intră în arenă” |
| `Clasa.dc.html` | 02 · Alegerea clasei | Ecrane · rev2 | două `ClassCard`: portret, element, HP, fraza; Magul ales |
| `Lobby.dc.html` | 03 · Lobby | Ecrane · rev2 | „Creează cameră”, intrarea cu cod și eroarea „Nu există o cameră cu acest cod.”, Grimoarul |
| `Lobby-asteptare.dc.html` | 03 · Lobby — aștepți adversarul | Ecrane · rev2 | `RoomCode` MVRAK, linkul, portretul tău și locul gol |
| `Pregatire.dc.html` | 04 · Pregătire | Ecrane · rev2 | 3 din 5 vrăji alese, 0:21, adversarul a confirmat, cele 7 sloturi |
| `Lupta-alegere.dc.html` | 05 · Luptă — alegere | Ecrane · rev2 | referința de stil: Mag contra Cavaler, tura 4, „Lance de jar” ajustată (Bazin tăiat), jurnalul deschis, „a ales”, tooltip pe scutul de gheață |
| `Lupta-prima-tura.dc.html` | 05 · Luptă — prima tură | Ecrane · rev2 | câmpul gol cu exemplele, jurnalul pliat, adversarul „canalizează” |
| `Lupta-canalizare.dc.html` | 05 · Luptă — canalizare | Ecrane · rev2 | clepsidra devenită cerc de rune, timpul oprit, cercul la picioarele Magului |
| `Lupta-rezolvare.dc.html` | 05 · Luptă — rezolvare | Ecrane · rev2 | animația, cifrele de damage, vraja adversarului (nume și rune), dock-ul inactiv |
| `Ritual.dc.html` | 06 · Ritualul de incantație | Ecrane · rev2 | cerneala, canalizarea, așezarea runelor, gata, risipirea, respingerea |
| `Esecuri.dc.html` | 07 · Eșecuri | Ecrane · rev2 | tiparul `FailureMessage` și toate mesajele |
| `Rezultat-victorie.dc.html` | 08 · Rezultat — victorie | Ecrane · rev2 | cifrele, două improvizații, una păstrată |
| `Rezultat-infrangere.dc.html` | 08 · Rezultat — înfrângere | Ecrane · rev2 | improvizația cu pizza (nume de rezervă „Sferă de jar”), „Mara vrea revanșă.” |
| `Rezultat-egal.dc.html` | 08 · Rezultat — egal | Ecrane · rev2 | fără improvizații, revanșa în așteptare |
| `Grimoar.dc.html` | 09 · Grimoar | Ecrane · rev2 | lista vrăjilor, incantația, runele, proba pe manechin, „Păstrează în Grimoar” |
| `Reconectare.dc.html` | 10 · Reconectare — tu | Ecrane · rev2 | stratul „Ai pierdut legătura”, 0:42, „Reîncearcă acum” |
| `Reconectare-adversar.dc.html` | 10 · Reconectare — adversarul | Ecrane · rev2 | plăcuța „se reconectează · 0:38” și anunțul |
| `Bazar.dc.html` | Bazar · După prototip | Ecrane · rev2 | Bazarul din rev1, marcat „După prototip”, cu rune și nume la revizia 3 |
| `Main.dc.html` | rev1 · 11 dec 2026 · Luptă | Arhivă | neschimbat față de rev1 |
| `Atelier.dc.html` | rev1 · 11 dec 2026 · Atelier | Arhivă | neschimbat față de rev1 |
| `Piata.dc.html` | rev1 · 11 dec 2026 · Piață | Arhivă | neschimbat față de rev1 |
| `canvas.json` | — | — | paginile, așezarea, titlurile de rând și notele |

## Ce s-a schimbat față de rev1

- Zece ecrane ale prototipului în loc de trei, fiecare cu specificația lui în `docs/screens/`.
- Adversarul e Cavalerul de Ger (Golemul rămâne doar bot de test). Abilitățile, HP-ul, costurile și
  reîncărcările sunt cele din catalogul de la revizia 3.
- Bara de jos: 3 abilități, 3 vrăji din Grimoar și Improvizația, fiecare cu tastă, cost și reîncărcare.
- Cardul vrăjii arată runele cu fragmentele care le-au chemat, „Ajustat” cu runa tăiată, echilibrul în puncte.
- Scoase: „Analizează”, „AI-ul analizează”, „Rafinează”, „Re-roll vizual”, creditele, runele cu niveluri,
  „Nv. 14”, costurile vechi, numele cu majusculă la fiecare cuvânt, descrierile de atmosferă scrise liber.
- Fără torțe în arenă: lumina vine doar din magie.
- Paginile rev1 sunt mutate, neschimbate, în pagina „Arhivă” a canvasului.

## Capturi

`captures/` are câte un PNG de 1440 × 900 pentru fiecare pagină nouă. Sunt făcute cu Edge fără interfață din
același markup, fără runtime-ul canvasului, cu `prefers-reduced-motion` (animațiile oprite în starea lor de
bază). Paginile din „Arhivă” au capturile lor în rev1, dacă există.

Paginile folosesc runtime-ul tipului de canvas (`support.js`, `<x-dc>`), deci nu se deschid singure în
browser; se văd în artefact, la versiunea de mai sus.
