# Mișcare

Ritmul luptei, al incantației și al interfeței. Timpii de joc vin din [`../DESIGN.md`](../DESIGN.md)
(„Incantația” și „VFX procedural”); timpii de interfață sunt ai design system-ului. În cod:
`motion` și `reducedMotion` din `apps/client/src/theme/tokens.ts`.

## Principii

- **Mișcarea spune ce s-a întâmplat.** Fiecare animație de luptă arată un eveniment primit de la server
  (`turn.resolved`). Clientul nu animă nimic ce serverul n-a decis.
- **Ritual, nu așteptare.** Timpul de descifrare e o buclă fără cusătură (cercul de rune), nu un indicator
  de încărcare. Nicio animație generică de așteptare.
- **Scurt în interfață, ritmat în scenă.** Butoanele și panourile răspund în sub 200 ms; scena are timp de
  respirație (2–3 s pe tură).
- **Mișcare redusă = același sens, fără deplasare.** Nimic nu se înțelege doar din animație.

## Lupta (VFX)

| Moment | Token | Valoare | Ce se vede |
| --- | --- | --- | --- |
| Lansare | `motion.launchMs` | 150–300 ms | arma pulsează, vraja se desprinde |
| Zbor | `motion.flightMs` | 400–700 ms | forma vrăjii pe mișcarea ei (dreaptă, arc, spirală…), easing `flight` |
| Impact | `motion.impactMs` | 300 ms | explozie, erupție, cioburi, inel de șoc sau îngheț |
| Oprire la impact | `motion.hitStopMs` | 60 ms | scena îngheață o clipă la contact |
| Tremur de ecran | `motion.screenShakePx` | 2–4 px | scurt, doar la impact |
| Tresărirea țintei | `motion.recoilPx` | 6–8 px | ținta se dă înapoi și revine, cu un flash scurt în culoarea elementului |
| Cifra de damage | `motion.ui.damageNumberMs` | 900 ms | apare deasupra țintei în Cinzel 44, contur `bg`, urcă 16 px și se stinge |
| Efect persistent | — | până la final de tură | bazinul rămâne pe teren, flăcările mici pe țintă |
| O tură întreagă | `motion.presentationMs` | 2–3 s | apărare → Pulsuri → vrăji noi → final de tură |

**Lumina din C** (vezi [`visual-direction.md`](visual-direction.md)): conturul aprins al celui care aruncă ține de la
lansare până la impact, iar cel al țintei cât ține flash-ul; pata de lumină merge sub vraja în zbor și se stinge
în `motion.impactMs`. În repaus, scena n-are nicio lumină de contur.

Ordinea din scenă urmează fazele din document: scuturile și eschivele apar primele, apoi Pulsurile din
tura trecută, apoi ambele vrăji noi simultan, apoi efectele în timp, apoi regenerarea manei.

## Incantația

| Moment | Token | Valoare | Ce se vede |
| --- | --- | --- | --- |
| Cerneala | `motion.inkMs` | 0–0,8 s | cuvintele se aprind pe pagină, de la stânga la dreapta, și curg spre cerc |
| Canalizarea | `motion.circleTurnMs` | buclă, până la 10 s; un tur în 12 s | `RuneCircle` cu 4 locașuri goale se rotește lent; arma pulsează |
| Așezarea runelor | `motion.runePlacementStaggerMs` | 150 ms între rune | fiecare rună intră în locașul ei, cu culoarea ei; sub ea se aprinde fragmentul |
| Bara de echilibru | `motion.ui.balanceFillMs` | 450 ms | se umple ca un lichid, easing `liquid` |
| Numele | `motion.ui.nameLetterMs` | 30 ms pe literă | se scrie literă cu literă, ca de mână |
| Gata | `motion.ui.panelMs` | 180 ms | `SpellCard` se fixează în slotul de Improvizație |
| Durată totală | `motion.ritual` | min. 1,2 s, max. 10 s | chiar dacă rezultatul e instant, ritualul ține 1,2 s |

- **Timpul de alegere stă** cât ține ritualul: `TurnTimer` își transformă clepsidra în cercul de rune.
- **Adversarul vede canalizarea:** cercul la picioarele personajului și o aură discretă; pe placa lui de
  nume, „canalizează”. Nu vede textul.
- **Risipire** (peste 10 s sau răspuns invalid): cercul crapă și se stinge în scântei, în 400 ms (`motion.dissipateMs`); apare
  `FailureMessage` cu „Incantația s-a risipit.”.
- **Respingere:** cerneala se retrage din cerc înapoi pe pagină (inversul cernelii, 600 ms, `motion.inkRetractMs`); cuvintele care
  au provocat refuzul se subliniază discret.

## Publicul

| Ce | Token | Valoare |
| --- | --- | --- |
| `CrowdReaction` apare | `motion.ui.panelMs` | 180 ms, după ce se termină animația turei |
| `CrowdReaction` stă | `motion.presentationMs.max` | până la 3 s sau până începe alegerea |
| Segmentul nou din `FavorMeter` | `motion.ui.panelMs` | un singur flash de contur, 180 ms |
| Segmentul pierdut | — | contur punctat o tură, fără animație |

Fără confetti, fără cifre care sar, fără tremur: publicul se aude în text, nu în mișcare.

## Interfața

| Ce | Token | Valoare | Easing |
| --- | --- | --- | --- |
| Hover pe butoane și sloturi | `motion.ui.hoverMs` | 120 ms | `standard` |
| Apăsare | `motion.ui.pressMs` | 80 ms | `standard` |
| Apariția unui panou, mesaj, card | `motion.ui.panelMs` | 180 ms | `enter` (opacitate + 4 px pe verticală) |
| Dispariție | `motion.ui.panelMs` | 180 ms | `exit` |
| Tooltip la hover | `motion.ui.tooltipDelayMs` | după 300 ms | `enter`; la focus de tastatură, imediat |
| Urma de damage pe bara de viață | `motion.ui.hpDrainMs` | se scurge în 400 ms, după impact | `standard` |
| Reîncărcarea pe slot | — | cifra se schimbă la final de tură, fără animație de ceas | — |

Ce nu se animă: textul (fără glow, fără pulsații), conturul de focus (apare instant), cifrele de cost.

### Curbe

| Token | Valoare | Pentru |
| --- | --- | --- |
| `easing.standard` | `cubic-bezier(0.2, 0.7, 0.2, 1)` | interfață |
| `easing.enter` | `cubic-bezier(0, 0, 0.2, 1)` | ce apare |
| `easing.exit` | `cubic-bezier(0.4, 0, 1, 1)` | ce pleacă |
| `easing.flight` | `cubic-bezier(0.3, 0.7, 0.4, 1)` | zborul vrăjii |
| `easing.liquid` | `cubic-bezier(0.45, 0, 0.2, 1)` | bara de echilibru |

## Mișcare redusă (`prefers-reduced-motion: reduce`)

| În mod normal | Cu mișcare redusă |
| --- | --- |
| Tremur de ecran 2–4 px | fără tremur |
| Tresărirea țintei 6–8 px | fără deplasare; doar flash-ul în culoarea elementului |
| Oprire la impact 60 ms | fără |
| Zborul vrăjii 400–700 ms | vraja apare direct la impact, cu un fade de 150 ms |
| Rune la 150 ms una după alta | toate runele apar deodată, fade 150 ms |
| Cerneala care curge | textul rămâne pe loc |
| Cercul care se rotește | cercul stă pe loc, locașurile pulsează doar în opacitate |
| Bara de echilibru care curge | valoarea finală, direct |
| Numele scris literă cu literă | numele întreg |
| Cifra de damage care urcă | apare pe loc și se stinge |
| Pata de lumină care merge cu vraja | apare la impact, pe loc |
| Anunțul publicului care alunecă | doar fade |
| Urma de damage care se scurge | dispare după 400 ms, fără tranziție |

- **Durata minimă a ritualului rămâne 1,2 s**: e un timp de percepție, nu o mișcare.
- **Efectele persistente** (bazin, flăcări pe țintă) rămân vizibile, statice.
- Fade-ul de 150 ms (`reducedMotion.fadeMs`) e singura tranziție păstrată.
