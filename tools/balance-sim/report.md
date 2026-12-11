# Raport de echilibru

Generat de `pnpm sim` din catalogul de rune (lexicon v1, echilibru v2). Nu se editează de mână.

## Ipoteze

- **Orizont:** 3 ture, inclusiv tura în care e aruncată vraja. Arsura și Bazinul lovesc de la finalul primei ture.
- **Două scenarii:** adversar fără scut și adversar cu un scut de 15 al elementului lui (gheață pentru Cavaler, deci Explozia Magului îl sparge).
- **Valoare** = media damage-ului din cele două scenarii (damage întârziat × 0,85) + apărare (scut propriu × 0,75, Eschivă = 15) + control (1 mană luată = 10).
- **Outlier:** valoare/mană peste 125% din mediana clasei la același cost în mană. **Capcană:** sub 75%, doar informativ.

## Rezumat

| Clasă | Vrăji valide | Outlieri | Capcane | Mediana valoare/mană | Mediana damage/mană |
| --- | ---: | ---: | ---: | ---: | ---: |
| Mag de Cenușă | 88 | 0 | 1 | 8,0 | 7,0 |
| Cavaler de Ger | 48 | 0 | 1 | 6,9 | 4,0 |

## Mag de Cenușă (70 HP)

88 vrăji valide.

### Mediane pe cost

| Mană | Vrăji | Mediana valoare/mană |
| ---: | ---: | ---: |
| 2 | 4 | 6,3 |
| 3 | 20 | 7,9 |
| 4 | 44 | 8,4 |
| 5 | 20 | 7,8 |

### Top 10 (valoare/mană)

| # | Vrajă | Putere | Mană | Instant | 3 ture | Cu scut 15 | Apărare | Control | Damage/mană | Valoare/mană | Față de mediană |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Puls + Foc + Arsură + Bazin | 80 | 4 | 0 | 48 | 33 | 0,0 | 0,0 | 12,0 | 9,5 | +14% |
| 2 | Proiectil + Foc + Explozie + Arsură | 80 | 4 | 26 | 38 | 38 | 0,0 | 0,0 | 9,5 | 9,5 | +13% |
| 3 | Proiectil + Foc + Explozie + Bazin | 80 | 4 | 26 | 38 | 38 | 0,0 | 0,0 | 9,5 | 9,5 | +13% |
| 4 | Puls + Foc + Explozie + Arsură | 80 | 4 | 0 | 42 | 42 | 0,0 | 0,0 | 10,5 | 9,4 | +12% |
| 5 | Puls + Foc + Explozie + Bazin | 80 | 4 | 0 | 42 | 42 | 0,0 | 0,0 | 10,5 | 9,4 | +12% |
| 6 | Puls + Foc + Arsură + Scut | 80 | 4 | 0 | 36 | 21 | 11,3 | 0,0 | 9,0 | 9,3 | +11% |
| 7 | Puls + Foc + Bazin + Scut | 80 | 4 | 0 | 36 | 21 | 11,3 | 0,0 | 9,0 | 9,3 | +11% |
| 8 | Proiectil + Foc + Explozie + Scut | 80 | 4 | 26 | 26 | 26 | 11,3 | 0,0 | 6,5 | 9,3 | +11% |
| 9 | Puls + Foc + Explozie + Scut | 80 | 4 | 0 | 30 | 30 | 11,3 | 0,0 | 7,5 | 9,2 | +10% |
| 10 | Proiectil + Foc + Arsură + Bazin | 80 | 4 | 20 | 44 | 29 | 0,0 | 0,0 | 11,0 | 9,1 | +9% |

### Bottom 10 (cele mai slabe întâi)

| # | Vrajă | Putere | Mană | Instant | 3 ture | Cu scut 15 | Apărare | Control | Damage/mană | Valoare/mană | Față de mediană |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Orbită + Foc + Rafală | 60 | 3 | 16 | 16 | 1 | 7,5 | 0,0 | 5,3 | 5,3 | -33% |
| 2 | Orbită + Foc | 40 | 2 | 8 | 8 | 0 | 7,5 | 0,0 | 4,0 | 5,8 | -8% |
| 3 | Val + Foc + Rafală | 60 | 3 | 24 | 24 | 13 | 0,0 | 0,0 | 8,0 | 6,2 | -22% |
| 4 | Orbită + Foc + Rafală + Eschivă | 95 | 5 | 16 | 16 | 1 | 22,5 | 0,0 | 3,2 | 6,2 | -20% |
| 5 | Val + Foc | 40 | 2 | 16 | 16 | 9 | 0,0 | 0,0 | 8,0 | 6,3 | 0% |
| 6 | Proiectil + Foc | 40 | 2 | 20 | 20 | 5 | 0,0 | 0,0 | 10,0 | 6,3 | 0% |
| 7 | Orbită + Foc + Eschivă | 75 | 4 | 8 | 8 | 0 | 22,5 | 0,0 | 2,0 | 6,6 | -21% |
| 8 | Val + Foc + Rafală + Eschivă | 95 | 5 | 24 | 24 | 13 | 15,0 | 0,0 | 4,8 | 6,7 | -14% |
| 9 | Orbită + Foc + Scut + Rafală | 80 | 4 | 16 | 16 | 1 | 18,8 | 0,0 | 4,0 | 6,8 | -19% |
| 10 | Proiectil + Foc + Rafală | 60 | 3 | 28 | 28 | 13 | 0,0 | 0,0 | 9,3 | 6,8 | -14% |

### Outlieri

Niciunul.

### Capcane (informativ)

- **Orbită + Foc + Rafală** (3 mană): valoare/mană 5,3, mediana grupului 7,9 (-33%).

## Cavaler de Ger (90 HP)

48 vrăji valide.

### Mediane pe cost

| Mană | Vrăji | Mediana valoare/mană |
| ---: | ---: | ---: |
| 2 | 3 | 6,3 |
| 3 | 12 | 7,0 |
| 4 | 21 | 6,9 |
| 5 | 12 | 7,2 |

### Top 10 (valoare/mană)

| # | Vrajă | Putere | Mană | Instant | 3 ture | Cu scut 15 | Apărare | Control | Damage/mană | Valoare/mană | Față de mediană |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Proiectil + Ger + Încetinire + Scut | 80 | 4 | 20 | 20 | 5 | 11,3 | 10,0 | 5,0 | 8,4 | +23% |
| 2 | Val + Ger + Încetinire + Scut | 80 | 4 | 16 | 16 | 9 | 11,3 | 10,0 | 4,0 | 8,4 | +23% |
| 3 | Orbită + Ger + Încetinire + Scut | 80 | 4 | 8 | 8 | 0 | 18,8 | 10,0 | 2,0 | 8,2 | +19% |
| 4 | Proiectil + Ger + Scut + Rafală | 80 | 4 | 28 | 28 | 13 | 11,3 | 0,0 | 7,0 | 7,9 | +15% |
| 5 | Proiectil + Ger + Scut | 60 | 3 | 20 | 20 | 5 | 11,3 | 0,0 | 6,7 | 7,9 | +13% |
| 6 | Val + Ger + Scut | 60 | 3 | 16 | 16 | 9 | 11,3 | 0,0 | 5,3 | 7,9 | +13% |
| 7 | Proiectil + Ger + Scut + Străpungere | 75 | 4 | 20 | 20 | 20 | 11,3 | 0,0 | 5,0 | 7,8 | +14% |
| 8 | Proiectil + Ger + Scut + Eschivă | 95 | 5 | 20 | 20 | 5 | 26,3 | 0,0 | 4,0 | 7,8 | +8% |
| 9 | Val + Ger + Scut + Eschivă | 95 | 5 | 16 | 16 | 9 | 26,3 | 0,0 | 3,2 | 7,8 | +8% |
| 10 | Proiectil + Ger + Încetinire + Rafală | 80 | 4 | 28 | 28 | 13 | 0,0 | 10,0 | 7,0 | 7,6 | +11% |

### Bottom 10 (cele mai slabe întâi)

| # | Vrajă | Putere | Mană | Instant | 3 ture | Cu scut 15 | Apărare | Control | Damage/mană | Valoare/mană | Față de mediană |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Orbită + Ger + Străpungere | 55 | 3 | 8 | 8 | 8 | 7,5 | 0,0 | 2,7 | 5,2 | -26% |
| 2 | Val + Ger + Străpungere | 55 | 3 | 16 | 16 | 16 | 0,0 | 0,0 | 5,3 | 5,3 | -24% |
| 3 | Orbită + Ger + Rafală | 60 | 3 | 16 | 16 | 1 | 7,5 | 0,0 | 5,3 | 5,3 | -24% |
| 4 | Orbită + Ger | 40 | 2 | 8 | 8 | 0 | 7,5 | 0,0 | 4,0 | 5,8 | -8% |
| 5 | Orbită + Ger + Străpungere + Rafală | 75 | 4 | 16 | 16 | 16 | 7,5 | 0,0 | 4,0 | 5,9 | -15% |
| 6 | Val + Ger + Străpungere + Rafală | 75 | 4 | 24 | 24 | 24 | 0,0 | 0,0 | 6,0 | 6,0 | -13% |
| 7 | Orbită + Ger + Străpungere + Eschivă | 90 | 5 | 8 | 8 | 8 | 22,5 | 0,0 | 1,6 | 6,1 | -15% |
| 8 | Val + Ger + Rafală | 60 | 3 | 24 | 24 | 13 | 0,0 | 0,0 | 8,0 | 6,2 | -12% |
| 9 | Val + Ger + Străpungere + Eschivă | 90 | 5 | 16 | 16 | 16 | 15,0 | 0,0 | 3,2 | 6,2 | -14% |
| 10 | Orbită + Ger + Rafală + Eschivă | 95 | 5 | 16 | 16 | 1 | 22,5 | 0,0 | 3,2 | 6,2 | -14% |

### Outlieri

Niciunul.

### Capcane (informativ)

- **Orbită + Ger + Străpungere** (3 mană): valoare/mană 5,2, mediana grupului 7,0 (-26%).

## Dueluri

Mag de Cenușă contra Cavaler de Ger, prin motor: 60 grimoare de câte 3 vrăji eșantionate pe clasă (seed `dueluri-v1`), fiecare pereche de grimoare cu fiecare pereche de strategii, fără improvizații. **Ținta:** fiecare clasă cu un scor între 45% și 55% (egalul contează pe jumătate) și meciuri de 5–7 ture în medie.

**În țintă.**

| Strategii (Mag / Cavaler) | Meciuri | Mag câștigă | Cavalerul câștigă | Egal | Scor Mag | Ture în medie | 5–7 ture | La limita de ture |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Total** | 32400 | 39% | 41% | 19% | 49% | 6,8 | 49% | 5% |
| agresivă / agresivă | 3600 | 24% | 44% | 32% | 40% | 4,3 | 31% | 0% |
| agresivă / defensivă | 3600 | 29% | 54% | 17% | 38% | 6,3 | 74% | 0% |
| agresivă / mixtă | 3600 | 25% | 46% | 29% | 40% | 5,0 | 54% | 0% |
| defensivă / agresivă | 3600 | 55% | 29% | 16% | 63% | 6,3 | 79% | 0% |
| defensivă / defensivă | 3600 | 49% | 44% | 7% | 52% | 9,7 | 11% | 20% |
| defensivă / mixtă | 3600 | 54% | 36% | 10% | 59% | 9,2 | 14% | 19% |
| mixtă / agresivă | 3600 | 39% | 37% | 25% | 51% | 5,3 | 73% | 0% |
| mixtă / defensivă | 3600 | 44% | 41% | 15% | 51% | 8,3 | 37% | 6% |
| mixtă / mixtă | 3600 | 36% | 41% | 22% | 48% | 6,5 | 70% | 0% |

### Vrăjile aruncate (Mag de Cenușă)

| Vrajă | Aruncări | Din total | Damage direct pe aruncare |
| --- | ---: | ---: | ---: |
| Flacără lentă | 75366 | 34% | 8,6 |
| Scut de cenușă | 45184 | 21% | 5,8 |
| Minge de foc | 9189 | 4% | 17,7 |
| Puls + Foc + Arsură | 4555 | 2% | 8,0 |
| Proiectil + Foc + Arsură + Scut | 3798 | 2% | 13,4 |
| Proiectil + Foc + Scut + Rafală | 3197 | 1% | 19,9 |
| Orbită + Foc + Arsură + Scut | 3139 | 1% | 6,0 |
| Orbită + Foc + Arsură + Rafală | 2984 | 1% | 10,9 |
| Val + Foc + Explozie | 2942 | 1% | 22,0 |
| Proiectil + Foc + Explozie | 2840 | 1% | 25,7 |

### Vrăjile aruncate (Cavaler de Ger)

| Vrajă | Aruncări | Din total | Damage direct pe aruncare |
| --- | ---: | ---: | ---: |
| Lovitură de gheață | 79495 | 36% | 9,6 |
| Zid de brumă | 43412 | 20% | 3,4 |
| Lamă rece | 26515 | 12% | 15,7 |
| Proiectil + Ger + Scut + Rafală | 6546 | 3% | 16,0 |
| Val + Ger + Încetinire + Rafală | 4618 | 2% | 14,1 |
| Proiectil + Ger + Scut | 4302 | 2% | 11,0 |
| Val + Ger + Scut + Rafală | 3395 | 2% | 16,4 |
| Orbită + Ger + Încetinire + Scut | 3235 | 1% | 3,1 |
| Proiectil + Ger + Străpungere + Rafală | 3123 | 1% | 27,4 |
| Orbită + Ger + Eschivă | 3044 | 1% | 2,6 |

### Vrăjile din Grimoar care contează (Mag de Cenușă, informativ)

Cu cele mai multe victorii când e în Grimoar:

- Proiectil + Foc + Rafală + Eschivă: 78% victorii în 540 de meciuri
- Proiectil + Foc + Explozie + Scut: 73% victorii în 1080 de meciuri
- Orbită + Foc + Bazin + Scut: 71% victorii în 540 de meciuri
- Puls + Foc + Explozie + Scut: 65% victorii în 1080 de meciuri
- Val + Foc + Arsură + Scut: 64% victorii în 540 de meciuri

Cu cele mai puține:

- Proiectil + Foc + Eschivă: 8% victorii în 540 de meciuri
- Val + Foc + Arsură + Rafală: 9% victorii în 540 de meciuri
- Puls + Foc + Eschivă: 14% victorii în 1080 de meciuri
- Puls + Foc + Bazin: 18% victorii în 1080 de meciuri
- Val + Foc + Explozie + Arsură: 20% victorii în 540 de meciuri

### Vrăjile din Grimoar care contează (Cavaler de Ger, informativ)

Cu cele mai multe victorii când e în Grimoar:

- Proiectil + Ger + Străpungere + Rafală: 66% victorii în 2160 de meciuri
- Val + Ger + Scut + Rafală: 65% victorii în 2160 de meciuri
- Proiectil + Ger + Scut + Rafală: 62% victorii în 3240 de meciuri
- Orbită + Ger: 59% victorii în 540 de meciuri
- Proiectil + Ger + Scut + Străpungere: 57% victorii în 2160 de meciuri

Cu cele mai puține:

- Orbită + Ger + Încetinire + Străpungere: 25% victorii în 1080 de meciuri
- Proiectil + Ger + Încetinire + Străpungere: 26% victorii în 2700 de meciuri
- Proiectil + Ger + Străpungere: 28% victorii în 1080 de meciuri
- Val + Ger + Încetinire + Eschivă: 29% victorii în 1080 de meciuri
- Orbită + Ger + Eschivă: 29% victorii în 3240 de meciuri
