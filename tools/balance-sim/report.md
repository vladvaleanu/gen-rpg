# Raport de echilibru

Generat de `pnpm sim` din catalogul de rune (lexicon v1, echilibru v1). Nu se editează de mână.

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

## Mag de Cenușă (100 HP)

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

## Cavaler de Ger (130 HP)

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

**În afara țintei:** un meci durează în medie 8,9 ture (ținta 5–7). Informativ până la PR 3.7.

| Strategii (Mag / Cavaler) | Meciuri | Mag câștigă | Cavalerul câștigă | Egal | Scor Mag | Ture în medie | 5–7 ture | La limita de ture |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Total** | 32400 | 43% | 42% | 15% | 50% | 8,9 | 34% | 20% |
| agresivă / agresivă | 3600 | 27% | 45% | 28% | 41% | 5,9 | 95% | 0% |
| agresivă / defensivă | 3600 | 29% | 57% | 14% | 36% | 8,8 | 29% | 6% |
| agresivă / mixtă | 3600 | 23% | 49% | 28% | 37% | 7,0 | 68% | 1% |
| defensivă / agresivă | 3600 | 59% | 31% | 10% | 64% | 8,7 | 20% | 2% |
| defensivă / defensivă | 3600 | 54% | 43% | 3% | 55% | 11,5 | 0% | 64% |
| defensivă / mixtă | 3600 | 59% | 35% | 6% | 62% | 11,0 | 9% | 56% |
| mixtă / agresivă | 3600 | 40% | 36% | 25% | 52% | 7,4 | 61% | 0% |
| mixtă / defensivă | 3600 | 50% | 44% | 6% | 53% | 10,6 | 8% | 40% |
| mixtă / mixtă | 3600 | 48% | 39% | 13% | 54% | 9,1 | 21% | 6% |

### Vrăjile aruncate (Mag de Cenușă)

| Vrajă | Aruncări | Din total | Damage direct pe aruncare |
| --- | ---: | ---: | ---: |
| Flacără lentă | 101523 | 35% | 9,3 |
| Scut de cenușă | 57203 | 20% | 5,8 |
| Minge de foc | 13706 | 5% | 17,9 |
| Puls + Foc + Arsură | 5653 | 2% | 10,0 |
| Proiectil + Foc + Arsură + Scut | 4800 | 2% | 13,8 |
| Proiectil + Foc + Scut + Rafală | 4090 | 1% | 20,2 |
| Orbită + Foc + Arsură + Rafală | 3868 | 1% | 11,1 |
| Orbită + Foc + Arsură + Scut | 3865 | 1% | 6,3 |
| Val + Foc + Explozie | 3830 | 1% | 22,0 |
| Proiectil + Foc + Explozie | 3611 | 1% | 25,8 |

### Vrăjile aruncate (Cavaler de Ger)

| Vrajă | Aruncări | Din total | Damage direct pe aruncare |
| --- | ---: | ---: | ---: |
| Lovitură de gheață | 104166 | 36% | 10,0 |
| Zid de brumă | 55209 | 19% | 3,5 |
| Lamă rece | 35931 | 12% | 15,7 |
| Proiectil + Ger + Scut + Rafală | 8424 | 3% | 16,0 |
| Proiectil + Ger + Scut | 6005 | 2% | 10,9 |
| Val + Ger + Încetinire + Rafală | 5747 | 2% | 13,5 |
| Val + Ger + Scut + Rafală | 4533 | 2% | 16,1 |
| Orbită + Ger + Încetinire + Scut | 4096 | 1% | 3,4 |
| Proiectil + Ger + Străpungere + Rafală | 3995 | 1% | 27,1 |
| Orbită + Ger + Eschivă | 3844 | 1% | 2,9 |

### Vrăjile din Grimoar care contează (Mag de Cenușă, informativ)

Cu cele mai multe victorii când e în Grimoar:

- Proiectil + Foc + Explozie + Scut: 79% victorii în 1080 de meciuri
- Proiectil + Foc + Rafală + Eschivă: 78% victorii în 540 de meciuri
- Puls + Foc + Explozie + Scut: 74% victorii în 1080 de meciuri
- Orbită + Foc + Bazin + Scut: 73% victorii în 540 de meciuri
- Puls + Foc + Bazin + Scut: 72% victorii în 540 de meciuri

Cu cele mai puține:

- Val + Foc + Arsură + Rafală: 9% victorii în 540 de meciuri
- Proiectil + Foc + Eschivă: 18% victorii în 540 de meciuri
- Puls + Foc + Eschivă: 19% victorii în 1080 de meciuri
- Val + Foc + Explozie + Arsură: 21% victorii în 540 de meciuri
- Orbită + Foc + Bazin + Rafală: 23% victorii în 1080 de meciuri

### Vrăjile din Grimoar care contează (Cavaler de Ger, informativ)

Cu cele mai multe victorii când e în Grimoar:

- Val + Ger + Scut + Rafală: 64% victorii în 2160 de meciuri
- Proiectil + Ger + Scut + Străpungere: 62% victorii în 2160 de meciuri
- Proiectil + Ger + Rafală + Eschivă: 61% victorii în 1080 de meciuri
- Proiectil + Ger + Scut + Rafală: 61% victorii în 3240 de meciuri
- Proiectil + Ger + Străpungere + Rafală: 61% victorii în 2160 de meciuri

Cu cele mai puține:

- Orbită + Ger + Încetinire + Străpungere: 23% victorii în 1080 de meciuri
- Orbită + Ger + Încetinire + Rafală: 27% victorii în 2700 de meciuri
- Proiectil + Ger + Străpungere: 28% victorii în 1080 de meciuri
- Orbită + Ger + Eschivă: 29% victorii în 3240 de meciuri
- Proiectil + Ger + Încetinire + Străpungere: 29% victorii în 2700 de meciuri
