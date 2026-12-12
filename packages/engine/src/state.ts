import { catalog } from "@arena/runes";
import { z } from "zod";
import { type FighterClass, fighterClassSchema, fighterHp } from "./fighters";
import { abilitySpells, isSpellAllowed, type MatchSpell, matchSpellSchema } from "./spells";

/**
 * The state of a match, as the engine holds it. It is complete: the server derives from it what
 * each client may see (docs/DESIGN.md, "Multiplayer"). See docs/decisions/0007-meci-reluabil.md.
 */

export const PLAYER_IDS = ["p1", "p2"] as const;
export type PlayerId = (typeof PLAYER_IDS)[number];
export const playerIdSchema = z.enum(PLAYER_IDS);

export function opponentOf(player: PlayerId): PlayerId {
  return player === "p1" ? "p2" : "p1";
}

/** 3 class abilities, 3 spells from the Grimoire, 1 improvisation (docs/DESIGN.md). */
export const SLOT_IDS = [
  "ability1",
  "ability2",
  "ability3",
  "grimoire1",
  "grimoire2",
  "grimoire3",
  "improvisation",
] as const;
export type SlotId = (typeof SLOT_IDS)[number];
export const slotIdSchema = z.enum(SLOT_IDS);

/** Why the crowd's favor changed (docs/DESIGN.md, "Publicul arenei"). */
export const FAVOR_REASONS = ["improvisation", "newSpell", "interaction", "repeat"] as const;
export type FavorReason = (typeof FAVOR_REASONS)[number];
export const favorReasonSchema = z.enum(FAVOR_REASONS);

/** knockout and turnLimit come from the engine; forfeit only from the room (a player gone for good). */
export const MATCH_END_REASONS = ["knockout", "turnLimit", "forfeit"] as const;
export type MatchEndReason = (typeof MATCH_END_REASONS)[number];

export interface ShieldState {
  readonly value: number;
  /** Ice shields extinguish burns and break under explosions. */
  readonly ice: boolean;
  /** End-of-turn checks left, the current turn included. */
  readonly turnsLeft: number;
}

/** Arsură or Bazin on a fighter. */
export interface OverTimeState {
  readonly damagePerTurn: number;
  readonly turnsLeft: number;
  readonly by: PlayerId;
  readonly spellId: string;
}

/** A Puls cast last turn: it hits first in this turn's attack phase. Seen on its caster. */
export interface PendingPulse {
  readonly spell: MatchSpell;
  readonly castTurn: number;
}

export interface FavorSource {
  /** How many favor events of this kind. */
  readonly count: number;
  /** Their sum before the 0–5 bounds. */
  readonly total: number;
}

export interface FighterState {
  readonly id: PlayerId;
  readonly classId: FighterClass;
  readonly hp: number;
  readonly maxHp: number;
  readonly mana: number;
  readonly shield: ShieldState | null;
  readonly burn: OverTimeState | null;
  readonly pool: OverTimeState | null;
  /** Mana taken from the next regeneration by Încetinire. */
  readonly slowPenalty: number;
  readonly pendingPulse: PendingPulse | null;
  readonly slots: Readonly<Record<SlotId, MatchSpell | null>>;
  /** Turns until the slot can be cast again; 0 = ready. */
  readonly cooldowns: Readonly<Record<SlotId, number>>;
  /** Casts per spell id, for the crowd. */
  readonly casts: Readonly<Record<string, number>>;
  readonly favor: number;
  readonly favorSources: Readonly<Record<FavorReason, FavorSource>>;
}

export const matchResultSchema = z.object({
  /** null = draw. */
  winner: playerIdSchema.nullable(),
  reason: z.enum(MATCH_END_REASONS),
  /** The turn in which the match ended. */
  turn: z.number().int().positive(),
});
export type MatchResult = z.infer<typeof matchResultSchema>;

export interface MatchState {
  readonly seed: string;
  /** The turn about to be resolved, from 1. */
  readonly turn: number;
  readonly fighters: Readonly<Record<PlayerId, FighterState>>;
  readonly result: MatchResult | null;
}

const fighterSetupSchema = z.object({
  /** A player class, or a test bot (with an empty Grimoire). */
  classId: fighterClassSchema,
  /** Up to 3 spells chosen from the Grimoire before the match. */
  grimoire: z.array(matchSpellSchema).max(3),
});

/** Everything a match starts from. With the turn inputs, it replays the match exactly. */
export const matchSetupSchema = z
  .object({
    seed: z.string().min(1).max(64),
    players: z.object({ p1: fighterSetupSchema, p2: fighterSetupSchema }),
  })
  .superRefine((setup, ctx) => {
    for (const player of PLAYER_IDS) {
      const { classId, grimoire } = setup.players[player];
      const ids = new Set(abilitySpells(classId).map((spell) => spell.id));
      grimoire.forEach((spell, index) => {
        const path = ["players", player, "grimoire", index];
        if (!isSpellAllowed(classId, spell)) {
          ctx.addIssue({ code: "custom", path, message: "spell not allowed for the class" });
        }
        if (ids.has(spell.id)) {
          ctx.addIssue({ code: "custom", path, message: `duplicate spell id: ${spell.id}` });
        }
        ids.add(spell.id);
      });
    }
  });
export type MatchSetup = z.infer<typeof matchSetupSchema>;

function emptyFavorSources(): Record<FavorReason, FavorSource> {
  return {
    improvisation: { count: 0, total: 0 },
    newSpell: { count: 0, total: 0 },
    interaction: { count: 0, total: 0 },
    repeat: { count: 0, total: 0 },
  };
}

function createFighter(id: PlayerId, setup: MatchSetup["players"][PlayerId]): FighterState {
  const [ability1, ability2, ability3] = abilitySpells(setup.classId);
  const hp = fighterHp(setup.classId);
  const slots: Record<SlotId, MatchSpell | null> = {
    ability1,
    ability2,
    ability3,
    grimoire1: setup.grimoire[0] ?? null,
    grimoire2: setup.grimoire[1] ?? null,
    grimoire3: setup.grimoire[2] ?? null,
    improvisation: null,
  };
  const cooldowns = Object.fromEntries(SLOT_IDS.map((slot) => [slot, 0])) as Record<SlotId, number>;
  return {
    id,
    classId: setup.classId,
    hp,
    maxHp: hp,
    mana: catalog.rules.startingMana,
    shield: null,
    burn: null,
    pool: null,
    slowPenalty: 0,
    pendingPulse: null,
    slots,
    cooldowns,
    casts: {},
    favor: 0,
    favorSources: emptyFavorSources(),
  };
}

/** The state before turn 1. Throws if the setup is invalid. */
export function createMatch(setup: MatchSetup): MatchState {
  const valid = matchSetupSchema.parse(setup);
  return {
    seed: valid.seed,
    turn: 1,
    fighters: {
      p1: createFighter("p1", valid.players.p1),
      p2: createFighter("p2", valid.players.p2),
    },
    result: null,
  };
}
