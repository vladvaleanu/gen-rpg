# FailureMessage

Un singur tipar pentru orice nu iese: respingerile, mana insuficientă și risipirea. Același loc, aceeași
formă, în limbaj de joc.

**Anatomie**

1. Container: `panel-raised`, contur 1 px `border-strong`, rază 10 px, padding 12 × 16 px; apare deasupra
   câmpului de incantație (în luptă) sau sub el (în Grimoar).
2. Iconița: 24 px, `text-muted`: cerc de rune crăpat (respingere, risipire) sau piatră de mană goală (mană).
3. Mesajul: Inter 14, 500, `text`; cifrele de mană în `mana`.
4. Urmarea, opțional: ce se întâmplă acum, Inter 12, `text-muted`.

**Variante**

| Variantă | Mesaj (Mag) | Mesaj (Cavaler) | Urmarea |
| --- | --- | --- | --- |
| `healing` | Focul nu știe să vindece. Încearcă un scut de cenușă. | Gerul nu vindecă. Încearcă un zid de brumă. | improvizația turei e folosită |
| `foreign_element` | Grimoarul tău vorbește doar limba focului. | Grimoarul tău vorbește doar limba gerului. | improvizația turei e folosită |
| `control` | Focul nu poate ține pe nimeni pe loc. | Gerul nu oprește pe nimeni de tot. Încearcă să-l încetinești. | improvizația turei e folosită |
| `summon` | În arenă nu intră alți luptători. | la fel | improvizația turei e folosită |
| `no_spell` | Grimoarul nu vede o vrajă aici. Spune ce arunci și cum lovește. | la fel | improvizația turei e folosită |
| `moderation` | Grimoarul refuză aceste cuvinte. | la fel | improvizația turei e folosită |
| mană insuficientă | Ai nevoie de 4 mană, ai 3. | la fel | vraja rămâne în slot |
| risipire | Incantația s-a risipit. | la fel | poți incanta din nou |

Mesajele de respingere vin din `packages/runes/src/messages.ts`; aici nu se rescriu.

**Stări**

| Stare | Cum arată |
| --- | --- |
| apare | 180 ms, opacitate și 4 px pe verticală; fără tremur |
| vizibil | rămâne până la următoarea acțiune (scrii, alegi un slot, se termină tura) |
| cu cuvinte subliniate | la respingere, cuvintele care au provocat-o sunt subliniate discret în câmp |

**Accesibilitate:** `role="status"`, `aria-live="polite"`; risipirea e `assertive`. Iconița e `aria-hidden`.

**Text:** fără „Eroare”, fără roșu, fără exclamații. Mesajul spune ce s-a întâmplat în lume și, dacă se
poate, ce să încerci.
