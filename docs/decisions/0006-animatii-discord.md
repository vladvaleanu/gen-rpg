# 0006 — Animațiile și ținta Discord

Data: 11 decembrie 2026 · Stare: acceptată

## Context

Vlad a întrebat dacă stack-ul (PixiJS v8 + Svelte 5 + Colyseus) e potrivit pentru animații și grafică, într-un
joc de browser care poate ajunge și în Discord, și dacă n-ar fi mai bun un engine complet.

## Decizie

- **Rămânem pe PixiJS v8 + Svelte 5 + Colyseus.** Jocul e 2D, pe ture, cu efecte procedurale și personaje din
  piese. Regulile stau în `packages/engine`, iar clientul doar animă evenimentele; un engine complet
  (Phaser, Godot, Unity) ar aduce puțin și ar costa la încărcare și în iframe-ul Discord. Textul în română
  și accesibilitatea rămân în DOM, prin Svelte.
- **GSAP pentru animații:** ritmul vrăjii (lansare 150–300 ms, zbor 400–700 ms, impact 300 ms cu oprire de
  60 ms, tresărire, tremur) și ritualul incantației se scriu ca timeline-uri, pornite de evenimentele din
  `turn.resolved`.
- **Personajele cut-out se animă din cod:** piese vectoriale (glugă, trunchi, braț, armă…) în containere
  PixiJS, cu pivoturi, mișcate de GSAP. Fără editor plătit; animația stă în repo și se testează. Spine sau
  Rive intră doar dacă vine un animator, printr-o decizie nouă.
- **Particule și filtre:** `ParticleContainer` din PixiJS v8 și `pixi-filters`, pentru lumina din C, în
  bugetul de 300 de particule.
- **Sunetul:** o bibliotecă de sunet web (`@pixi/sound` sau Howler), aleasă la etapa 9.
- **Discord după prototip.** Jocurile din Discord („Activities”) sunt aplicații web într-un iframe, prin
  Embedded App SDK, deci stack-ul rămâne același. Întâi browserul; Discordul vine după prototip.

## Consecințe

- Etapa 7 adaugă dependențele GSAP și `pixi-filters`; `/vfx-lab` arată și timeline-urile.
- Pentru Discord, mai târziu:
  - conexiunile (HTTP și WebSocket către Colyseus) trec prin proxy-ul de adrese al Discord;
  - logarea se face cu contul de Discord și înlocuiește jucătorii anonimi;
  - HUD-ul gândit pentru minimum 1280 px trebuie adaptat pentru ferestre mici și mobil.

  Ca să nu blocăm drumul acesta: clientul nu presupune o adresă fixă a serverului, iar layout-ul se
  scalează.
