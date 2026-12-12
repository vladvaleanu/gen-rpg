# Arhiva de design

Aici se păstrează toate mockup-urile și designurile, pe revizii, de la prima variantă încolo. Arhiva e
înghețată: o revizie arhivată nu se mai modifică. Specificațiile vii stau în altă parte
(`docs/design-system/`, `docs/screens/`). Aici stă istoria lor, ca orice decizie vizuală să poată fi
regăsită și comparată mai târziu.

## Artefactele

| Zonă | Artefact | Sesiunea care îl întreține | Indexul reviziilor |
| --- | --- | --- | --- |
| Mockup-urile ecranelor | [canvasul de mockup-uri](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss) · slug `1b7035c7-0463-48e9-bce1-9d9e1ffd2ea0` | `mockups` | [`mockups/`](mockups/) |
| Design system | [„Arena de Cenușă — design system”](https://claude.ai/artifact/MpsRM9v9ArLbkoKAtK9GPa) · slug `a8a5cd7c-d032-4984-8e16-3cdfd33826b9` | `design-system` | [`design-system/`](design-system/) |
| Explorări vizuale: creaturi, efecte, animații, obiecte, atacuri | canvasul „Arena de Cenușă — explorări vizuale” (în lucru) | `explorari-vizuale` | [`explorations/`](explorations/) |
| Propuneri din genul arenei: publicul, favoarea, crainicul, cut-out, salutul, modul local, distanța | [canvasul de propuneri](https://claude.ai/artifact/7CexgABSFR9HbV15JSzTSQ) · slug `32376835-0d69-4f32-b7a7-54995790ed81` | sesiunea principală | [`proposals/`](proposals/) |

Artefactele sunt private; linkurile merg doar pentru Vlad.

## Structura

```
docs/design-archive/
  README.md                     acest registru
  <zonă>/
    README.md                   indexul reviziilor zonei
    revN-AAAA-LL-ZZ/            o revizie, înghețată
      README.md                 ce conține, ce s-a schimbat, starea
      *.dc.html, *.json, …      fișierele artefactului, exact cum au fost publicate
      captures/                 capturi PNG ale paginilor, când se pot face
```

Indexul unei zone are câte un rând pe revizie:

| Revizie | Data | Versiunea artefactului | Stare | Ce s-a schimbat |
| --- | --- | --- | --- | --- |

Stările posibile: **în lucru** (publicată pentru discuție), **aprobată** (Vlad a aprobat-o; specificațiile
trimit la ea), **înlocuită** (o revizie mai nouă a luat-o locul).

## Reguli

1. **Nimic nu se șterge.** În artefact, paginile înlocuite se mută într-o secțiune „Arhivă”, cu revizia
   și data în titlu. În repo, reviziile vechi rămân pe loc.
2. **Orice variantă arătată lui Vlad se arhivează**, în PR-ul care o prezintă: fișierele exportate cu
   `read_file` (byte cu byte, cu versiunea artefactului notată) și un rând nou în indexul zonei.
3. **O revizie are un README** cu: linkul și versiunea artefactului, data, lista paginilor (cu titlul
   fiecăreia), ce s-a schimbat față de revizia anterioară, starea și, când există, legătura spre
   decizia luată pe baza ei.
4. **Capturile PNG** se adaugă în `captures/` când există o cale de a le face; numele fișierului este
   cel al paginii.
5. **Explorările** (variante de direcție, nu ecrane) se arhivează la fel, iar README-ul reviziei spune ce
   variantă a fost aleasă și de ce.
6. **Arhiva nu e verificată de Biome** și nu se reformatează: fișierele rămân exact cum au fost publicate.

## Revizii existente

- [`vfx/rev1-2026-12-12/`](vfx/rev1-2026-12-12/): planșele bibliotecii VFX (PR 7.2), focul și gerul (aprobată).
  Indexul zonei: [`vfx/`](vfx/).
- [`scene/rev1-2026-12-12/`](scene/rev1-2026-12-12/): scena PixiJS (PR 7.1): arena, personajele, lumina, ecranul de
  luptă (aprobată). Indexul zonei: [`scene/`](scene/).
- [`mockups/rev1-2026-12-11/`](mockups/rev1-2026-12-11/): mockup-urile originale (Luptă, Atelier, Piață),
  înainte de revizia 3 a documentului de design.
- [`mockups/rev2-2026-12-11/`](mockups/rev2-2026-12-11/): cele 10 ecrane ale prototipului la revizia 3 a
  documentului de design, cu capturi PNG (aprobată). Indexul zonei: [`mockups/`](mockups/).
- [`mockups/rev3-2026-12-11/`](mockups/rev3-2026-12-11/): ecranele la revizia 4 a documentului de design: publicul
  arenei, crainicul, modul local (în lucru).
