# Biblioteca VFX

Planșele bibliotecii de efecte (`apps/client/src/vfx/`, PR 7.2): fiecare formă, mișcare și impact pe care
runele unui element le permit, plus urma fiecărei rune, în câte cinci momente. Nu sunt un artefact: sunt
desenate de cod, din aceleași funcții pe care le folosește scena. Se refac cu
`VFX_SHEETS_DIR=<dosar> pnpm exec vitest run apps/client/src/vfx/sheets.test.ts`. Regulile arhivei sunt în
[`../README.md`](../README.md).

| Revizie | Data | Versiunea | Stare | Ce s-a schimbat |
| --- | --- | --- | --- | --- |
| [rev1-2026-12-12](rev1-2026-12-12/) | 2026-12-12 | PR 7.2 | în lucru | Prima revizie: planșele focului și gerului |
