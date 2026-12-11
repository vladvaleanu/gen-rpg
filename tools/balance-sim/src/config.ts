/**
 * Simulator assumptions (docs/DESIGN.md, "Catalogul de rune" → "Echilibrul se verifică
 * automat"). They are estimates, not game values, so they live here and not in the catalog.
 */
export interface SimConfig {
  /** Turns counted for "damage over 3 turns", the cast turn included. */
  readonly horizonTurns: number;
  /** Shield on the target in the second scenario. */
  readonly referenceShield: number;
  /** Delayed damage is worth less: the opponent sees it coming. */
  readonly delayedDamageFactor: number;
  /** Own shield is worth less than its points: not every point gets used. */
  readonly ownShieldFactor: number;
  /** HP-equivalent of Eschivă. */
  readonly dodgeValue: number;
  /** HP-equivalent of one mana taken from the opponent. */
  readonly manaValue: number;
  /** Metric used for top/bottom tables and outliers. */
  readonly metric: "valuePerMana" | "damagePerMana";
  /** Outlier: above this multiple of the median of the same class and mana cost. */
  readonly outlierAbove: number;
  /** Trap (informative): below this multiple of the same median. */
  readonly trapBelow: number;
  /** Rows in the top and bottom tables. */
  readonly tableSize: number;
  /** Duels: seed of the Grimoire sample. */
  readonly duelSeed: string;
  /** Duels: Grimoires sampled per class; every pair plays with every pair of strategies. */
  readonly duelGrimoires: number;
  /** Duels: target average length, in turns (docs/DESIGN.md, "Plan de dezvoltare", etapa 3). */
  readonly targetTurns: readonly [number, number];
  /** Duels: target win share of each class. */
  readonly targetWinRate: readonly [number, number];
}

export const DEFAULT_CONFIG: SimConfig = {
  horizonTurns: 3,
  referenceShield: 15,
  delayedDamageFactor: 0.85,
  ownShieldFactor: 0.75,
  dodgeValue: 15,
  manaValue: 10,
  metric: "valuePerMana",
  outlierAbove: 1.25,
  trapBelow: 0.75,
  tableSize: 10,
  duelSeed: "dueluri-v1",
  duelGrimoires: 60,
  targetTurns: [5, 7],
  targetWinRate: [0.45, 0.55],
};
