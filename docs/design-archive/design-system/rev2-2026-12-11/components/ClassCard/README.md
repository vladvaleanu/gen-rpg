# ClassCard

Cardul unei clase pe ecranul de alegere: portret, HP, element și o frază.

**Anatomie**

1. Container: `Panel` `default`, aproximativ 360 × 440 px, padding 24 px.
2. Portretul: ilustrație vectorială de 160 px, desenată de mână; lumina doar în punctele magice (cristalul
   Magului, muchia sabiei Cavalerului).
3. Numele clasei: Cinzel 26, 700, `text`.
4. Elementul: chip cu iconiță și nume, în culoarea principală a elementului („Foc”, „Ger”).
5. HP: „100 HP” sau „130 HP”, JetBrains Mono 15, `text`.
6. Fraza: Inter 14, `text-muted` („Lovește tare și arde în timp.”, „Îndură, încetinește și trece prin scuturi.”).

**Stări**

| Stare | Cum arată |
| --- | --- |
| normal | contur `border` |
| hover | contur `text-muted` |
| selectat | contur de 2 px `gold`; punctele magice ale portretului se aprind în miezul elementului; chip „Aleasă” |
| focus | inelul de focus |

**Date:** clasa, numele, elementul, HP-ul (din catalog), fraza (din `classes.ts`), dacă e aleasă.

**Tastatură:** cele două carduri sunt un grup radio: săgețile mută alegerea, `Space` o confirmă.

**Accesibilitate:** `role="radiogroup"` cu `role="radio"` și `aria-checked`; portretul e `aria-hidden`.
