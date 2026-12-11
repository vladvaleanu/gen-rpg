# HpBar

Bara de viață, cu cifra alături și urma ultimei lovituri.

**Anatomie**

1. Pista: `bg`, contur 1 px `border`, înălțime 12 px, rază 6 px.
2. Umplerea: `hp`.
3. Urma de damage: segmentul pierdut, în `text-muted`, care se scurge în 400 ms după impact.
4. Cifra: „82 / 100” în JetBrains Mono 12, `text`, lângă bară (nu peste umplere).
5. Scutul, când există: „· scut 25” după cifră, în culoarea principală a elementului scutului.

**Stări**

| Stare | Cum arată |
| --- | --- |
| plină | umplere 100% |
| lovită | urma de damage, apoi scurgerea |
| cu scut | sufixul de scut lângă cifră; `StatusChip` „Scut” în placa de nume |
| la zero | pistă goală, „0 / 100” |
| oglindită | la adversar, umplerea pornește din dreapta și cifra stă în stânga |

Bara nu își schimbă culoarea când viața scade.

**Date:** HP curent, HP maxim (100 Mag, 130 Cavaler, din catalog), ultimul damage, scutul activ.

**Accesibilitate:** `role="meter"`, `aria-valuemin="0"`, `aria-valuemax`, `aria-valuenow`, `aria-label="Viață"`.
Schimbările se anunță prin jurnal, nu prin bară.
