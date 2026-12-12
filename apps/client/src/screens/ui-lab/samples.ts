import { catalog, classHp, MAX_INCANTATION_LENGTH, type RejectionCategory } from "@arena/runes";
import { ro } from "../../copy/ro";
import {
  abilityView,
  type SpellView,
  slotTooltip,
  spellView,
  statusView,
  type TooltipContent,
} from "../../lib/view";

/**
 * Sample data for /ui-lab. Every game number comes from the catalog (through `resolveStats` and
 * the view helpers); every interface text from `ro`. What the server would send as plain data
 * stays here: the players' names, the words they typed and the names the interpreter proposed.
 */

export const players = { you: "Mara", opponent: "Andrei" } as const;

/** The incantation of the SpellCard example (components.md). */
export const lanceIncantation = "Lance de foc care explodează, îl aprinde și lasă lavă pe pământ";

/** An incantation that runs into the 200-character limit. */
const longIncantation =
  "Lance de foc care explodează la impact, îl aprinde pe adversar, lasă pământul în flăcări " +
  "și se întoarce ca o pasăre de jar, apoi mai lovește o dată cu o ploaie de scântei care " +
  "nu se mai sting până la finalul turei";
export const nearLimitIncantation = longIncantation.slice(0, MAX_INCANTATION_LENGTH - 14);
export const atLimitIncantation = longIncantation.slice(0, MAX_INCANTATION_LENGTH);
export const healingIncantation = "Mă vindec cu flăcări";
export const healingQuote = "Mă vindec";

/** Lance de jar: adjusted, Bazin cut (components.md, SpellCard, the Ash Mage's example). */
export const lanceDeJar = spellView({
  name: "Lance de jar",
  form: "projectile",
  element: "fire",
  effects: ["explosion", "burn"],
  quotes: [
    { id: "projectile", quote: "Lance" },
    { id: "explosion", quote: "care explodează" },
    { id: "burn", quote: "îl aprinde" },
  ],
  dropped: [{ id: "pool", quote: "lasă lavă pe pământ" }],
});

export const lanceDeCenusa = spellView({
  name: "Lance de cenușă",
  form: "projectile",
  element: "fire",
  effects: ["explosion"],
  quotes: [
    { id: "projectile", quote: "Lance" },
    { id: "fire", quote: "de foc" },
    { id: "explosion", quote: "care explodează" },
  ],
});

export const ploaieDeScantei = spellView({
  name: "Ploaie de scântei",
  form: "projectile",
  element: "fire",
  effects: ["volley"],
});

export const zidDeJar = spellView({
  name: "Zid de jar",
  form: "orbit",
  element: "fire",
  effects: ["shield", "burn"],
});

export const valDeChiciura = spellView({
  name: "Val de chiciură",
  form: "wave",
  element: "frost",
  effects: ["pierce", "slow"],
  quotes: [
    { id: "wave", quote: "Val" },
    { id: "frost", quote: "de chiciură" },
    { id: "pierce", quote: "trece prin armură" },
    { id: "slow", quote: "îi amorțește mâinile" },
  ],
});

/** Base abilities, from `CLASSES`. */
export const mingeDeFoc = abilityView("ashMage", 0);
export const scutDeCenusa = abilityView("ashMage", 1);
export const flacaraLenta = abilityView("ashMage", 2);
export const lovituraDeGheata = abilityView("frostKnight", 0);
export const zidDeBruma = abilityView("frostKnight", 1);
export const lamaRece = abilityView("frostKnight", 2);

export const tooltipOf = (spell: SpellView): TooltipContent => slotTooltip(spell);

/** Mana: the start, one regeneration, and what is left after casting Lance de jar. */
export const maxMana = catalog.rules.maxMana;
export const manaRegen = catalog.rules.manaRegenPerTurn;
export const slowedRegen = catalog.rules.manaRegenPerTurn - catalog.effects.slow.manaPenalty;
export const manaNow = catalog.rules.startingMana + manaRegen;
export const manaAfterLance = manaNow - lanceDeJar.mana;

/** Life: the Mage took Lamă rece; the Knight took Lance de jar and one burn. */
export const mageHp = classHp("ashMage");
export const knightHp = classHp("frostKnight");
export const mageHit = lamaRece.stats.directDamage;
export const mageHpNow = mageHp - mageHit;
export const knightHit = lanceDeJar.stats.directDamage;
const burn = catalog.effects.burn;
const pool = catalog.effects.pool;
export const burnDamage = burn.damagePerTurn;
export const knightHpNow = knightHp - knightHit - burn.damagePerTurn;
export const ashShield = scutDeCenusa.stats.selfShield;
export const rimeShield = zidDeBruma.stats.selfShield;

export const maxFavor = catalog.rules.maxFavor;
export const favorStep = catalog.rules.favorStep;

/** Statuses, with the catalog's numbers. */
export const statuses = {
  burn: statusView({
    kind: "burn",
    element: "fire",
    damage: burn.damagePerTurn,
    turnsLeft: burn.durationTurns,
  }),
  burnLast: statusView({ kind: "burn", element: "fire", damage: burn.damagePerTurn, turnsLeft: 1 }),
  pool: statusView({
    kind: "pool",
    element: "fire",
    damage: pool.damagePerTurn,
    turnsLeft: pool.durationTurns,
  }),
  slow: statusView({
    kind: "slow",
    element: "frost",
    turnsLeft: 1,
    gain: slowedRegen,
    usual: manaRegen,
  }),
  shield: statusView({ kind: "shield", element: "fire", absorb: ashShield }),
  iceShield: statusView({ kind: "iceShield", element: "frost", absorb: rimeShield }),
  dodge: statusView({ kind: "dodge", element: "fire" }),
  pulse: statusView({ kind: "pulse", element: "fire", damage: flacaraLenta.stats.directDamage }),
};

export const rejectionCategories: readonly RejectionCategory[] = [
  "healing",
  "foreign_element",
  "control",
  "summon",
  "no_spell",
  "moderation",
];

/** Damage dealt by the Mage over the sample match, from the spells' own numbers. */
export const totalDamage =
  lanceDeJar.stats.directDamage +
  burn.damagePerTurn * burn.durationTurns +
  2 * mingeDeFoc.stats.directDamage +
  lanceDeCenusa.stats.directDamage +
  flacaraLenta.stats.directDamage;

/** The crowd's favor at the end of the sample match, by source. */
export const favorSources = [
  { label: ro.favor.sources.improvisation, count: 2, delta: 2 * favorStep },
  { label: ro.favor.sources.newSpell, count: 2, delta: 2 * favorStep },
  { label: ro.favor.sources.interaction, count: 1, delta: favorStep },
  { label: ro.favor.sources.repeat, count: 0, delta: 0 },
];

/** A copy link, as the lobby would build it. */
export const roomCode = "KVRTM";
export const roomLink = `https://arena-de-cenusa.up.railway.app/#/lobby/${roomCode}`;
