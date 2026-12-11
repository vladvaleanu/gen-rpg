# NamePlate

Placa unui luptător: portret, nume, clasă, HP, mană, stări și, la adversar, ce face acum.

**Anatomie**

1. Container: `Panel` `overlay`, lățime 430 px, padding 14 px, rază 14 px; colțul stânga-sus (tu) sau
   dreapta-sus (adversarul).
2. Portret: cerc de 64 px (`sizes.portrait`), vectorial; contur 2 px `gold` la tine, `border-strong` la
   adversar.
3. Nume: Cinzel 18, 700, `text`. Clasă: Inter 12, `text-muted` („Mag de Cenușă”).
4. `HpBar`.
5. `ManaPips` (la adversar: aceleași pietre, fără previzualizare de cost).
6. `FavorMeter`, sub pietrele de mană (la adversar, oglindit).
7. Rândul de stări: `StatusChip`.
8. Indicatorul adversarului, lângă nume: „canalizează” (cerc de rune mic care se rotește, în culoarea
   elementului lui) sau „a ales” (bifă, `text`). Inter 12, 500.

**Stări**

| Stare | Cum arată |
| --- | --- |
| tu | portret la stânga, contur `gold` |
| adversar, alege | fără indicator |
| adversar, canalizează | „canalizează” cu cercul mic; în scenă, cercul la picioarele lui |
| adversar, a ales | „a ales”, cu bifă |
| se reconectează | portretul la 45%, „se reconectează · 0:48” (60 s de grație) |
| oglindită | la adversar, ordinea e inversată: portretul la dreapta, barele aliniate la dreapta |

**Date:** numele jucătorului, clasa, HP-ul, mana, favoarea, stările, starea adversarului
(`idle` / `channeling` / `ready` din `opponent.status`), timpul de reconectare.

**Accesibilitate:** `<section aria-label="Tu">` și `<section aria-label="Adversarul">`; schimbarea
indicatorului se anunță politicos („Adversarul a ales.”). Fără niveluri: prototipul nu are progres.
