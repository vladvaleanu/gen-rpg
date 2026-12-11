import { ro } from "@arena/client/copy";
import { colors } from "@arena/client/theme";
import { BOTS, CLASSES } from "@arena/runes";

/**
 * The playground page: hand-written texts from the client copy, the design system's colors and
 * one script (`client.js`) that only shows what the server answers. No numbers are computed here.
 */

/** Every fixed text the script shows. Texts with a name come ready in the match view. */
export const PAGE_TEXTS = {
  title: ro.playground.title,
  intro: ro.playground.intro,
  firstPlayer: ro.playground.firstPlayer,
  secondPlayer: ro.local.secondPlayer,
  nameLabel: ro.playground.nameLabel,
  classLabel: ro.playground.classLabel,
  defaultNames: ro.playground.defaultNames,
  start: ro.local.start,
  golemNote: ro.playground.golemNote,
  eyebrow: ro.local.eyebrow,
  ready: ro.local.ready,
  resolveTitle: ro.local.resolveTitle,
  resolveBody: ro.local.resolveBody,
  showResolution: ro.local.showResolution,
  timerChoose: ro.battle.timerLine.choose,
  autoPass: ro.battle.autoPass,
  cardEmpty: ro.battle.cardEmpty,
  cardEmptyHint: ro.battle.cardEmptyHint,
  abilities: ro.battle.slots.abilities,
  improvisation: ro.battle.slots.improvisation,
  pass: ro.battle.pass,
  passHint: ro.battle.passHint,
  steps: ro.local.steps,
  incantationLabel: ro.incantation.label,
  placeholder: ro.incantation.placeholder,
  submit: ro.incantation.submit,
  submitHint: ro.incantation.submitHint,
  castImprovisation: ro.playground.castImprovisation,
  adjusted: ro.incantation.card.adjusted,
  cutLabel: ro.incantation.card.cutLabel,
  quoteHint: ro.incantation.card.quoteHint,
  hpLabel: ro.common.hpLabel,
  manaLabel: ro.common.manaLabel,
  favorLabel: ro.favor.label,
  statusNone: ro.playground.statusNone,
  nextTurn: ro.playground.nextTurn,
  newMatch: ro.playground.newMatch,
  sameMatch: ro.playground.sameMatch,
  favorTitle: ro.result.favorTitle,
  serverUnreachable: ro.common.serverUnreachable,
  mana: ro.common.mana,
  keyConfirm: ro.common.keys.confirm,
};

/** The classes each side can take: players pick a class, the second side may also be the Golem. */
export const PAGE_CLASSES = {
  first: Object.values(CLASSES).map((cls) => ({ id: cls.id, label: cls.label })),
  second: [
    ...Object.values(CLASSES).map((cls) => ({ id: cls.id, label: cls.label })),
    { id: BOTS.obsidianGolem.id, label: ro.playground.golem },
  ],
};

/** JSON inside a script tag: "<" escaped so the text can never close the tag. */
function scriptJson(value: unknown): string {
  return JSON.stringify(value).replaceAll("<", "\\u003c");
}

export function renderPlaygroundPage(): string {
  const vars = Object.entries(colors)
    .map(([token, value]) => `--${token}: ${value};`)
    .join(" ");
  return `<!doctype html>
<html lang="ro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${PAGE_TEXTS.title} · ${ro.common.gameTitle}</title>
<style>
  :root { ${vars} color-scheme: dark; }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--bg); color: var(--text); font: 15px/1.5 system-ui, sans-serif; }
  main { max-width: 1100px; margin: 0 auto; padding: 24px; }
  h1, h2, h3 { font-family: Georgia, serif; font-weight: 600; margin: 0 0 8px; }
  h1 { font-size: 28px; } h2 { font-size: 22px; } h3 { font-size: 16px; color: var(--text-muted); }
  p { margin: 0 0 12px; }
  .muted { color: var(--text-muted); }
  .panel { background: var(--panel); border: 1px solid var(--border); border-radius: 8px; padding: 16px; margin-bottom: 16px; }
  .panel.gold { border-top: 2px solid var(--gold); }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .fighter.active { border-color: var(--border-strong); }
  .bar { height: 10px; background: var(--bg); border: 1px solid var(--border); border-radius: 5px; overflow: hidden; margin: 4px 0 8px; }
  .bar > span { display: block; height: 100%; background: var(--hp); }
  .mana { color: var(--mana); } .favor { color: var(--gold); }
  .slots { display: grid; gap: 6px; margin: 8px 0; }
  button { font: inherit; color: var(--text); background: var(--panel-raised); border: 1px solid var(--border); border-radius: 6px; padding: 8px 12px; cursor: pointer; text-align: left; }
  button:hover:not(:disabled), button:focus-visible { border-color: var(--border-strong); outline: none; }
  button:disabled { color: var(--text-muted); cursor: not-allowed; }
  button.primary { background: var(--gold); color: var(--bg); border-color: var(--gold); font-weight: 600; text-align: center; }
  button.selected { border-color: var(--gold); }
  .slot { display: flex; justify-content: space-between; gap: 12px; }
  .key { color: var(--text-muted); font-family: ui-monospace, monospace; }
  label { display: block; margin: 8px 0 4px; color: var(--text-muted); }
  input, select, textarea { font: inherit; color: var(--text); background: var(--bg); border: 1px solid var(--border); border-radius: 6px; padding: 8px; width: 100%; }
  textarea { min-height: 64px; resize: vertical; }
  .row { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; margin-top: 8px; }
  .failure { color: var(--fire); }
  .card { border-left: 2px solid var(--gold); padding-left: 12px; margin: 8px 0; }
  .timer { font-family: ui-monospace, monospace; font-size: 20px; }
  ol.lines { padding-left: 20px; } ol.lines li { margin-bottom: 4px; }
  .handover { max-width: 640px; margin: 64px auto; text-align: center; }
  .handover h2 { font-size: 36px; }
  @media (max-width: 800px) { .grid { grid-template-columns: 1fr; } }
</style>
</head>
<body>
<main id="app" aria-live="polite"></main>
<script type="application/json" id="texts">${scriptJson(PAGE_TEXTS)}</script>
<script type="application/json" id="classes">${scriptJson(PAGE_CLASSES)}</script>
<script type="module" src="/teren/client.js"></script>
</body>
</html>
`;
}
