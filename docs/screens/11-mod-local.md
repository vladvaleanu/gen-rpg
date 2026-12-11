# 11 · Mod local — predarea turei

**Canvas:** [11 · Mod local — predarea turei](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Mod-local) ·
**PR:** întâi terenul de joc pentru reguli, 3.8 ([#10](https://github.com/vladvaleanu/gen-rpg/issues/10)); în
client, propus ca PR separat în etapa 8, după 8.3 ([#32](https://github.com/vladvaleanu/gen-rpg/issues/32)) ·
**Componente:** `Panel`, `Button`, `TextField`, `ClassCard`, `TurnTimer`

> **Implementat întâi în terenul de joc** (PR 3.8): `/teren` pe server, fără grafică. Predarea, pașii, Space
> ignorat 600 ms, cele 30 s ale fiecăruia și „Priviți amândoi” sunt ca aici; animația și HUD-ul vin în etapa 8.

## Scop

Doi jucători pe același calculator (`DESIGN.md`, „Scope prototip”): pentru terenul de joc și pentru
playtesturi. Alegerile rămân ascunse prin predarea tastaturii: cât alege unul, celălalt nu se uită; între ei,
un ecran de predare care nu arată nimic din alegerea primului. Regulile, timpii și rezultatul sunt aceleași
ca în meciul prin rețea.

## Intrare și ieșire

- **Intrare:** din [03 · Lobby](03-lobby.md), `ro.local.start`. Al doilea jucător își scrie numele
  (`TextField`, aceleași reguli ca la [01](01-intrare.md)) și își alege clasa (`ClassCard`, ca la
  [02](02-clasa.md)), apoi începe Pregătirea.
- **Pregătirea** ([04](04-pregatire.md)) se face pe rând: primul jucător, predarea, al doilea.
- **Fiecare tură:** primul jucător alege ([05](05-lupta.md)) → predarea → al doilea alege → „Priviți amândoi” →
  rezolvarea, privită de amândoi.
- **Ieșire:** [08 · Rezultat](08-rezultat.md) cu numele câștigătorului; „Revanșă” rămâne în modul local,
  „Înapoi în lobby” îl închide.

## Regiuni

Ecranul de predare, la 1440 × 900:

| Regiune | Poziție | Conținut |
| --- | --- | --- |
| Fundal | tot ecranul | arena goală și estompată; nimic din HUD-ul jucătorului care a ales (fără card, fără câmp, fără slot selectat) |
| Predarea | `Panel` centrat, ~640 px, contur de sus `gold` | `ro.local.eyebrow`; portretul celui care urmează (80 px); `ro.local.next(name)` (Cinzel 40); `ro.local.chose(name)`; `ro.local.handover(previous, next)` (`text-muted`); `Button` principal `ro.local.ready` cu tasta Space; `ro.local.clockNote(name)` |
| Ordinea turei | sub panou, 4 pași | `ro.local.steps.chooses(A)` · `hidden`; `ro.local.steps.handover` · `now`; `ro.local.steps.chooses(B)` · `hidden`; `ro.local.steps.resolution` · `both`. Pasul făcut are bifă `ok`, pasul curent e `gold`, ceilalți `text-muted` |

La 1280 px panoul și pașii rămân centrați, fără să se înghesuie.

## Componente

- `Panel`, `Button` (principal, aur; un singur buton plin), `TextField` și `ClassCard` la configurare,
  `TurnTimer` în luptă, ca în rețea.

### Componente noi propuse pentru design system

- **`HandoverSteps`**: cei 4 pași ai turei locale (făcut, curent, urmează), cu text, nu doar culoare. Până intră
  în design system, se desenează din `Panel` și text.

## Stări

| Stare | Ce se vede |
| --- | --- |
| Configurare | numele celui de-al doilea jucător (`ro.local.secondPlayer`, `TextField`) și cele două `ClassCard`; `Button` `ro.common.continue` |
| Predare după primul | ecranul de predare: `ro.local.next(B)`, `ro.local.chose(A)`, `ro.local.handover(A, B)` |
| Al doilea alege | ecranul de luptă al lui B, cu timpul lui pornit abia acum |
| Predare înainte de rezolvare | același panou: `ro.local.resolveTitle`, `ro.local.resolveBody`, `Button` `ro.local.showResolution` |
| Rezolvare | animația din [05](05-lupta.md), cu crainicul și publicul, pentru amândoi |
| Pregătire | aceeași predare între cele două alegeri de vrăji, cu titlul „Urmează {nume}” |
| Timp expirat la un jucător | Pas pentru el, ca în rețea; predarea vine imediat |

Fără spinner, fără numărătoare pe ecranul de predare: timpul nu curge cât stă acolo.

## Date

| Valoare | Sursă |
| --- | --- |
| Numele și clasele celor doi | configurarea locală (al doilea jucător nu are cont; primul e jucătorul curent) |
| Starea meciului, rezolvarea, favoarea | același motor (`resolveTurn`) și aceleași evenimente ca `turn.resolved` |
| Grimoarul celui de-al doilea | vrăjile de start ale clasei lui (nu are Grimoar salvat) |
| Incantațiile | interpretorul de pe server (sau `MockInterpreter` în terenul de joc); vezi propuneri |
| Timpul | 30 s pe jucător, pornit la „Sunt gata” |

## Interacțiuni și tastatură

- **Space** pe ecranul de predare = `ro.local.ready`. Ca să nu treacă peste predare cu același Space cu care
  primul jucător și-a confirmat tura, tasta e ignorată 600 ms după ce apare ecranul.
- **Enter** pe buton face același lucru. **Tab** ajunge doar la buton.
- În luptă, tastele sunt cele din [05](05-lupta.md); confirmarea cu Space e finală pentru fiecare jucător.

## Texte

| Cheie | Text |
| --- | --- |
| `ro.local.entry` / `.entryHint` / `.start` | Mod local / Doi jucători, un calculator. Vă dați tastatura de la unul la altul. / Joacă local |
| `ro.local.secondPlayer` | Al doilea jucător |
| `ro.local.eyebrow` | Mod local · doi jucători, un calculator |
| `ro.local.next(name)` | Urmează {nume} |
| `ro.local.chose(name)` | {nume} a ales. Alegerea rămâne ascunsă până la rezolvare. |
| `ro.local.handover(previous, next)` | {primul}, întoarce privirea. {al doilea}, apasă Space când ești gata. |
| `ro.local.ready` | Sunt gata |
| `ro.local.clockNote(name)` | Timpul turei pornește când {nume} e gata. |
| `ro.local.resolveTitle` / `.resolveBody` / `.showResolution` | Priviți amândoi / Ați ales amândoi. Urmează rezolvarea. / Arată rezolvarea |
| `ro.local.steps.*` | {nume} alege · ascuns · Predarea · acum · Rezolvarea · privesc amândoi |

Textele evită genitivul numelor („rândul Marei”): „Urmează Mara” se acordă cu orice nume.

## Accesibilitate

- La apariția ecranului, focusul trece pe `ro.local.ready`; titlul se anunță (`aria-live="assertive"`).
- Pașii au text pentru fiecare stare („făcut”, „acum”), nu doar culoare și bifă.
- Contrast 4,5:1 pe tot textul; cu `prefers-reduced-motion`, trecerea dintre jucători e o estompare scurtă.

## Criterii de acceptare

- [ ] Din Lobby, „Joacă local” cere numele și clasa celui de-al doilea jucător și pornește Pregătirea pe rând.
- [ ] După alegerea primului jucător, ecranul de predare nu arată nimic din alegerea lui: nici cardul, nici
      textul, nici slotul.
- [ ] Space nu trece peste predare în primele 600 ms; după aceea pornește tura celuilalt și timpul lui.
- [ ] Rezolvarea începe abia după „Arată rezolvarea” și e aceeași cu cea din rețea, cu crainicul și publicul.
- [ ] Rezultatul arată câștigătorul pe nume și favoarea fiecăruia.

## Propuneri și întrebări deschise

- **Unde rulează modul local** (propunere): în terenul de joc (PR 3.8) cu `MockInterpreter`, fără server;
  în client, ca mod separat care folosește serverul doar pentru incantații. `DESIGN.md` nu spune dacă modul
  local are improvizații fără server.
- **Grimoarul celui de-al doilea jucător**: doar vrăjile de start; „Păstrează în Grimoar” la Rezultat
  merge doar pentru primul jucător (propunere).
- **Timpul**: 30 s pe fiecare jucător, nu 30 s pe tură comune (propunere).
