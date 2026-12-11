import {
  type ClassId,
  catalog,
  catalogIndex,
  EFFECT_IDS,
  type EffectId,
  type ElementId,
  type FormId,
  isEffectId,
  isElementId,
  isFormId,
  type RuneId,
  runeCost,
} from "./catalog";
import { CLASSES } from "./classes";
import type { InterpreterChoice, RejectionCategory } from "./schemas";

/** A spell reduced to its runes: one form, one element, 0–2 distinct effects in catalog order. */
export interface SpellRunes {
  readonly form: FormId;
  readonly element: ElementId;
  readonly effects: readonly EffectId[];
}

export type ValidationIssue =
  | { readonly code: "missing_form" }
  | { readonly code: "multiple_forms"; readonly runes: readonly FormId[] }
  | { readonly code: "form_not_allowed"; readonly rune: FormId }
  | { readonly code: "missing_element" }
  | { readonly code: "multiple_elements"; readonly runes: readonly ElementId[] }
  | { readonly code: "element_not_allowed"; readonly rune: ElementId }
  | { readonly code: "effect_not_allowed"; readonly rune: EffectId }
  | { readonly code: "effect_requires_element"; readonly rune: EffectId }
  | { readonly code: "duplicate_effect"; readonly rune: EffectId }
  | { readonly code: "too_many_effects"; readonly count: number }
  | { readonly code: "over_budget"; readonly power: number };

export type ValidationResult =
  | { readonly ok: true; readonly spell: SpellRunes }
  | { readonly ok: false; readonly issues: readonly ValidationIssue[] };

/** Sorts effects by catalog order, the canonical order of a spell. */
export function sortEffects(effects: readonly EffectId[]): EffectId[] {
  return [...effects].sort((a, b) => EFFECT_IDS.indexOf(a) - EFFECT_IDS.indexOf(b));
}

/**
 * Strict check of a rune list for a class: exactly one allowed form, exactly one allowed
 * element, 0–2 distinct allowed effects, within the power budget. Repairs happen elsewhere.
 */
export function validateSpell(classId: ClassId, runes: readonly RuneId[]): ValidationResult {
  const cls = CLASSES[classId];
  const issues: ValidationIssue[] = [];
  const forms = runes.filter(isFormId);
  const elements = runes.filter(isElementId);
  const effects = runes.filter(isEffectId);

  if (forms.length === 0) issues.push({ code: "missing_form" });
  if (forms.length > 1) issues.push({ code: "multiple_forms", runes: forms });
  for (const form of forms) {
    if (!cls.forms.includes(form)) issues.push({ code: "form_not_allowed", rune: form });
  }

  if (elements.length === 0) issues.push({ code: "missing_element" });
  if (elements.length > 1) issues.push({ code: "multiple_elements", runes: elements });
  for (const element of elements) {
    if (element !== cls.element) issues.push({ code: "element_not_allowed", rune: element });
  }

  const seen = new Set<EffectId>();
  for (const effect of effects) {
    if (seen.has(effect)) issues.push({ code: "duplicate_effect", rune: effect });
    seen.add(effect);
    if (!cls.effects.includes(effect)) issues.push({ code: "effect_not_allowed", rune: effect });
    const required = catalog.effects[effect].requiresElement;
    if (required !== null && !elements.includes(required)) {
      issues.push({ code: "effect_requires_element", rune: effect });
    }
  }
  if (seen.size > catalog.rules.maxEffects) {
    issues.push({ code: "too_many_effects", count: seen.size });
  }

  const power = runes.reduce((sum, id) => sum + runeCost(id), 0);
  if (power > catalog.rules.powerBudget) issues.push({ code: "over_budget", power });

  const [form] = forms;
  const [element] = elements;
  if (issues.length > 0 || form === undefined || element === undefined) {
    return { ok: false, issues };
  }
  return { ok: true, spell: { form, element, effects: sortEffects(effects) } };
}

/** Sum of the point costs of a spell's runes. */
export function computePower(spell: SpellRunes): number {
  return (
    runeCost(spell.form) +
    runeCost(spell.element) +
    spell.effects.reduce((sum, effect) => sum + runeCost(effect), 0)
  );
}

/** Mana cost: power divided by the catalog's power-per-mana, rounded up. */
export function manaCost(power: number): number {
  if (!Number.isInteger(power) || power <= 0) {
    throw new RangeError(`power must be a positive integer, got ${power}`);
  }
  return Math.ceil(power / catalog.rules.powerPerMana);
}

/** Turns a spell cannot be cast again after use, by its mana cost. */
export function cooldownTurns(mana: number): number {
  const tier = catalog.rules.cooldownTiers.find((t) => mana <= t.upToMana);
  const last = catalog.rules.cooldownTiers[catalog.rules.cooldownTiers.length - 1];
  return (tier ?? last)?.turns ?? 0;
}

export interface PrioritizedEffect {
  readonly id: EffectId;
  /** Higher is more important. */
  readonly priority: number;
}

export interface BudgetResult {
  readonly effects: readonly EffectId[];
  readonly dropped: readonly EffectId[];
  readonly adjusted: boolean;
  readonly power: number;
}

/**
 * Drops the lowest-priority effects until the spell has at most `maxEffects` effects and fits
 * the power budget. Ties drop the more expensive effect first, then the later one in the
 * catalog. Effects are expected to be distinct.
 */
export function applyBudget(
  form: FormId,
  element: ElementId,
  effects: readonly PrioritizedEffect[],
): BudgetResult {
  const kept = [...effects];
  const dropped: EffectId[] = [];
  const powerOf = (list: readonly PrioritizedEffect[]) =>
    runeCost(form) + runeCost(element) + list.reduce((sum, e) => sum + runeCost(e.id), 0);

  while (
    kept.length > 0 &&
    (kept.length > catalog.rules.maxEffects || powerOf(kept) > catalog.rules.powerBudget)
  ) {
    let victimIndex = 0;
    for (let i = 1; i < kept.length; i++) {
      const candidate = kept[i];
      const victim = kept[victimIndex];
      if (candidate && victim && dropsBefore(candidate, victim)) victimIndex = i;
    }
    const [victim] = kept.splice(victimIndex, 1);
    if (victim) dropped.push(victim.id);
  }

  return {
    effects: sortEffects(kept.map((e) => e.id)),
    dropped,
    adjusted: dropped.length > 0,
    power: powerOf(kept),
  };
}

function dropsBefore(a: PrioritizedEffect, b: PrioritizedEffect): boolean {
  if (a.priority !== b.priority) return a.priority < b.priority;
  const costA = runeCost(a.id);
  const costB = runeCost(b.id);
  if (costA !== costB) return costA > costB;
  return catalogIndex(a.id) > catalogIndex(b.id);
}

export type PertinenceResult =
  | { readonly pertinent: true }
  | {
      readonly pertinent: false;
      readonly category: RejectionCategory;
      readonly quote?: string;
    };

/**
 * Whether an interpretation can become a spell of this class. The interpreter's own verdict
 * comes first; then the code rejects spells without a form and spells asking for another
 * class's element. The category always comes from the fixed list.
 */
export function isPertinent(
  choice: Pick<InterpreterChoice, "pertinent" | "rejection" | "runes">,
  classId: ClassId,
): PertinenceResult {
  if (!choice.pertinent) {
    const category = choice.rejection?.category ?? "no_spell";
    const quote = choice.rejection?.quote;
    return quote === undefined
      ? { pertinent: false, category }
      : { pertinent: false, category, quote };
  }
  if (!choice.runes.some((pick) => isFormId(pick.id))) {
    return { pertinent: false, category: "no_spell" };
  }
  const classElement = CLASSES[classId].element;
  const foreign = choice.runes.find((pick) => isElementId(pick.id) && pick.id !== classElement);
  if (foreign) {
    return foreign.quote === undefined
      ? { pertinent: false, category: "foreign_element" }
      : { pertinent: false, category: "foreign_element", quote: foreign.quote };
  }
  return { pertinent: true };
}

export interface DamageOverTime {
  readonly source: "burn" | "pool";
  readonly damagePerTurn: number;
  readonly durationTurns: number;
  readonly extinguishedByIceShield: boolean;
}

/** Final values of a spell, ready for the engine, the card and the simulator. */
export interface SpellStats {
  readonly power: number;
  readonly mana: number;
  readonly cooldownTurns: number;
  /** Direct hits in order; Explozie is already added to the first one. */
  readonly hits: readonly number[];
  readonly directDamage: number;
  /** 0 = this turn; 1 = attack phase of the next turn. Applies to every hit. */
  readonly delayTurns: number;
  readonly halvesTargetShield: boolean;
  readonly piercesShield: boolean;
  readonly breaksIceShield: boolean;
  /** Shield on the caster (Orbită + Scut add up). */
  readonly selfShield: number;
  readonly selfShieldIsIce: boolean;
  readonly shieldDurationTurns: number;
  readonly overTime: readonly DamageOverTime[];
  readonly manaPenalty: number;
  readonly dodge: boolean;
}

/** Turns a spell's runes into its final numbers, all from the catalog. */
export function resolveStats(spell: SpellRunes): SpellStats {
  const form = catalog.forms[spell.form];
  const element = catalog.elements[spell.element];
  const has = (effect: EffectId) => spell.effects.includes(effect);
  const { effects } = catalog;

  const firstHit = form.damage + (has("explosion") ? effects.explosion.bonusDamage : 0);
  const hits = has("volley") ? [firstHit, effects.volley.secondHitDamage] : [firstHit];

  const overTime: DamageOverTime[] = [];
  for (const source of ["burn", "pool"] as const) {
    if (has(source)) {
      const data = effects[source];
      overTime.push({
        source,
        damagePerTurn: data.damagePerTurn,
        durationTurns: data.durationTurns,
        extinguishedByIceShield: data.extinguishedByIceShield,
      });
    }
  }

  const selfShield = form.selfShield + (has("shield") ? effects.shield.absorb : 0);
  const power = computePower(spell);
  const mana = manaCost(power);

  return {
    power,
    mana,
    cooldownTurns: cooldownTurns(mana),
    hits,
    directDamage: hits.reduce((sum, hit) => sum + hit, 0),
    delayTurns: form.delayTurns,
    halvesTargetShield: form.halvesTargetShield,
    piercesShield: has("pierce"),
    breaksIceShield: has("explosion") && effects.explosion.breaksIceShield,
    selfShield,
    selfShieldIsIce: selfShield > 0 && element.iceShields,
    shieldDurationTurns: catalog.rules.shieldDurationTurns,
    overTime,
    manaPenalty: has("slow") ? effects.slow.manaPenalty : 0,
    dodge: has("dodge"),
  };
}
