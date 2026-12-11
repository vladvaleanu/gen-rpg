import {
  CLASS_IDS,
  CLASSES,
  type ClassId,
  catalog,
  resolveStats,
  runeLabel,
  type SpellRunes,
  type SpellStats,
} from "@arena/runes";
import type { SimConfig } from "./config";

export interface SpellMetrics {
  readonly classId: ClassId;
  readonly spell: SpellRunes;
  readonly label: string;
  readonly power: number;
  readonly mana: number;
  /** Direct damage landing this turn. */
  readonly instantDamage: number;
  /** Direct and over-time damage within the horizon, against no shield. */
  readonly damage: number;
  /** Same, against the reference shield of the opponent's element. */
  readonly damageVsShield: number;
  /** HP-equivalent of the spell's own shield and dodge. */
  readonly defense: number;
  /** HP-equivalent of the mana taken from the opponent. */
  readonly control: number;
  readonly damagePerMana: number;
  /** HP-equivalent of everything the spell does, per mana. */
  readonly valuePerMana: number;
}

export function spellLabel(spell: SpellRunes): string {
  return [spell.form, spell.element, ...spell.effects].map(runeLabel).join(" + ");
}

/** The class the simulator pits this class against: the other one in the prototype. */
export function opponentOf(classId: ClassId): ClassId {
  return CLASS_IDS.find((id) => id !== classId) ?? classId;
}

/** Direct damage that gets through a shield, hit by hit. */
export function directDamageThroughShield(
  stats: SpellStats,
  shield: number,
  shieldIsIce: boolean,
): number {
  let remaining = stats.breaksIceShield && shieldIsIce ? 0 : shield;
  let total = 0;
  for (const hit of stats.hits) {
    if (stats.piercesShield) {
      total += hit;
      continue;
    }
    const absorbable = stats.halvesTargetShield ? Math.floor(remaining / 2) : remaining;
    const absorbed = Math.min(absorbable, hit);
    remaining -= absorbed;
    total += hit - absorbed;
  }
  return total;
}

function overTimeDamage(stats: SpellStats, horizon: number): number {
  return stats.overTime.reduce(
    (sum, dot) => sum + dot.damagePerTurn * Math.min(dot.durationTurns, horizon),
    0,
  );
}

export function measureSpell(classId: ClassId, spell: SpellRunes, config: SimConfig): SpellMetrics {
  const stats = resolveStats(spell);
  const opponentElement = CLASSES[opponentOf(classId)].element;
  const opponentShieldIsIce = catalog.elements[opponentElement].iceShields;

  const lands = stats.delayTurns < config.horizonTurns;
  const direct = lands ? stats.directDamage : 0;
  const directVsShield = lands
    ? directDamageThroughShield(stats, config.referenceShield, opponentShieldIsIce)
    : 0;
  const dot = overTimeDamage(stats, config.horizonTurns);
  const delayFactor = stats.delayTurns > 0 ? config.delayedDamageFactor : 1;

  const defense = stats.selfShield * config.ownShieldFactor + (stats.dodge ? config.dodgeValue : 0);
  const control = stats.manaPenalty * config.manaValue;
  const weightedDamage = (direct * delayFactor + dot + (directVsShield * delayFactor + dot)) / 2;

  return {
    classId,
    spell,
    label: spellLabel(spell),
    power: stats.power,
    mana: stats.mana,
    instantDamage: stats.delayTurns === 0 ? stats.directDamage : 0,
    damage: direct + dot,
    damageVsShield: directVsShield + dot,
    defense,
    control,
    damagePerMana: (direct + dot) / stats.mana,
    valuePerMana: (weightedDamage + defense + control) / stats.mana,
  };
}

export function median(values: readonly number[]): number {
  if (values.length === 0) return Number.NaN;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  const upper = sorted[middle] ?? Number.NaN;
  return sorted.length % 2 === 1 ? upper : ((sorted[middle - 1] ?? upper) + upper) / 2;
}
