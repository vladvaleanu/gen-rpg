# TurnTimer

Tura și timpul de alegere. În timpul incantației, clepsidra devine cercul de rune și timpul stă.

**Anatomie**

1. Tura: „Tura 7”, Cinzel 26, 700, `text`, centrat sus.
2. Clepsidra: iconiță de 24 px, `gold`.
3. Timpul: „0:18”, JetBrains Mono 15, `text`.
4. Starea: o linie scurtă, Inter 12, `text-muted`.

**Stări**

| Stare | Clepsidra | Timpul | Linia de stare (exemplu) |
| --- | --- | --- | --- |
| alegi | clepsidra | curge | Alege o acțiune |
| ultimele 10 s | clepsidra pulsează o dată pe secundă (opacitate) | curge | Alege o acțiune |
| incantezi | se transformă în `RuneCircle` mic (32 px) care se rotește | stă, în `text-muted` | Timpul stă cât canalizezi. |
| ai ales | clepsidra | curge | Aștepți adversarul |
| rezolvare | ascunsă | ascuns | — |
| timp expirat | — | 0:00 | Pas. (jurnalul notează trecerea turei) |

Fără roșu și fără bară de progres: urgența se vede din clepsidră și din cifre.

**Date:** numărul turei, timpul rămas (al serverului), faza camerei, dacă incantezi.

**Accesibilitate:** `role="timer"` fără anunț continuu; la 10 s rămase se anunță o dată, politicos
(„Mai ai 10 secunde.”). Cercul de rune e decorativ.
