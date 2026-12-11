# Specificațiile ecranelor

Contractul pentru PR-urile care construiesc clientul (etapele 6–8). Fiecare ecran are un fișier aici și
una sau mai multe pagini în [canvasul de mockup-uri](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss)
(„Arena de Cenușă — mockup-uri”, pagina „Ecrane · rev3”). Reviziile arhivate, cu capturi PNG, sunt în
[`../design-archive/mockups/`](../design-archive/mockups/): rev2 (aprobată) și rev3 (în lucru, cu publicul arenei,
crainicul și modul local din `DESIGN.md` revizia 4).

Ierarhia (vezi [`../README.md`](../README.md)): `DESIGN.md` → design system → specificațiile ecranelor →
mockup-uri → cod. `DESIGN.md` câștigă în fața specificației; specificația câștigă în fața mockup-ului.

## Fluxul

```
Intrare ──► Clasă ──► Lobby ──► Pregătire ──► Luptă ──► Rezultat
                       │  ▲                     ▲          │
                       ▼  │                     └ Revanșă ─┤
                     Grimoar                               │
                       ▲                                   │
                       └──────── Înapoi în lobby ◄─────────┘
```

| Din | Spre | Când |
| --- | --- | --- |
| Intrare | Clasă | numele e acceptat de server; tokenul intră în `localStorage` |
| Clasă | Lobby | „Continuă” cu o clasă aleasă |
| Clasă | Pregătire | jucătorul a venit dintr-un link de invitație: intră direct în camera din link |
| Lobby | Clasă | „Schimbă clasa” |
| Lobby | Grimoar | „Grimoar” (fără cameră) |
| Lobby | Mod local | „Joacă local”: al doilea jucător pe același calculator ([11](11-mod-local.md)) |
| Grimoar | Lobby | „Înapoi în lobby” |
| Lobby | Lobby — aștepți adversarul | „Creează cameră” |
| Lobby / așteptare | Pregătire | camera are doi jucători (starea `preparing`) |
| Pregătire | Luptă | amândoi au confirmat sau a expirat timpul (starea `choosing`) |
| Luptă | Rezultat | `match.finished` (starea `finished`) |
| Rezultat | Pregătire | „Revanșă” acceptată de amândoi (propunere, vezi [08](08-rezultat.md)) |
| Rezultat | Lobby | „Înapoi în lobby” |

Un jucător care revine cu un token valid sare peste Intrare și ajunge în Lobby (sau în Clasă, dacă nu are
clasă salvată).

## Stările camerei și ecranele

| Starea camerei | Ecran | Observații |
| --- | --- | --- |
| fără cameră | Intrare, Clasă, Lobby, Grimoar | Grimoarul nu are nevoie de cameră |
| `waiting` | [03 · Lobby — aștepți adversarul](03-lobby.md) | doar creatorul camerei o vede |
| `preparing` | [04 · Pregătire](04-pregatire.md) | 30 s, ambii aleg câte 3 vrăji |
| `choosing` | [05 · Luptă](05-lupta.md), alegere | 30 s; ritualul ([06](06-ritual.md)) și eșecurile ([07](07-esecuri.md)) au loc aici |
| `resolving` | [05 · Luptă](05-lupta.md), rezolvare | 2–3 s de animație, sloturile sunt blocate |
| `finished` | [08 · Rezultat](08-rezultat.md) | |
| orice stare din cameră, cu un jucător deconectat | [10 · Reconectare](10-reconectare.md) | strat peste ecranul curent, nu un ecran separat |

## Specificațiile

| Fișier | Pagini în canvas | PR |
| --- | --- | --- |
| [01-intrare.md](01-intrare.md) | [01 · Intrare](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Intrare) | 6.3 ([#24](https://github.com/vladvaleanu/gen-rpg/issues/24)) |
| [02-clasa.md](02-clasa.md) | [02 · Alegerea clasei](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Clasa) | 6.3 ([#24](https://github.com/vladvaleanu/gen-rpg/issues/24)) |
| [03-lobby.md](03-lobby.md) | [03 · Lobby](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Lobby), [03 · Lobby — aștepți adversarul](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Lobby-asteptare) | 6.3 ([#24](https://github.com/vladvaleanu/gen-rpg/issues/24)) |
| [04-pregatire.md](04-pregatire.md) | [04 · Pregătire](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Pregatire) | 6.3 ([#24](https://github.com/vladvaleanu/gen-rpg/issues/24)) |
| [05-lupta.md](05-lupta.md) | [alegere](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Lupta-alegere), [prima tură](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Lupta-prima-tura), [canalizare](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Lupta-canalizare), [rezolvare](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Lupta-rezolvare) | 8.1 ([#30](https://github.com/vladvaleanu/gen-rpg/issues/30)), 8.2 ([#31](https://github.com/vladvaleanu/gen-rpg/issues/31)), 8.3 ([#32](https://github.com/vladvaleanu/gen-rpg/issues/32)) |
| [06-ritual.md](06-ritual.md) | [06 · Ritualul de incantație](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Ritual) | 7.4 ([#29](https://github.com/vladvaleanu/gen-rpg/issues/29)) |
| [07-esecuri.md](07-esecuri.md) | [07 · Eșecuri](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Esecuri) | 8.2 ([#31](https://github.com/vladvaleanu/gen-rpg/issues/31)), 6.4 ([#25](https://github.com/vladvaleanu/gen-rpg/issues/25)), 7.4 ([#29](https://github.com/vladvaleanu/gen-rpg/issues/29)) |
| [08-rezultat.md](08-rezultat.md) | [victorie](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Rezultat-victorie), [înfrângere](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Rezultat-infrangere), [egal](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Rezultat-egal) | 8.4 ([#33](https://github.com/vladvaleanu/gen-rpg/issues/33)); o variantă minimă în 6.3 |
| [09-grimoar.md](09-grimoar.md) | [09 · Grimoar](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Grimoar) | 6.4 ([#25](https://github.com/vladvaleanu/gen-rpg/issues/25)); manechinul cu 7.1/7.2 ([#26](https://github.com/vladvaleanu/gen-rpg/issues/26), [#27](https://github.com/vladvaleanu/gen-rpg/issues/27)) |
| [10-reconectare.md](10-reconectare.md) | [tu](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Reconectare), [adversarul](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Reconectare-adversar) | server 5.3 ([#17](https://github.com/vladvaleanu/gen-rpg/issues/17)); client 8.3 ([#32](https://github.com/vladvaleanu/gen-rpg/issues/32)) |
| [11-mod-local.md](11-mod-local.md) | [11 · Mod local — predarea turei](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Mod-local) | terenul de joc 3.8 ([#10](https://github.com/vladvaleanu/gen-rpg/issues/10)); în client, PR propus în etapa 8 |

Componentele, cu toate stările lor, apar în `/ui-lab`, PR 6.2 ([#23](https://github.com/vladvaleanu/gen-rpg/issues/23)).

**În afara prototipului:** pagina [Bazar · După prototip](https://claude.ai/artifact/4PWudoyCLPTXNULmu2j2Ss#artboard-Bazar)
rămâne pe canvas ca direcție pentru mai târziu (vezi `DESIGN.md`, „După prototip”). Nu are specificație și nu
se construiește acum.

## Convenții

- **Secțiunile fiecărei specificații**, în ordine: antet (pagini în canvas, PR, componente), Scop, Intrare și
  ieșire, Regiuni, Componente, Stări, Date, Interacțiuni și tastatură, Texte, Accesibilitate, Criterii de
  acceptare, Propuneri și întrebări deschise.
- **Componentele** poartă numele din design system ([`../design-system/`](../design-system/), PR #39, și artefactul
  [„Arena de Cenușă — design system”](https://claude.ai/artifact/MpsRM9v9ArLbkoKAtK9GPa)): `Button`, `Panel`, `AbilitySlot`, `RuneChip`,
  `SpellCard`, `HpBar`, `ManaPips`, `StatusChip`, `Tooltip`, `FailureMessage`, `NamePlate`, `TurnTimer`,
  `RuneCircle`, `TurnLogEntry` (și varianta „crainic”), `IncantationField`, `ClassCard`, `RoomCode`, `ResultSummary`,
  plus, de la `DESIGN.md` revizia 4, `FavorMeter`, `CrowdReaction` și `TextField`. Un ecran nu
  inventează componente: ce lipsește e trecut la „Componente noi propuse pentru design system” și intră
  întâi în design system.
- **Textele** se referă prin cheia lor din [`apps/client/src/copy/ro.ts`](../../apps/client/src/copy/ro.ts)
  (de exemplu `ro.battle.cast`). Niciun text de interfață nu se scrie direct în componente. Mesajele de
  respingere vin din `@arena/runes` (`ro.failures.rejection`), etichetele runelor din `runeLabel`, numele și
  frazele claselor din `CLASSES`, descrierea scurtă a vrăjii din `describeSpell`.
- **Cifrele** vin din catalog (`resolveStats`, `classHp`, `catalog.rules`) sau din evenimentele serverului.
  Clientul nu calculează rezultatul unei ture.
- **Timpii** (30 s alegere, 10 s incantație, 30 s pregătire, 60 s reconectare) sunt config de server; clientul
  afișează doar timpul primit.
- **Mockup-ul ilustrează.** Cifrele, numele și starea din mockup sunt exemple; specificația spune ce e regulă.

## Reguli comune tuturor ecranelor

- **Rezoluție:** referința e 1440×900, desktop; minimum 1280 px lățime. Sub 1280 nu se proiectează nimic.
- **Tastatură:** în luptă, 1–7 aleg sloturile, Enter incantează, Space confirmă tura. Tastele de joc nu
  acționează cât timp focusul e într-un câmp de text. Escape iese din câmp. Peste tot, Tab parcurge
  controalele în ordinea vizuală, iar Enter apasă butonul principal al formularului.
- **Fără așteptare tehnică:** fără spinner, fără bară de progres cu procente, fără „Se încarcă”,
  „Se generează”, „analiză”. O așteptare se arată prin mișcare din lume (cercul de rune, cerneala) sau printr-o
  frază scurtă la persoana a doua.
- **Ton:** scurt, direct, la persoana a doua, fără exclamații și fără emoji. Vocabular: incantație, a
  descifra, rune, a canaliza, grimoar.
- **Accesibilitate:** contrast minim 4,5:1 pe text; stările se disting prin iconiță și text, nu doar prin
  culoare; focus vizibil (inel `text` de 2 px, la 2 px distanță; selecția e contur `gold`, iar cele două nu se confundă) pe orice control; butoane reale, câmpuri cu `label`; `lang="ro"`;
  mesajele care apar singure (jurnal, rezultatul incantației, eșecuri) se anunță cu `aria-live="polite"`.
- **Mișcare redusă:** cu `prefers-reduced-motion`, rotațiile devin estompări, fără tremur de ecran, fără
  hit-stop, cifrele de damage apar pe loc, fără zbor.
- **Majuscule:** nu se transformă în majuscule prin CSS propoziții care conțin verbul „ai” (s-ar citi ca
  acronimul interzis).
- **Culoare:** aurul e pentru interfață; culorile elementelor apar doar pe vrăji și stări; un singur accent
  puternic pe ecran.
