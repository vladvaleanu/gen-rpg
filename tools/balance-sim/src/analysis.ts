import { CLASS_IDS, CLASSES, type ClassId, classHp } from "@arena/runes";
import type { SimConfig } from "./config";
import { enumerateSpells } from "./enumerate";
import { measureSpell, median, type SpellMetrics } from "./metrics";

export interface ManaGroup {
  readonly mana: number;
  readonly count: number;
  /** Median of the configured metric among spells of this class and mana cost. */
  readonly median: number;
}

export interface FlaggedSpell {
  readonly metrics: SpellMetrics;
  readonly median: number;
  /** Metric divided by the group median. */
  readonly ratio: number;
}

export interface ClassAnalysis {
  readonly classId: ClassId;
  readonly label: string;
  readonly hp: number;
  /** Sorted by the configured metric, best first. */
  readonly spells: readonly SpellMetrics[];
  readonly groups: readonly ManaGroup[];
  readonly outliers: readonly FlaggedSpell[];
  readonly traps: readonly FlaggedSpell[];
  readonly medianValuePerMana: number;
  readonly medianDamagePerMana: number;
}

const RATIO_EPSILON = 1e-9;

export function metricOf(metrics: SpellMetrics, config: SimConfig): number {
  return metrics[config.metric];
}

export function analyzeClass(classId: ClassId, config: SimConfig): ClassAnalysis {
  const spells = enumerateSpells(classId)
    .map((spell) => measureSpell(classId, spell, config))
    .sort((a, b) => metricOf(b, config) - metricOf(a, config) || a.label.localeCompare(b.label));

  const manaCosts = [...new Set(spells.map((s) => s.mana))].sort((a, b) => a - b);
  const groups = manaCosts.map((mana) => {
    const members = spells.filter((s) => s.mana === mana);
    return {
      mana,
      count: members.length,
      median: median(members.map((s) => metricOf(s, config))),
    };
  });

  const flag = (s: SpellMetrics): FlaggedSpell => {
    const groupMedian = groups.find((g) => g.mana === s.mana)?.median ?? Number.NaN;
    return { metrics: s, median: groupMedian, ratio: metricOf(s, config) / groupMedian };
  };
  const flagged = spells.map(flag);

  return {
    classId,
    label: CLASSES[classId].label,
    hp: classHp(classId),
    spells,
    groups,
    // "Above 125%" is strict: a ratio of exactly 1.25 must not count because of float noise.
    outliers: flagged.filter((f) => f.ratio > config.outlierAbove + RATIO_EPSILON),
    traps: flagged
      .filter((f) => f.ratio < config.trapBelow - RATIO_EPSILON)
      .sort((a, b) => a.ratio - b.ratio),
    medianValuePerMana: median(spells.map((s) => s.valuePerMana)),
    medianDamagePerMana: median(spells.map((s) => s.damagePerMana)),
  };
}

export function analyzeAll(config: SimConfig): ClassAnalysis[] {
  return CLASS_IDS.map((id) => analyzeClass(id, config));
}
