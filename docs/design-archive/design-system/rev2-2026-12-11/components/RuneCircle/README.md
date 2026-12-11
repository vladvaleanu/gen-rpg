# RuneCircle

Cercul cu 4 locașuri al incantației: canalizarea, așezarea runelor, crăparea, retragerea cernelii.

**Anatomie**

1. Inelul exterior: contur 1,5 px, `border-strong` în repaus, culoarea principală a elementului în ritual.
2. Inelul interior: punctat, 1 px.
3. 4 locașuri în romb, la nord, est, sud și vest: 1 formă, 2 element, 3 și 4 efecte.
4. Runele: iconițele lor, în culoarea principală a elementului.
5. Miezul: un punct în miezul elementului (`fire-core`, `frost-core`), aprins doar când vraja e gata.

**Mărimi:** 32 px în `TurnTimer`, 120 px în Grimoar și în HUD, la picioarele personajului în scenă (elipsă,
desenată în Pixi după aceeași anatomie).

**Stări**

| Stare | Cum arată | Durată |
| --- | --- | --- |
| ascuns | — | — |
| canalizare | locașuri goale, rotație lentă, locașurile pulsează în opacitate | buclă, un tur în 12 s, până la 10 s |
| așezare | runele intră una câte una; locașurile nefolosite se sting | 150 ms între rune |
| gata | rotația se oprește, miezul se aprinde | — |
| risipire | cercul crapă și se stinge în scântei | 400 ms |
| retragere | cerneala iese din cerc înapoi spre pagină, locașurile rămân goale | 600 ms |
| la adversar | canalizare fără rune, apoi gata fără rune | — |

Runele tăiate de „Ajustat” nu intră în cerc; apar doar pe card.

**Date:** starea ritualului, elementul, runele păstrate (cel mult 4).

**Accesibilitate:** decorativ (`aria-hidden="true"`); starea se spune în `TurnTimer` și prin anunțurile
`SpellCard` și `FailureMessage`. Cu mișcare redusă, cercul stă pe loc.
