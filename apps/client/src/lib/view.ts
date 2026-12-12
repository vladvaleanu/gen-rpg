import {
  abilityRunes,
  CLASSES,
  type ClassId,
  catalog,
  describeSpell,
  type EffectId,
  type ElementId,
  type FormId,
  type RuneId,
  type RuneKind,
  resolveStats,
  runeCost,
  runeKind,
  runeLabel,
  type SpellStats,
  sortEffects,
} from "@arena/runes";
import { ro } from "../copy/ro";

/**
 * View models for the components (docs/design-system/components.md, "Date"): every text comes
 * from `ro`, every number from the catalog through `resolveStats`. Components only draw them.
 */

export interface TooltipContent {
  readonly title: string;
  /** Right of the title: „efect · 20p”, „Orbită, Foc, Scut · 3 mană”. */
  readonly kind?: string;
  readonly body: string;
  /** An interaction, in a smaller line: „Sparge scutul de gheață înainte de impact.” */
  readonly rule?: string;
  /** Spell titles are Cinzel in the element's core; runes and statuses are Inter. */
  readonly spell?: boolean;
}

export interface RuneView {
  readonly id: RuneId;
  readonly kind: RuneKind;
  readonly label: string;
  readonly points: number;
  /** The player's words that called the rune; shown to the author only. */
  readonly quote?: string;
  readonly tooltip: TooltipContent;
}

export interface SpellView {
  readonly name: string;
  /** The form gives the spell's icon on a slot. */
  readonly form: FormId;
  readonly element: ElementId;
  /** Kept runes in card order: form, element, effects. */
  readonly runes: readonly RuneView[];
  /** Runes asked for and cut by the budget („Ajustat”). */
  readonly cut: readonly RuneView[];
  readonly adjusted: boolean;
  readonly power: number;
  readonly budget: number;
  readonly mana: number;
  readonly cooldown: number;
  readonly description: string;
  /** „26 damage · apoi 6 pe tură, 2 ture”. */
  readonly summary: string;
  readonly stats: SpellStats;
}

/** First sentence as the body, the rest as the rule. */
export function splitSentences(text: string): { body: string; rule?: string } {
  const match = /^(.+?\.)\s+(.+)$/su.exec(text);
  if (!match?.[1] || !match[2]) return { body: text };
  return { body: match[1], rule: match[2] };
}

export function runeTooltip(id: RuneId): TooltipContent {
  const kind = ro.incantation.card.runeKinds[runeKind(id)];
  return {
    title: runeLabel(id),
    kind: ro.incantation.card.runeTooltipKind(kind, runeCost(id)),
    ...splitSentences(ro.runeTooltips[id]()),
  };
}

export function runeView(id: RuneId, quote?: string): RuneView {
  const base = {
    id,
    kind: runeKind(id),
    label: runeLabel(id),
    points: runeCost(id),
    tooltip: runeTooltip(id),
  };
  return quote === undefined ? base : { ...base, quote };
}

/** A cut rune explains itself: the budget took it out. */
function cutView(id: RuneId, quote?: string): RuneView {
  const view = runeView(id, quote);
  return { ...view, tooltip: { ...view.tooltip, rule: ro.incantation.card.adjustedHint } };
}

/** The effect in short, as numbered parts: „26 damage”, „apoi 6 pe tură, 2 ture”, „scut 25”. */
export function effectParts(
  stats: SpellStats,
  shieldText: (n: number) => string = ro.incantation.card.shield,
): string[] {
  const parts: string[] = [];
  if (stats.directDamage > 0) parts.push(ro.common.damage(stats.directDamage));
  if (stats.delayTurns > 0) parts.push(ro.battle.pulsePending);
  if (stats.piercesShield) parts.push(ro.incantation.card.pierce);
  for (const dot of stats.overTime) {
    parts.push(ro.incantation.card.overTime(dot.damagePerTurn, dot.durationTurns));
  }
  if (stats.manaPenalty > 0) parts.push(ro.incantation.card.slow);
  if (stats.selfShield > 0) parts.push(shieldText(stats.selfShield));
  if (stats.dodge) parts.push(ro.incantation.card.dodge);
  return parts;
}

export function effectSummary(stats: SpellStats): string {
  return effectParts(stats).join(` ${ro.common.separator} `);
}

export interface SpellInput {
  readonly name: string;
  readonly form: FormId;
  readonly element: ElementId;
  readonly effects: readonly EffectId[];
  readonly quotes?: readonly { readonly id: RuneId; readonly quote: string }[];
  readonly dropped?: readonly { readonly id: RuneId; readonly quote?: string }[];
}

export function spellView(input: SpellInput): SpellView {
  const effects = sortEffects(input.effects);
  const quoteOf = (id: RuneId) => input.quotes?.find((q) => q.id === id)?.quote;
  const ids: RuneId[] = [input.form, input.element, ...effects];
  const stats = resolveStats({ form: input.form, element: input.element, effects });
  const cut = (input.dropped ?? []).map((d) => cutView(d.id, d.quote));
  return {
    name: input.name,
    form: input.form,
    element: input.element,
    runes: ids.map((id) => runeView(id, quoteOf(id))),
    cut,
    adjusted: cut.length > 0,
    power: stats.power,
    budget: catalog.rules.powerBudget,
    mana: stats.mana,
    cooldown: stats.cooldownTurns,
    description: describeSpell({ form: input.form, element: input.element, effects }),
    summary: effectSummary(stats),
    stats,
  };
}

/** A class's base ability (slots 1–3), with the class element. */
export function abilityView(classId: ClassId, index: 0 | 1 | 2): SpellView {
  const ability = CLASSES[classId].baseAbilities[index];
  const runes = abilityRunes(classId, ability);
  return spellView({ name: ability.name, ...runes });
}

/** The slot tooltip: „Scut de cenușă” / „Orbită, Foc, Scut · 3 mană” / „8 damage, scut 25 pe tine…” */
export function slotTooltip(spell: SpellView): TooltipContent {
  const runes = spell.runes.map((rune) => rune.label).join(", ");
  const effects = effectParts(spell.stats, ro.battle.slots.shieldOnYou).join(", ");
  return {
    title: spell.name,
    kind: ro.battle.slots.tooltipKind(runes, spell.mana),
    body: ro.battle.slots.tooltipBody(effects, spell.cooldown),
    spell: true,
  };
}

/** A part of a log line's result; a part about a status shows the status's icon. */
export interface LogPart {
  readonly text: string;
  readonly status?: StatusKind;
  readonly element?: ElementId;
}

export type StatusKind = "burn" | "pool" | "slow" | "shield" | "iceShield" | "dodge" | "pulse";

export type StatusInput =
  | {
      readonly kind: "burn" | "pool";
      readonly element: ElementId;
      readonly damage: number;
      readonly turnsLeft: number;
    }
  | {
      readonly kind: "slow";
      readonly element: ElementId;
      readonly turnsLeft: number;
      /** Mana gained at the next turn end, and the usual gain. */
      readonly gain: number;
      readonly usual: number;
    }
  | { readonly kind: "shield" | "iceShield"; readonly element: ElementId; readonly absorb: number }
  | { readonly kind: "dodge"; readonly element: ElementId }
  | { readonly kind: "pulse"; readonly element: ElementId; readonly damage: number };

export interface StatusView {
  readonly kind: StatusKind;
  readonly element: ElementId;
  /** The name on the chip: „Arsură”, „Scut”, „Puls”. */
  readonly short: string;
  /** The number on the chip: turns left, shield size or pending damage. */
  readonly value?: number;
  /** Turns left, when the status counts down: 1 draws the chip as the last turn. */
  readonly turnsLeft?: number;
  /** Full accessible name: „Arsură, 6 damage pe tură, încă 2 ture”. */
  readonly label: string;
  readonly tooltip: TooltipContent;
}

export function statusView(input: StatusInput): StatusView {
  const base = { kind: input.kind, element: input.element, short: ro.statusShort[input.kind] };
  const tooltip = (text: string) => ({ title: ro.statuses[input.kind], ...splitSentences(text) });
  switch (input.kind) {
    case "burn":
    case "pool":
      return {
        ...base,
        value: input.turnsLeft,
        turnsLeft: input.turnsLeft,
        label: ro.statusAria[input.kind](input.damage, input.turnsLeft),
        tooltip: tooltip(ro.statusTooltips[input.kind](input.damage, input.turnsLeft)),
      };
    case "slow":
      return {
        ...base,
        value: input.turnsLeft,
        turnsLeft: input.turnsLeft,
        label: ro.statusAria.slow(input.turnsLeft),
        tooltip: tooltip(ro.statusTooltips.slow(input.gain, input.usual)),
      };
    case "shield":
    case "iceShield":
      return {
        ...base,
        value: input.absorb,
        label: ro.statusAria[input.kind](input.absorb),
        tooltip: tooltip(ro.statusTooltips[input.kind](input.absorb)),
      };
    case "dodge":
      return { ...base, label: ro.statusAria.dodge, tooltip: tooltip(ro.statusTooltips.dodge) };
    case "pulse":
      return {
        ...base,
        value: input.damage,
        label: ro.statusAria.pulse(input.damage),
        tooltip: tooltip(ro.statusTooltips.pulse(input.damage)),
      };
  }
}
