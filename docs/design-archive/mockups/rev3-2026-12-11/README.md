# Mockup-uri — revizia 3 (11 decembrie 2026)

- **Artefact:** [canvasul de mockup-uri](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss), slug
  `1b7035c7-0463-48e9-bce1-9d9e1ffd2ea0`
- **Versiunea artefactului la arhivare:** `1797023089-ede2` (eticheta „rev3 · DESIGN.md rev 4”)
- **Titlul canvasului:** „Arena de Cenușă — mockup-uri”
- **Aliniată la:** `docs/DESIGN.md` revizia 4 (PR #46: „Direcția vizuală”, „Publicul arenei”, confirmarea
  finală a turei, modul local) și la componentele noi ale design system-ului: `FavorMeter`, `CrowdReaction`,
  `TurnLogEntry` în varianta „crainic”, `TextField`
- **Pornește de la:** [rev2](../rev2-2026-12-11/), aprobată (PR #42)
- **Specificațiile:** [`docs/screens/`](../../../screens/), plus `11-mod-local.md`
- **Stare:** aprobată de Vlad (PR #48, 11 dec 2026)

## Pagini

Canvasul are două pagini: „Ecrane · rev3” și „Arhivă”.

| Fișier | Titlu în canvas | Ce s-a schimbat față de rev2 |
| --- | --- | --- |
| `Intrare.dc.html` | 01 · Intrare | `border-strong` nou; câmpul de nume e `TextField` |
| `Clasa.dc.html` | 02 · Alegerea clasei | `border-strong` nou |
| `Lobby.dc.html` | 03 · Lobby | codul se scrie într-un `TextField`; panoul „Mod local” cu „Joacă local” |
| `Lobby-asteptare.dc.html` | 03 · Lobby — aștepți adversarul | `border-strong` nou |
| `Pregatire.dc.html` | 04 · Pregătire | `border-strong` nou |
| `Lupta-alegere.dc.html` | 05 · Luptă — alegere | `FavorMeter` pe ambele plăcuțe (3 / 5); jurnalul „Crainicul arenei”, cu replica, cifrele și favoarea |
| `Lupta-prima-tura.dc.html` | 05 · Luptă — prima tură | favoarea 0 / 5 |
| `Lupta-canalizare.dc.html` | 05 · Luptă — canalizare | favoarea pe plăcuțe |
| `Lupta-rezolvare.dc.html` | 05 · Luptă — rezolvare | `CrowdReaction` „Publicul se ridică pentru Lance de jar +2”; crainicul pentru tura 4; favoarea 5 / 5 și 4 / 5 |
| `Ritual.dc.html` | 06 · Ritualul de incantație | `border-strong` nou |
| `Esecuri.dc.html` | 07 · Eșecuri | `border-strong` nou |
| `Rezultat-victorie.dc.html` | 08 · Rezultat — victorie | favoarea publicului cu defalcarea pe surse; „Favoritul mulțimii” la 5 / 5 |
| `Rezultat-infrangere.dc.html` | 08 · Rezultat — înfrângere | favoarea 2 / 5 cu defalcarea |
| `Rezultat-egal.dc.html` | 08 · Rezultat — egal | favoarea 3 / 5 cu defalcarea |
| `Grimoar.dc.html` | 09 · Grimoar | `border-strong` nou |
| `Reconectare.dc.html` | 10 · Reconectare — tu | favoarea pe plăcuțe |
| `Reconectare-adversar.dc.html` | 10 · Reconectare — adversarul | favoarea pe plăcuțe; crainicul în jurnalul pliat |
| `Mod-local.dc.html` | 11 · Mod local — predarea turei | ecran nou: „Urmează Mara”, „Sunt gata” cu Space, ordinea turei în 4 pași |
| `Bazar.dc.html` | Bazar · După prototip | neschimbat |
| `canvas.json` | — | paginile „Ecrane · rev3” și „Arhivă”, rândul „Mod local”, notele |

**În pagina „Arhivă” a canvasului:** paginile rev1 (`Main`, `Atelier`, `Piata`, neschimbate) și copiile rev2,
cu prefixul `rev2-` și titlul „rev2 · 11 dec 2026 · …”. Copiile sunt fișierele din
[`../rev2-2026-12-11/`](../rev2-2026-12-11/) cu două schimbări: `<title>` începe cu „rev2 · ”, iar legăturile
dintre pagini duc la copiile `rev2-`. De aceea nu sunt exportate și aici.

## Ce nu e în rev3

Tribunele (publicul desenat) și salutul de final: `DESIGN.md` le lasă de hotărât după următoarea revizie a
explorărilor vizuale. Favoarea nu are niciun efect de mecanică.

## Capturi

`captures/` are câte un PNG de 1440 × 900 pentru fiecare pagină nouă, făcut cu Edge fără interfață din
același markup, fără runtime-ul canvasului, cu `prefers-reduced-motion`.
