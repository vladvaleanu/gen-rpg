import { catalog, resolveStats, type SpellStats } from "@arena/runes";
import type { TurnInput, TurnInputs } from "./actions";
import type { MatchEvent } from "./events";
import { isSpellAllowed, type MatchSpell } from "./spells";
import {
  type FavorReason,
  type FavorSource,
  type FighterState,
  type MatchEndReason,
  type MatchState,
  opponentOf,
  PLAYER_IDS,
  type PlayerId,
  SLOT_IDS,
  type SlotId,
} from "./state";

/**
 * resolveTurn: the rules of a turn (docs/DESIGN.md, "Tura", "Reguli de bază", "Reguli de
 * rezolvare", "Publicul arenei"). Pure and deterministic: the same state and inputs always give
 * the same new state and the same events. Every number comes from the catalog.
 */

/** Why a player's input cannot be played. The server checks it before accepting a choice. */
export const INPUT_PROBLEMS = [
  "matchFinished",
  "emptySlot",
  "onCooldown",
  "notEnoughMana",
  "improvisationNotAllowed",
  "duplicateSpellId",
] as const;
export type InputProblem = (typeof INPUT_PROBLEMS)[number];

export class InvalidInputError extends Error {
  readonly player: PlayerId;
  readonly problem: InputProblem;

  constructor(player: PlayerId, problem: InputProblem) {
    super(`invalid input for ${player}: ${problem}`);
    this.name = "InvalidInputError";
    this.player = player;
    this.problem = problem;
  }
}

/** null when the input can be played in this state. */
export function checkInput(
  state: MatchState,
  player: PlayerId,
  input: TurnInput,
): InputProblem | null {
  if (state.result) return "matchFinished";
  const fighter = state.fighters[player];
  const { improvisation, action } = input;
  if (improvisation) {
    if (!isSpellAllowed(fighter.classId, improvisation)) return "improvisationNotAllowed";
    const taken = SLOT_IDS.some(
      (slot) => slot !== "improvisation" && fighter.slots[slot]?.id === improvisation.id,
    );
    if (taken) return "duplicateSpellId";
  }
  if (action.kind === "pass") return null;
  const replaced = action.slot === "improvisation" && improvisation !== undefined;
  const spell = replaced ? improvisation : fighter.slots[action.slot];
  if (!spell) return "emptySlot";
  // A new improvisation can be cast at once: the old one's cooldown does not carry over.
  if (!replaced && fighter.cooldowns[action.slot] > 0) return "onCooldown";
  if (fighter.mana < resolveStats(spell).mana) return "notEnoughMana";
  return null;
}

export interface TurnResolution {
  readonly state: MatchState;
  readonly events: readonly MatchEvent[];
}

type Mutable<T> = { -readonly [K in keyof T]: T[K] };

interface Fighter
  extends Mutable<Omit<FighterState, "slots" | "cooldowns" | "casts" | "favorSources">> {
  slots: Record<SlotId, MatchSpell | null>;
  cooldowns: Record<SlotId, number>;
  casts: Record<string, number>;
  favorSources: Record<FavorReason, FavorSource>;
}

interface Cast {
  readonly player: PlayerId;
  readonly slot: SlotId;
  readonly spell: MatchSpell;
  readonly stats: SpellStats;
}

const OVER_TIME = ["burn", "pool"] as const;

function copyFighter(fighter: FighterState): Fighter {
  return {
    ...fighter,
    slots: { ...fighter.slots },
    cooldowns: { ...fighter.cooldowns },
    casts: { ...fighter.casts },
    favorSources: { ...fighter.favorSources },
  };
}

/** Resolves one turn. Throws InvalidInputError when an input cannot be played (see checkInput). */
export function resolveTurn(state: MatchState, inputs: TurnInputs): TurnResolution {
  for (const player of PLAYER_IDS) {
    const problem = checkInput(state, player, inputs[player]);
    if (problem) throw new InvalidInputError(player, problem);
  }

  const { rules } = catalog;
  const fighters: Record<PlayerId, Fighter> = {
    p1: copyFighter(state.fighters.p1),
    p2: copyFighter(state.fighters.p2),
  };
  const events: MatchEvent[] = [];
  const favorQueue: { player: PlayerId; reason: FavorReason }[] = [];
  const dodge: Record<PlayerId, "none" | "ready" | "used"> = { p1: "none", p2: "none" };
  const casts: Cast[] = [];

  // Reveal: the hidden choices become public and mana is paid.
  for (const player of PLAYER_IDS) {
    const fighter = fighters[player];
    const { improvisation, action } = inputs[player];
    if (improvisation) {
      fighter.slots.improvisation = improvisation;
      fighter.cooldowns.improvisation = 0;
    }
    if (action.kind === "pass") {
      events.push({ type: "pass", phase: "reveal", player, timedOut: action.timedOut });
      continue;
    }
    const spell = fighter.slots[action.slot] as MatchSpell;
    const stats = resolveStats(spell);
    fighter.mana -= stats.mana;
    const count = (fighter.casts[spell.id] ?? 0) + 1;
    fighter.casts[spell.id] = count;
    events.push({
      type: "cast",
      phase: "reveal",
      player,
      slot: action.slot,
      spell,
      manaSpent: stats.mana,
      manaAfter: fighter.mana,
    });
    if (count === 1) {
      favorQueue.push({
        player,
        reason: action.slot === "improvisation" ? "improvisation" : "newSpell",
      });
    }
    if (count === rules.favorRepeatCast) favorQueue.push({ player, reason: "repeat" });
    casts.push({ player, slot: action.slot, spell, stats });
  }

  // Defense: shields and dodges first. An ice shield puts out the burn on its bearer.
  for (const { player, spell, stats } of casts) {
    const fighter = fighters[player];
    if (stats.selfShield > 0) {
      const shield = {
        value: Math.max(fighter.shield?.value ?? 0, stats.selfShield),
        ice: stats.selfShieldIsIce,
        turnsLeft: stats.shieldDurationTurns,
      };
      fighter.shield = shield;
      events.push({
        type: "shieldApplied",
        phase: "defense",
        player,
        spellId: spell.id,
        ...shield,
      });
      for (const status of OVER_TIME) {
        if (shield.ice && fighter[status] && catalog.effects[status].extinguishedByIceShield) {
          fighter[status] = null;
          events.push({
            type: "statusEnded",
            phase: "defense",
            player,
            status,
            reason: "extinguished",
          });
          favorQueue.push({ player, reason: "interaction" });
        }
      }
    }
    if (stats.dodge) {
      dodge[player] = "ready";
      events.push({ type: "dodgeReady", phase: "defense", player, spellId: spell.id });
    }
  }

  // Attack: last turn's pulses first, then the new spells. A Puls cast now waits on its caster.
  function strike(attacker: PlayerId, spell: MatchSpell, stats: SpellStats): void {
    const targetId = opponentOf(attacker);
    const target = fighters[targetId];
    if (dodge[targetId] === "ready") {
      dodge[targetId] = "used";
      events.push({
        type: "dodged",
        phase: "attack",
        player: targetId,
        attacker,
        spellId: spell.id,
      });
    } else {
      if (stats.breaksIceShield && target.shield?.ice) {
        target.shield = null;
        events.push({ type: "shieldEnded", phase: "attack", player: targetId, reason: "broken" });
        favorQueue.push({ player: attacker, reason: "interaction" });
      }
      stats.hits.forEach((amount, index) => {
        const shield = target.shield;
        let absorbable = 0;
        if (shield && !stats.piercesShield) {
          absorbable = stats.halvesTargetShield ? Math.floor(shield.value / 2) : shield.value;
        }
        const absorbed = Math.min(absorbable, amount);
        const damage = amount - absorbed;
        const shieldAfter = shield ? shield.value - absorbed : 0;
        target.hp = Math.max(0, target.hp - damage);
        if (shield) target.shield = shieldAfter > 0 ? { ...shield, value: shieldAfter } : null;
        events.push({
          type: "hit",
          phase: "attack",
          attacker,
          target: targetId,
          spellId: spell.id,
          index,
          amount,
          absorbed,
          damage,
          pierced: stats.piercesShield && shield !== null,
          hpAfter: target.hp,
          shieldAfter,
        });
        if (shield && shieldAfter === 0) {
          events.push({
            type: "shieldEnded",
            phase: "attack",
            player: targetId,
            reason: "depleted",
          });
        }
      });
    }
    // The dodge only stops direct hits: burn, pool and slow still land.
    for (const dot of stats.overTime) {
      const refreshed = target[dot.source] !== null;
      target[dot.source] = {
        damagePerTurn: dot.damagePerTurn,
        turnsLeft: dot.durationTurns,
        by: attacker,
        spellId: spell.id,
      };
      events.push({
        type: "statusApplied",
        phase: "attack",
        player: targetId,
        by: attacker,
        spellId: spell.id,
        status: dot.source,
        damagePerTurn: dot.damagePerTurn,
        turnsLeft: dot.durationTurns,
        refreshed,
      });
    }
    if (stats.manaPenalty > 0) {
      target.slowPenalty = Math.max(target.slowPenalty, stats.manaPenalty);
      events.push({
        type: "slowApplied",
        phase: "attack",
        player: targetId,
        by: attacker,
        spellId: spell.id,
        manaPenalty: stats.manaPenalty,
      });
    }
  }

  for (const player of PLAYER_IDS) {
    const pulse = fighters[player].pendingPulse;
    if (pulse) {
      fighters[player].pendingPulse = null;
      strike(player, pulse.spell, resolveStats(pulse.spell));
    }
  }
  for (const { player, spell, stats } of casts) {
    if (stats.delayTurns > 0) {
      fighters[player].pendingPulse = { spell, castTurn: state.turn };
      events.push({ type: "pulsePending", phase: "attack", player, spellId: spell.id });
    } else {
      strike(player, spell, stats);
    }
  }

  function applyFavor(): void {
    for (const { player, reason } of favorQueue) {
      const fighter = fighters[player];
      const change = reason === "repeat" ? -rules.favorStep : rules.favorStep;
      fighter.favor = Math.min(rules.maxFavor, Math.max(0, fighter.favor + change));
      const source = fighter.favorSources[reason];
      fighter.favorSources[reason] = { count: source.count + 1, total: source.total + change };
      events.push({
        type: "favor",
        phase: "end",
        player,
        change,
        reason,
        favorAfter: fighter.favor,
      });
    }
  }

  function finish(reason: MatchEndReason, winner: PlayerId | null): TurnResolution {
    events.push({ type: "matchEnded", phase: "end", winner, reason });
    return {
      state: {
        seed: state.seed,
        turn: state.turn,
        fighters,
        result: { winner, reason, turn: state.turn },
      },
      events,
    };
  }

  function knockout(): TurnResolution | null {
    const standing = PLAYER_IDS.filter((player) => fighters[player].hp > 0);
    if (standing.length === PLAYER_IDS.length) return null;
    return finish("knockout", standing[0] ?? null);
  }

  // A knockout in the attack phase ends the match: of the final phase, only the favor runs.
  if (PLAYER_IDS.some((player) => fighters[player].hp === 0)) {
    applyFavor();
    return knockout() as TurnResolution;
  }

  // Final phase: effects over time, then durations and cooldowns, then mana.
  for (const player of PLAYER_IDS) {
    const fighter = fighters[player];
    for (const status of OVER_TIME) {
      const effect = fighter[status];
      if (effect) {
        fighter.hp = Math.max(0, fighter.hp - effect.damagePerTurn);
        events.push({
          type: "statusTick",
          phase: "end",
          player,
          status,
          damage: effect.damagePerTurn,
          hpAfter: fighter.hp,
        });
      }
    }
  }
  for (const player of PLAYER_IDS) {
    const fighter = fighters[player];
    for (const status of OVER_TIME) {
      const effect = fighter[status];
      if (effect && effect.turnsLeft <= 1) {
        fighter[status] = null;
        events.push({ type: "statusEnded", phase: "end", player, status, reason: "expired" });
      } else if (effect) {
        fighter[status] = { ...effect, turnsLeft: effect.turnsLeft - 1 };
      }
    }
    const shield = fighter.shield;
    if (shield && shield.turnsLeft <= 1) {
      fighter.shield = null;
      events.push({ type: "shieldEnded", phase: "end", player, reason: "expired" });
    } else if (shield) {
      fighter.shield = { ...shield, turnsLeft: shield.turnsLeft - 1 };
    }
    for (const slot of SLOT_IDS) {
      fighter.cooldowns[slot] = Math.max(0, fighter.cooldowns[slot] - 1);
    }
  }
  // The cooldown starts after the turn of the cast.
  for (const { player, slot, stats } of casts)
    fighters[player].cooldowns[slot] = stats.cooldownTurns;

  for (const player of PLAYER_IDS) {
    const fighter = fighters[player];
    const penalty = Math.min(fighter.slowPenalty, rules.manaRegenPerTurn);
    const amount = Math.min(rules.manaRegenPerTurn - penalty, rules.maxMana - fighter.mana);
    fighter.mana += amount;
    fighter.slowPenalty = 0;
    events.push({
      type: "manaRegen",
      phase: "end",
      player,
      amount,
      penalty,
      manaAfter: fighter.mana,
    });
  }

  applyFavor();

  const ended = knockout();
  if (ended) return ended;
  if (state.turn >= rules.turnLimit) {
    // The higher share of HP wins; compared without division to stay exact.
    const { p1, p2 } = fighters;
    const left = p1.hp * p2.maxHp;
    const right = p2.hp * p1.maxHp;
    return finish("turnLimit", left === right ? null : left > right ? "p1" : "p2");
  }
  return { state: { seed: state.seed, turn: state.turn + 1, fighters, result: null }, events };
}
