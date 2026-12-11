# Panel

Suprafața de bază pentru tot ce stă grupat: panou, card, dock.

**Anatomie**

1. Suprafață: `panel`, contur 1 px `border`, rază 14 px, padding 16 px.
2. Antet opțional: titlu de secțiune (Cinzel 15, 700, `gold`) și, la dreapta, o informație scurtă
   (Inter 12, `text-muted`).
3. Conținut.

**Variante**

| Variantă | Suprafață | Rază | Padding | Folosire |
| --- | --- | --- | --- | --- |
| `default` | `panel` | 14 | 16 | carduri, ecrane din afara luptei |
| `raised` | `panel-raised` | 10 | 12 | un bloc în interiorul unui panou |
| `overlay` | `panel` la 90% | 14 | 12–16 | plăcile de nume și jurnalul, peste scenă |
| `dock` | `panel` la 94% | 16 | 20 | bara de jos din luptă |

**Stări**

| Stare | Cum arată |
| --- | --- |
| normal | contur `border` pe toate laturile |
| activ | marginea de sus devine `gold` (dock-ul, cât timp alegi) |
| inactiv | conținutul la 45% și inert (dock-ul în rezolvare) |

**Date:** titlul și informația din antet, starea.

**Tastatură:** nu e focalizabil.

**Accesibilitate:** `<section>` cu `aria-labelledby` spre titlu, când are titlu.

**Text:** titlul de secțiune e un substantiv sau o frază scurtă: „Grimoar”, „Jurnal”, „Abilități”.
