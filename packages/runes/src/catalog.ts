import { z } from "zod";

/**
 * The rune catalog: the single source of every balance number in the game.
 * It is data, not code. The engine, the interpreter and the simulator read it;
 * nothing else may hold a game value. See docs/DESIGN.md, "Catalogul de rune".
 */

// Order matters: it is the catalog order used for deterministic tie-breaks.
export const FORM_IDS = ["projectile", "wave", "pulse", "orbit"] as const;
export const ELEMENT_IDS = ["fire", "frost"] as const;
export const EFFECT_IDS = [
  "explosion",
  "burn",
  "pool",
  "slow",
  "shield",
  "pierce",
  "volley",
  "dodge",
] as const;
export const RUNE_IDS = [...FORM_IDS, ...ELEMENT_IDS, ...EFFECT_IDS] as const;
export const CLASS_IDS = ["ashMage", "frostKnight"] as const;
/** Test bots: development only, never in PvP (docs/DESIGN.md, "Clase"). */
export const BOT_IDS = ["obsidianGolem"] as const;

export type FormId = (typeof FORM_IDS)[number];
export type ElementId = (typeof ELEMENT_IDS)[number];
export type EffectId = (typeof EFFECT_IDS)[number];
export type RuneId = (typeof RUNE_IDS)[number];
export type ClassId = (typeof CLASS_IDS)[number];
export type BotId = (typeof BOT_IDS)[number];
export type RuneKind = "form" | "element" | "effect";

const label = z.string().min(1);
const pointCost = z.number().int().positive();
const positiveInt = z.number().int().positive();
const nonNegativeInt = z.number().int().nonnegative();

/** What a rune means and which player words call it. Fed to both interpreters. */
const lexiconSchema = z.object({
  meaning: z.string().min(1),
  triggers: z.array(z.string().min(1)).min(3),
  notToConfuseWith: z.string().min(1),
});

const formSchema = z.object({
  label,
  cost: pointCost,
  damage: positiveInt,
  /** 0 = hits this turn; 1 = hits at the attack phase of the next turn. */
  delayTurns: z.number().int().min(0).max(1),
  /** Shield granted to the caster, absorbing direct hits. */
  selfShield: nonNegativeInt,
  /** The target's shield only counts for half (rounded down) against this form. */
  halvesTargetShield: z.boolean(),
  lexicon: lexiconSchema,
});

const elementSchema = z.object({
  label,
  cost: pointCost,
  /** The caster's shields are ice shields: they extinguish burns and break under explosions. */
  iceShields: z.boolean(),
  lexicon: lexiconSchema,
});

const effectBase = z.object({
  label,
  cost: pointCost,
  /** Element the spell must have for this effect, or null. */
  requiresElement: z.enum(ELEMENT_IDS).nullable(),
  lexicon: lexiconSchema,
});

const overTime = {
  damagePerTurn: positiveInt,
  durationTurns: positiveInt,
  extinguishedByIceShield: z.boolean(),
};

const catalogSchema = z
  .object({
    /** Bump when runes or their meaning change: it is part of the interpretation cache key. */
    lexiconVersion: positiveInt,
    /** Bump when any number changes. Not part of the cache key. */
    balanceVersion: positiveInt,
    rules: z.object({
      powerBudget: positiveInt,
      /** Mana cost = ceil(power / powerPerMana). */
      powerPerMana: positiveInt,
      maxEffects: positiveInt,
      startingMana: nonNegativeInt,
      manaRegenPerTurn: positiveInt,
      maxMana: positiveInt,
      turnLimit: positiveInt,
      /** The crowd's favor lives in 0..maxFavor and moves by favorStep per event (cosmetic). */
      maxFavor: positiveInt,
      favorStep: positiveInt,
      /** The cast of the same spell that costs favor (the third). */
      favorRepeatCast: positiveInt,
      /** Every shield lasts until the end of the next turn: 2 turn-ends counting the current one. */
      shieldDurationTurns: positiveInt,
      /** Cooldown by mana cost, ascending: the first tier with mana <= upToMana applies. */
      cooldownTiers: z.array(z.object({ upToMana: positiveInt, turns: nonNegativeInt })).min(1),
    }),
    classStats: z.object({
      ashMage: z.object({ hp: positiveInt }),
      frostKnight: z.object({ hp: positiveInt }),
    }),
    botStats: z.object({
      obsidianGolem: z.object({ hp: positiveInt }),
    }),
    forms: z.object({
      projectile: formSchema,
      wave: formSchema,
      pulse: formSchema,
      orbit: formSchema,
    }),
    elements: z.object({
      fire: elementSchema,
      frost: elementSchema,
    }),
    effects: z.object({
      explosion: effectBase.extend({ bonusDamage: positiveInt, breaksIceShield: z.boolean() }),
      burn: effectBase.extend(overTime),
      pool: effectBase.extend(overTime),
      slow: effectBase.extend({ manaPenalty: positiveInt }),
      shield: effectBase.extend({ absorb: positiveInt }),
      pierce: effectBase,
      volley: effectBase.extend({ secondHitDamage: positiveInt }),
      dodge: effectBase,
    }),
  })
  .superRefine((data, ctx) => {
    const tiers = data.rules.cooldownTiers;
    for (let i = 1; i < tiers.length; i++) {
      const previous = tiers[i - 1];
      const current = tiers[i];
      if (previous && current && current.upToMana <= previous.upToMana) {
        ctx.addIssue({ code: "custom", message: "cooldownTiers must be strictly ascending" });
      }
    }
    const maxManaCost = Math.ceil(data.rules.powerBudget / data.rules.powerPerMana);
    const last = tiers[tiers.length - 1];
    if (!last || last.upToMana < maxManaCost) {
      ctx.addIssue({ code: "custom", message: "cooldownTiers must cover the highest mana cost" });
    }
  });

export type Catalog = z.infer<typeof catalogSchema>;

const RAW_CATALOG = {
  lexiconVersion: 3,
  balanceVersion: 2,
  rules: {
    powerBudget: 100,
    powerPerMana: 20,
    maxEffects: 2,
    startingMana: 4,
    manaRegenPerTurn: 3,
    maxMana: 10,
    turnLimit: 12,
    maxFavor: 5,
    favorStep: 1,
    favorRepeatCast: 3,
    shieldDurationTurns: 2,
    cooldownTiers: [
      { upToMana: 2, turns: 1 },
      { upToMana: 5, turns: 2 },
    ],
  },
  classStats: {
    ashMage: { hp: 70 },
    frostKnight: { hp: 90 },
  },
  botStats: {
    obsidianGolem: { hp: 150 },
  },
  forms: {
    projectile: {
      label: "Proiectil",
      cost: 30,
      damage: 20,
      delayTurns: 0,
      selfShield: 0,
      halvesTargetShield: false,
      lexicon: {
        meaning: "One object thrown or launched at the opponent. Hits this turn.",
        triggers: [
          "lance",
          "suliță",
          "săgeată",
          "minge",
          "bolovan",
          "aruncă",
          "lansează",
          "azvârle",
          "scuipă",
          "arunc",
          "trage",
          "lovește",
        ],
        notToConfuseWith: "Something that stays around the caster (Orbită).",
      },
    },
    wave: {
      label: "Val",
      cost: 30,
      damage: 16,
      delayTurns: 0,
      selfShield: 0,
      halvesTargetShield: true,
      lexicon: {
        meaning:
          "A spreading mass (wave, breath, flood) that washes over the target. The target's shield only counts for half.",
        triggers: ["val", "suflu", "răsuflare", "se revarsă", "mătură", "potop"],
        notToConfuseWith: "A single thrown object (Proiectil).",
      },
    },
    pulse: {
      label: "Puls",
      cost: 30,
      damage: 24,
      delayTurns: 1,
      selfShield: 0,
      halvesTargetShield: false,
      lexicon: {
        meaning:
          "Power that gathers now and lands at the attack phase of the next turn, visible to the opponent. Heavy things falling from the sky.",
        triggers: ["meteor", "cade din cer", "se adună", "crește", "mai târziu", "cu întârziere"],
        notToConfuseWith: "An immediate hit.",
      },
    },
    orbit: {
      label: "Orbită",
      cost: 30,
      damage: 8,
      delayTurns: 0,
      selfShield: 10,
      halvesTargetShield: false,
      lexicon: {
        meaning:
          "Something circling the caster: a light hit plus a shield on the caster. Default form for spells described around oneself.",
        triggers: ["în jurul meu", "mă înconjoară", "aură", "cerc", "cioburi care se rotesc"],
        notToConfuseWith: "An attack thrown from afar.",
      },
    },
  },
  elements: {
    fire: {
      label: "Foc",
      cost: 10,
      iceShields: false,
      lexicon: {
        meaning:
          "Fire, the Ash Mage's element. Words that describe the thrown object as burning call only this element.",
        triggers: ["foc", "flacără", "în flăcări", "jar", "cenușă", "arzând"],
        notToConfuseWith: "A target that catches fire (Arsură).",
      },
    },
    frost: {
      label: "Ger",
      cost: 10,
      iceShields: true,
      lexicon: {
        meaning:
          "Frost, the Frost Knight's element. The caster's shields become ice shields. Words that describe the thrown object as frozen call only this element.",
        triggers: ["gheață", "înghețat", "ger", "brumă", "chiciură", "zăpadă"],
        notToConfuseWith: "A target that goes numb (Încetinire).",
      },
    },
  },
  effects: {
    explosion: {
      label: "Explozie",
      cost: 20,
      requiresElement: null,
      bonusDamage: 6,
      breaksIceShield: true,
      lexicon: {
        meaning:
          "The first hit explodes on impact for extra damage and shatters the target's ice shield before landing.",
        triggers: ["explodează", "detonează", "erupe", "se sparge", "bubuie", "explozie"],
        notToConfuseWith: "Fire that lingers (Arsură, Bazin). Intensity words call no rune.",
      },
    },
    burn: {
      label: "Arsură",
      cost: 20,
      requiresElement: "fire",
      damagePerTurn: 6,
      durationTurns: 2,
      extinguishedByIceShield: true,
      lexicon: {
        meaning:
          "The target catches fire: damage at the end of this turn and the next. Passes through shields; an ice shield on the target puts it out.",
        triggers: [
          "îl aprinde",
          "ia foc",
          "arde pe el",
          "îl mistuie",
          "îl carbonizează",
          "îl arde",
          "arde atacatorul",
          "arde adversarul",
        ],
        notToConfuseWith:
          "Fire on the ground (Bazin); a thrown object that is on fire („în flăcări” calls only Foc).",
      },
    },
    pool: {
      label: "Bazin",
      cost: 20,
      requiresElement: null,
      damagePerTurn: 4,
      durationTurns: 3,
      extinguishedByIceShield: false,
      lexicon: {
        meaning:
          "Something stays on the ground under the target and hurts it at three turn-ends. Passes through shields; cannot be put out.",
        triggers: ["lavă", "jar pe pământ", "pământul arde", "rămâne", "baltă de foc"],
        notToConfuseWith: "The target itself burning (Arsură).",
      },
    },
    slow: {
      label: "Încetinire",
      cost: 20,
      requiresElement: "frost",
      manaPenalty: 1,
      lexicon: {
        meaning: "The target goes numb: one less mana at its next regeneration.",
        triggers: [
          "îl amorțește",
          "îi amorțește",
          "îi îngheață mâinile",
          "îl încetinește",
          "îl îngreunează",
        ],
        notToConfuseWith:
          "Stopping the target completely (rejected as control); a thrown object that is frozen („înghețată” calls only Ger).",
      },
    },
    shield: {
      label: "Scut",
      cost: 20,
      requiresElement: null,
      absorb: 15,
      lexicon: {
        meaning: "A shield on the caster that absorbs direct hits until the end of the next turn.",
        triggers: ["zid", "scut", "barieră", "armură", "platoșă", "mă apără"],
        notToConfuseWith: "Getting out of the way (Eschivă).",
      },
    },
    pierce: {
      label: "Străpungere",
      cost: 15,
      requiresElement: null,
      lexicon: {
        meaning: "The spell's hits ignore the target's shield entirely.",
        triggers: ["străpunge", "trece prin armură", "ignoră scutul", "perforează"],
        notToConfuseWith: "An ordinary hit.",
      },
    },
    volley: {
      label: "Rafală",
      cost: 20,
      requiresElement: null,
      secondHitDamage: 8,
      lexicon: {
        meaning: "A second, separate hit.",
        triggers: ["ploaie de", "trei săgeți", "cioburi", "de două ori", "roi"],
        notToConfuseWith: "One single big hit (Explozie).",
      },
    },
    dodge: {
      label: "Eschivă",
      cost: 35,
      requiresElement: null,
      lexicon: {
        meaning:
          "The caster avoids every hit of the first direct spell that would touch them this turn.",
        triggers: [
          "dispar",
          "mă feresc",
          "pas lateral",
          "mă topesc în ceață",
          "apar în altă parte",
        ],
        notToConfuseWith: "Blocking (Scut).",
      },
    },
  },
} satisfies Catalog;

/** The validated catalog. Parsing at import time means a broken catalog never loads. */
export const catalog: Catalog = catalogSchema.parse(RAW_CATALOG);

export { catalogSchema };

export function isFormId(id: string): id is FormId {
  return (FORM_IDS as readonly string[]).includes(id);
}

export function isElementId(id: string): id is ElementId {
  return (ELEMENT_IDS as readonly string[]).includes(id);
}

export function isEffectId(id: string): id is EffectId {
  return (EFFECT_IDS as readonly string[]).includes(id);
}

export function runeKind(id: RuneId): RuneKind {
  if (isFormId(id)) return "form";
  if (isElementId(id)) return "element";
  return "effect";
}

/** Position in the catalog, used for deterministic ordering and tie-breaks. */
export function catalogIndex(id: RuneId): number {
  return RUNE_IDS.indexOf(id);
}

export function runeCost(id: RuneId): number {
  if (isFormId(id)) return catalog.forms[id].cost;
  if (isElementId(id)) return catalog.elements[id].cost;
  return catalog.effects[id].cost;
}

export function runeLabel(id: RuneId): string {
  if (isFormId(id)) return catalog.forms[id].label;
  if (isElementId(id)) return catalog.elements[id].label;
  return catalog.effects[id].label;
}

export function runeLexicon(id: RuneId): Catalog["forms"]["projectile"]["lexicon"] {
  if (isFormId(id)) return catalog.forms[id].lexicon;
  if (isElementId(id)) return catalog.elements[id].lexicon;
  return catalog.effects[id].lexicon;
}
