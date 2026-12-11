# Direcția vizuală

Cum arată scena, personajele, efectele și iconițele. Decizia e în [`../DESIGN.md`](../DESIGN.md)
(„Direcția vizuală”, revizia 4); sursa ei sunt explorările vizuale
([`../design-archive/explorations/rev1-2026-12-11/`](../design-archive/explorations/rev1-2026-12-11/)) și
[canvasul de propuneri](https://claude.ai/artifact/7CexgABSFR9HbV15JSzTSQ). Ilustrațiile din `img/` sunt
vectoriale și folosesc doar culorile din tokenuri.

## Pe scurt

| Strat | Unde | Unde nu |
| --- | --- | --- |
| **A · geometric plat** (baza) | tot: scena, personajele, creaturile, obiectele, iconițele | — |
| **Lumina din C** | doar în momentele de magie: conturul aprins al celui care aruncă sau e lovit, pata de lumină care merge cu vraja | în repaus, pe interfață, pe text |
| **Cerneala din B** | doar în Grimoar, în cercul de rune și la runele mari | în scena de luptă, pe personaje, pe HUD |

## A · geometric plat: baza

![Un bloc de piatră în trei tonuri, Magul de Cenușă și Cavalerul de Ger din plăci plate](img/direction-a.svg)

- **Trei tonuri pe fiecare formă:** baza (`panel-raised`), planul de umbră (`panel`) și muchia luminată
  (`border`), cu lumina dintr-o singură direcție, din stânga sus. Umbra pe sol e o formă plată (`bg`).
- **Siluete clare:** se recunoaște personajul după contur, la 64 px (portretul din `NamePlate`) și la mărimea
  din scenă.
- **Lumina doar în punctele magice:** ochii și cristalul Magului, vizorul și muchia sabiei Cavalerului, în
  culorile elementului. Nicio altă sursă de lumină pe personaj.
- **Fără:** degradeuri decorative, texturi, glow pe contur în repaus, aur pe personaje (tivul robei e violet
  stins, aurul rămâne al interfeței).

## Lumina din C: doar în momentele de magie

![Același duel în repaus, fără contur aprins, și în momentul vrăjii, cu conturul aprins și pata de lumină](img/direction-c-light.svg)

- **Conturul aprins:** 2–3 px în culoarea principală a elementului vrăjii, pe marginea dinspre vrajă. Pe cel
  care aruncă, de la lansare până la impact; pe cel lovit, de la impact cât ține flash-ul.
- **Pata de lumină:** o elipsă pe sol, în tonul adânc al elementului, cu degradeu radial spre transparent
  (singurul degradeu permis), care merge sub vraja în zbor și se stinge după impact.
- **Doar atunci:** în repaus și în alegere, scena e A curat. Lumina spune „aici se întâmplă magie”.
- **Cu mișcare redusă:** conturul și pata apar și dispar fără să se miște.
- **Implementare:** un singur filtru de lumină partajat în PixiJS, în bugetul din „VFX procedural”.

## Cerneala din B: Grimoarul, cercul de rune, runele mari

![Cercul de rune desenat cu cerneală și hașură, și runa Explozie mare, plină, cu hașură pe planul de umbră](img/direction-b-ink.svg)

- **Contur și hașură, ca într-un grimoar:** linii de 1–1,5 px în `text-muted`, hașură de 0,8 px.
- **Magia rămâne culoare plină:** runa mare e plină, în culoarea elementului; hașura stă doar pe planul ei de
  umbră, în tonul adânc.
- **Unde:** pagina Grimoarului, `RuneCircle` (cercul la picioarele personajului și cel din HUD), runele
  mari din ritual și din Grimoar. Chip-urile mici (`RuneChip`, `StatusChip`) rămân în A.

## Personajele: cut-out din piese cu pivoturi

![Piesele Magului cu pivoturile lor, apoi aceleași piese în repaus și în aruncare](img/cutout.svg)

- **Piese vectoriale ierarhice:** glugă și cap, trunchi, braț, armă (toiagul, sabia). Fiecare piesă are
  pivotul ei: gâtul, umărul, mâna.
- **Animația mută și rotește piese**, nu desenează cadre: repaus, aruncare, lovit, eschivă, căzut.
- **Ritmul** e cel din [`motion.md`](motion.md): tresărirea de 6–8 px e o translație a trunchiului, flash-ul e
  conturul aprins din C.
- **După prototip,** echipamentul cosmetic înlocuiește piese (altă glugă, alt toiag), cu aceleași pivoturi.

## Iconițele finale, în A

![Trei iconițe de lucru, desenate cu linie, și aceleași trei în direcția A, din plane plate](img/icons-a.svg)

- **Din plane plate, nu din linii:** forma de bază în culoarea principală, planul de umbră în tonul adânc și o
  muchie în miez, pe grila de 24 px. La 16 px rămân lizibile fără muchie.
- **Se recunosc fără culoare:** fiecare stare are desenul ei (Arsură ≠ Bazin, scutul de foc ≠ scutul de
  gheață); testul se face în gri.
- **Se livrează ca fișiere SVG** la etapele 6–7. Până atunci, design system-ul folosește iconițele de lucru,
  desenate cu linie.

## Ce nu se schimbă

Interfața (HUD, panouri, butoane, chip-uri) rămâne cea din [`foundations.md`](foundations.md): suprafețe mate,
aur doar pe interfață, un singur accent puternic. Direcția vizuală privește scena și ilustrațiile.
