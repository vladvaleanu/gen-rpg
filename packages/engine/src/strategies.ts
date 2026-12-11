import { resolveStats, type SpellStats } from "@arena/runes";
import type { TurnInput } from "./actions";
import { type Match, playTurn, startMatch } from "./match";
import { checkInput } from "./resolve";
import type { MatchSpell } from "./spells";
import {
  type FighterState,
  type MatchSetup,
  type MatchState,
  opponentOf,
  type PlayerId,
  SLOT_IDS,
  type SlotId,
} from "./state";

/**
 * Simple ways to play, for the Golem and the simulated duels. A strategy only picks among the
 * spells the player can cast now; it never improvises. Deterministic: the same state gives the
 * same choice.
 */

export const STRATEGY_IDS = ["aggressive", "defensive", "mixed"] as const;
export type StrategyId = (typeof STRATEGY_IDS)[number];
export type Strategy = (state: MatchState, player: PlayerId) => TurnInput;

export interface CastOption {
  readonly slot: SlotId;
  readonly spell: MatchSpell;
  readonly stats: SpellStats;
}

const PASS: TurnInput = { action: { kind: "pass", timedOut: false } };

/** The slots the player can cast this turn, in slot order. */
export function castOptions(state: MatchState, player: PlayerId): CastOption[] {
  const fighter = state.fighters[player];
  return SLOT_IDS.flatMap((slot) => {
    const spell = fighter.slots[slot];
    const input: TurnInput = { action: { kind: "cast", slot } };
    if (!spell || checkInput(state, player, input) !== null) return [];
    return [{ slot, spell, stats: resolveStats(spell) }];
  });
}

/**
 * Damage the spell would deal to the target, through the target's current shield, with its
 * effects over time counted in full. An estimate for choosing, not a rule.
 */
export function expectedDamage(stats: SpellStats, target: FighterState): number {
  let shield = target.shield?.value ?? 0;
  if (stats.breaksIceShield && target.shield?.ice) shield = 0;
  let total = 0;
  for (const hit of stats.hits) {
    if (stats.piercesShield) {
      total += hit;
      continue;
    }
    const absorbable = stats.halvesTargetShield ? Math.floor(shield / 2) : shield;
    const absorbed = Math.min(absorbable, hit);
    shield -= absorbed;
    total += hit - absorbed;
  }
  for (const dot of stats.overTime) total += dot.damagePerTurn * dot.durationTurns;
  return total;
}

function cast(option: CastOption): TurnInput {
  return { action: { kind: "cast", slot: option.slot } };
}

/** The first option with the highest score; options keep slot order, so ties are stable. */
function best(options: readonly CastOption[], score: (option: CastOption) => number) {
  let chosen: CastOption | undefined;
  let top = Number.NEGATIVE_INFINITY;
  for (const option of options) {
    const value = score(option);
    if (value > top) {
      top = value;
      chosen = option;
    }
  }
  return chosen;
}

/** The most damage now; on a tie, the cheaper spell. */
export const aggressive: Strategy = (state, player) => {
  const target = state.fighters[opponentOf(player)];
  const chosen = best(
    castOptions(state, player),
    (option) => expectedDamage(option.stats, target) * 100 - option.stats.mana,
  );
  return chosen ? cast(chosen) : PASS;
};

/**
 * A shield first, a dodge against a waiting Puls, otherwise the attack with the most damage per
 * mana; passes when nothing can be cast.
 */
export const defensive: Strategy = (state, player) => {
  const self = state.fighters[player];
  const opponent = state.fighters[opponentOf(player)];
  const options = castOptions(state, player);
  if (!self.shield) {
    const shield = best(
      options.filter((option) => option.stats.selfShield > 0),
      (option) => option.stats.selfShield * 100 + expectedDamage(option.stats, opponent),
    );
    if (shield) return cast(shield);
  }
  if (opponent.pendingPulse) {
    const dodge = options.find((option) => option.stats.dodge);
    if (dodge) return cast(dodge);
  }
  const attack = best(
    options,
    (option) => expectedDamage(option.stats, opponent) / option.stats.mana,
  );
  return attack ? cast(attack) : PASS;
};

/** Aggressive while ahead or even on share of HP, defensive while behind. */
export const mixed: Strategy = (state, player) => {
  const self = state.fighters[player];
  const opponent = state.fighters[opponentOf(player)];
  const behind = self.hp * opponent.maxHp < opponent.hp * self.maxHp;
  return behind ? defensive(state, player) : aggressive(state, player);
};

export const STRATEGIES: Readonly<Record<StrategyId, Strategy>> = { aggressive, defensive, mixed };

/** Plays a whole match with a strategy on each side. */
export function autoplay(
  setup: MatchSetup,
  strategies: Readonly<Record<PlayerId, Strategy>>,
): Match {
  let match = startMatch(setup);
  while (!match.state.result) {
    const { state } = match;
    match = playTurn(match, { p1: strategies.p1(state, "p1"), p2: strategies.p2(state, "p2") });
  }
  return match;
}
