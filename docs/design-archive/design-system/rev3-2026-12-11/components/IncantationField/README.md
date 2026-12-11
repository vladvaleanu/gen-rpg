# IncantationField

Câmpul în care scrii vraja, cu butonul „Incantează” și exemplele clicabile.

**Anatomie**

1. Antet: „Grimoar” (Cinzel 15, 700, `gold`) și, la dreapta, indiciul „Enter incantează” (Inter 12,
   `text-muted`).
2. Câmpul: `bg`, contur 1 px `border-strong`, rază 10 px, padding 12 × 14 px, Inter 16 / 1,45, `text`;
   înălțime 72 px în dock, 150 px în Grimoar. Maximum 200 de caractere.
3. Contorul: „64 / 200”, JetBrains Mono 12, `text-muted`, colțul dreapta-jos.
4. Butonul „Incantează”: `secondary` cât câmpul e gol; `primary` (`interface`) când are text și focus.
5. Exemplele (doar prima dată): chip-uri cu rază 6 px, contur `border`, text `text-muted`:
   „Lance de foc care explodează”, „Scut de cenușă care arde atacatorul”.

**Stări**

| Stare | Cum arată |
| --- | --- |
| gol | text de sugestie în `text-muted` („Descrie vraja: ce arunci și cum lovește.”), exemplele dedesubt |
| focus | inelul de focus în jurul câmpului |
| scrii | contorul se actualizează; descifrarea anticipată rulează în fundal, fără niciun semn |
| aproape de limită | de la 180 de caractere, contorul trece în `text` |
| la limită | nu mai primește litere; contorul „200 / 200” |
| incantezi | câmpul devine doar de citit; cuvintele se aprind de la stânga la dreapta (`text` → miezul elementului, 800 ms) |
| respinsă | cuvintele care au provocat refuzul sunt subliniate punctat în `text-muted`; `FailureMessage` deasupra |
| risipită | textul rămâne, câmpul redevine editabil; `FailureMessage` „Incantația s-a risipit.” |
| folosit în tura asta | doar de citit, butonul dezactivat; „Improvizația turei e folosită.” |
| dezactivat | în rezolvare: tot câmpul la 45% |

**Date:** textul, limita (200), dacă improvizația turei e disponibilă, cuvintele de subliniat (fragmentul
din respingere), dacă se arată exemplele.

**Tastatură:** `Enter` incantează; cât câmpul are focus, tastele `1`–`7` și `Space` scriu text și nu aleg
sloturi sau confirmă tura; `Esc` scoate focusul din câmp.

**Accesibilitate:** `<label>` legat de câmp; contorul e anunțat doar la limită; exemplele sunt butoane care
completează câmpul. Sublinierea cuvintelor se face cu un strat oglindă sub `textarea`.

**Text:** verbul e „Incantează”, nu „Analizează” sau „Generează”. Nicio etichetă nu pomenește tehnologia.
