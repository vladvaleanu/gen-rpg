import {
  autoplay,
  type Match,
  type MatchSetup,
  type MatchSpell,
  STRATEGIES,
  STRATEGY_IDS,
  type StrategyId,
} from "@arena/engine";
import {
  CLASSES,
  type ClassId,
  createRng,
  defaultVisuals,
  pickIndex,
  type SpellRunes,
} from "@arena/runes";
import type { SimConfig } from "./config";
import { enumerateSpells } from "./enumerate";
import { spellLabel } from "./metrics";

/**
 * Simulated duels (docs/DESIGN.md, "Catalogul de rune" → "Dueluri"): Mag against Cavaler through
 * the engine, with sampled Grimoires and every pair of strategies. Deterministic: the sample comes
 * from a fixed seed.
 */

function toMatchSpell(spell: SpellRunes, id: string): MatchSpell {
  return {
    id,
    name: spellLabel(spell),
    ...spell,
    effects: [...spell.effects],
    visual: defaultVisuals(spell),
    seed: id,
  };
}

/** `count` Grimoires of 3 different valid spells, sampled from a fixed seed. */
export function sampleGrimoires(classId: ClassId, count: number, seed: string): MatchSpell[][] {
  const spells = enumerateSpells(classId);
  const rng = createRng(`${seed}:${classId}`);
  return Array.from({ length: count }, (_, g) => {
    const picked = new Set<number>();
    while (picked.size < 3) picked.add(pickIndex(rng, spells.length));
    return [...picked].map((index, slot) =>
      toMatchSpell(spells[index] as SpellRunes, `${classId}-${g}-${slot}`),
    );
  });
}

export interface SpellUse {
  readonly casts: number;
  readonly damage: number;
}

const SIDE: Readonly<Record<"p1" | "p2", ClassId>> = { p1: "ashMage", p2: "frostKnight" };

/** Casts and direct damage of each spell, by class and spell name. */
function spellUse(match: Match): Record<ClassId, Record<string, SpellUse>> {
  const use: Record<ClassId, Record<string, SpellUse>> = { ashMage: {}, frostKnight: {} };
  const names: Record<string, string> = {};
  const add = (classId: ClassId, name: string, casts: number, damage: number) => {
    const entry = use[classId][name] ?? { casts: 0, damage: 0 };
    use[classId][name] = { casts: entry.casts + casts, damage: entry.damage + damage };
  };
  for (const turn of match.turns) {
    for (const event of turn.events) {
      if (event.type === "cast") {
        names[`${event.player}:${event.spell.id}`] = event.spell.name;
        add(SIDE[event.player], event.spell.name, 1, 0);
      } else if (event.type === "hit") {
        const name = names[`${event.attacker}:${event.spellId}`] ?? event.spellId;
        add(SIDE[event.attacker], name, 0, event.damage);
      }
    }
  }
  return use;
}

export interface DuelOutcome {
  readonly mage: StrategyId;
  readonly knight: StrategyId;
  readonly winner: ClassId | null;
  readonly turns: number;
  readonly byTurnLimit: boolean;
  /** Labels of the Grimoire spells on each side. */
  readonly grimoires: Readonly<Record<ClassId, readonly string[]>>;
  /** Per class: casts and direct damage of each spell, by name. */
  readonly spells: Readonly<Record<ClassId, Readonly<Record<string, SpellUse>>>>;
}

export function playDuels(config: SimConfig): DuelOutcome[] {
  const mage = sampleGrimoires("ashMage", config.duelGrimoires, config.duelSeed);
  const knight = sampleGrimoires("frostKnight", config.duelGrimoires, config.duelSeed);
  const outcomes: DuelOutcome[] = [];
  mage.forEach((mageGrimoire, i) => {
    knight.forEach((knightGrimoire, j) => {
      for (const mageStrategy of STRATEGY_IDS) {
        for (const knightStrategy of STRATEGY_IDS) {
          const setup: MatchSetup = {
            seed: `${config.duelSeed}:${i}:${j}`,
            players: {
              p1: { classId: "ashMage", grimoire: mageGrimoire },
              p2: { classId: "frostKnight", grimoire: knightGrimoire },
            },
          };
          const match = autoplay(setup, {
            p1: STRATEGIES[mageStrategy],
            p2: STRATEGIES[knightStrategy],
          });
          const result = match.state.result;
          if (!result) throw new Error("autoplay ended without a result");
          outcomes.push({
            mage: mageStrategy,
            knight: knightStrategy,
            winner:
              result.winner === "p1" ? "ashMage" : result.winner === "p2" ? "frostKnight" : null,
            turns: result.turn,
            byTurnLimit: result.reason === "turnLimit",
            spells: spellUse(match),
            grimoires: {
              ashMage: mageGrimoire.map((spell) => spell.name),
              frostKnight: knightGrimoire.map((spell) => spell.name),
            },
          });
        }
      }
    });
  });
  return outcomes;
}

export interface DuelStats {
  readonly matches: number;
  readonly wins: Readonly<Record<ClassId, number>>;
  readonly draws: number;
  /** Wins plus half the draws: the share the targets are checked against. */
  readonly score: Readonly<Record<ClassId, number>>;
  readonly averageTurns: number;
  /** Share of matches that lasted within the target turns. */
  readonly withinTarget: number;
  readonly byTurnLimit: number;
}

export function duelStats(outcomes: readonly DuelOutcome[], config: SimConfig): DuelStats {
  const matches = outcomes.length;
  const share = (count: number) => (matches === 0 ? 0 : count / matches);
  const count = (test: (outcome: DuelOutcome) => boolean) => outcomes.filter(test).length;
  return {
    matches,
    wins: {
      ashMage: share(count((o) => o.winner === "ashMage")),
      frostKnight: share(count((o) => o.winner === "frostKnight")),
    },
    draws: share(count((o) => o.winner === null)),
    score: {
      ashMage: share(count((o) => o.winner === "ashMage") + count((o) => o.winner === null) / 2),
      frostKnight: share(
        count((o) => o.winner === "frostKnight") + count((o) => o.winner === null) / 2,
      ),
    },
    averageTurns: matches === 0 ? 0 : outcomes.reduce((sum, o) => sum + o.turns, 0) / matches,
    withinTarget: share(
      count((o) => o.turns >= config.targetTurns[0] && o.turns <= config.targetTurns[1]),
    ),
    byTurnLimit: share(count((o) => o.byTurnLimit)),
  };
}

/**
 * True when both classes score within the target share (a draw counts as half) and the average
 * match lasts within the target turns.
 */
export function onTarget(stats: DuelStats, config: SimConfig): boolean {
  const [low, high] = config.targetWinRate;
  const winsOk = Object.values(stats.score).every((rate) => rate >= low && rate <= high);
  const turnsOk =
    stats.averageTurns >= config.targetTurns[0] && stats.averageTurns <= config.targetTurns[1];
  return winsOk && turnsOk;
}

export interface SpellImpact {
  readonly classId: ClassId;
  readonly label: string;
  readonly matches: number;
  /** Win share of the class in the matches where the spell was in its Grimoire. */
  readonly winRate: number;
}

/** For each Grimoire spell: how often its class won when it had it. */
export function spellImpact(outcomes: readonly DuelOutcome[]): SpellImpact[] {
  const tally = new Map<
    string,
    { classId: ClassId; label: string; matches: number; wins: number }
  >();
  for (const outcome of outcomes) {
    for (const classId of ["ashMage", "frostKnight"] as const) {
      for (const label of outcome.grimoires[classId]) {
        const key = `${classId}:${label}`;
        const entry = tally.get(key) ?? { classId, label, matches: 0, wins: 0 };
        entry.matches += 1;
        if (outcome.winner === classId) entry.wins += 1;
        tally.set(key, entry);
      }
    }
  }
  return [...tally.values()]
    .map(({ classId, label, matches, wins }) => ({
      classId,
      label,
      matches,
      winRate: wins / matches,
    }))
    .sort((a, b) => b.winRate - a.winRate || a.label.localeCompare(b.label));
}

export const CLASS_LABEL: Readonly<Record<ClassId, string>> = {
  ashMage: CLASSES.ashMage.label,
  frostKnight: CLASSES.frostKnight.label,
};
