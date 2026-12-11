# Button

Acțiunea unui ecran: principală (plină) sau secundară (contur). Un singur buton principal pe ecran.

**Anatomie**

1. Container: înălțime 44 px (`sizes.control`), 52 px pe ecranele din afara luptei (`sizes.controlLarge`);
   padding orizontal 16–20 px; rază 10 px.
2. Etichetă: verb, Inter 14, 600 la principal, 500 la secundar.
3. Sufix opțional, despărțit prin „·”: costul („Aruncă · 3 mană”).
4. Iconiță opțională la stânga, 16 px.

**Variante**

| Variantă | Fond | Text | Contur | Folosire |
| --- | --- | --- | --- | --- |
| `primary`, ton `interface` | `gold` | `bg` | — | acțiunea ecranului: „Creează cameră”, „Revanșă”, „Intră” |
| `primary`, ton `fire` | `fire-deep` | `bg` | — | „Aruncă”, Mag de Cenușă |
| `primary`, ton `frost` | `frost` | `bg` | — | „Aruncă”, Cavaler de Ger |
| `secondary` | transparent | `text` | `border-strong` | orice altă acțiune: „Înapoi în lobby”, „Copiază linkul” |

**Stări**

| Stare | Cum arată |
| --- | --- |
| normal | ca în tabelul de variante |
| hover | principal: luminozitate +8% (`filter: brightness(1.08)`); secundar: contur `text-muted`, fond `panel-raised` |
| apăsat | coboară 1 px, luminozitate −5%, 80 ms |
| focus | inelul de focus în jurul containerului |
| dezactivat | 45% opacitate, fără hover; motivul e scris alături sau în tooltip |
| în așteptarea serverului | rămâne apăsat și dezactivat până se schimbă ecranul; fără spinner, fără text nou |

**Date:** eticheta, varianta și tonul, sufixul opțional, dezactivat cu motiv.

**Tastatură:** `Enter` și `Space` îl activează.

**Accesibilitate:** element `<button>`; dacă eticheta e scurtată sau are doar iconiță, `aria-label` cu
acțiunea întreagă („Aruncă Lance de jar, 3 mană”).

**Text:** verb la imperativ, persoana a doua, fără puncte de suspensie, fără exclamații: „Incantează”,
„Aruncă”, „Creează cameră”, „Intră în cameră”, „Păstrează în Grimoar”, „Revanșă”, „Înapoi în lobby”.
