import { z } from "zod";
import { matchSpellSchema } from "./spells";
import { FAVOR_REASONS, MATCH_END_REASONS, playerIdSchema, slotIdSchema } from "./state";

/**
 * The events of a turn: the engine's only output besides the new state. The server sends them in
 * order in `turn.resolved`; the client animates them, the announcer and the HUD read them.
 * docs/DESIGN.md, "Evenimentele turei", lists the same events and phases (checked by doc-check).
 */

/** reveal = both choices shown; then the three phases of docs/DESIGN.md, "Tura". */
export const PHASES = ["reveal", "defense", "attack", "end"] as const;
export type Phase = (typeof PHASES)[number];

/** Every event type and the phases it may appear in, in the order of the design document. */
export const EVENT_PHASES = {
  cast: ["reveal"],
  pass: ["reveal"],
  shieldApplied: ["defense"],
  dodgeReady: ["defense"],
  pulsePending: ["attack"],
  dodged: ["attack"],
  hit: ["attack"],
  statusApplied: ["attack"],
  slowApplied: ["attack"],
  shieldEnded: ["attack", "end"],
  statusTick: ["end"],
  statusEnded: ["defense", "end"],
  manaRegen: ["end"],
  favor: ["end"],
  /** Always the last event: after a knockout in the attack phase, only the favor runs. */
  matchEnded: ["end"],
} as const satisfies Record<string, readonly [Phase, ...Phase[]]>;
export type EventType = keyof typeof EVENT_PHASES;
export const EVENT_TYPES = Object.keys(EVENT_PHASES) as EventType[];

const OVER_TIME_STATUSES = ["burn", "pool"] as const;

const amount = z.number().int().nonnegative();
const positive = z.number().int().positive();
const spellId = z.string().min(1).max(64);

function event<T extends EventType, S extends z.ZodRawShape>(type: T, shape: S) {
  return z.object({
    type: z.literal(type),
    phase: z.enum(EVENT_PHASES[type]),
    ...shape,
  });
}

export const matchEventSchema = z.discriminatedUnion("type", [
  /** The spell a player casts this turn, revealed with its name and runes. Mana is paid here. */
  event("cast", {
    player: playerIdSchema,
    slot: slotIdSchema,
    spell: matchSpellSchema,
    manaSpent: positive,
    manaAfter: amount,
  }),
  event("pass", { player: playerIdSchema, timedOut: z.boolean() }),
  /** A shield on the caster: value is the shield after the "keep the larger" rule. */
  event("shieldApplied", {
    player: playerIdSchema,
    spellId,
    value: positive,
    ice: z.boolean(),
    turnsLeft: positive,
  }),
  event("dodgeReady", { player: playerIdSchema, spellId }),
  /** A Puls cast this turn: it waits on its caster and hits next turn. */
  event("pulsePending", { player: playerIdSchema, spellId }),
  /** The dodge cancels every hit of the first spell that reaches the player. */
  event("dodged", { player: playerIdSchema, attacker: playerIdSchema, spellId }),
  /** One direct hit. amount = before the shield; damage = what reached the HP. */
  event("hit", {
    attacker: playerIdSchema,
    target: playerIdSchema,
    spellId,
    /** 0 = the spell's hit; 1 = the second hit of Rafală. */
    index: amount,
    amount: positive,
    absorbed: amount,
    damage: amount,
    pierced: z.boolean(),
    hpAfter: amount,
    shieldAfter: amount,
  }),
  /** Arsură or Bazin applied, or refreshed when already there. */
  event("statusApplied", {
    player: playerIdSchema,
    by: playerIdSchema,
    spellId,
    status: z.enum(OVER_TIME_STATUSES),
    damagePerTurn: positive,
    turnsLeft: positive,
    refreshed: z.boolean(),
  }),
  /** Încetinire: mana taken from the target's next regeneration. */
  event("slowApplied", {
    player: playerIdSchema,
    by: playerIdSchema,
    spellId,
    manaPenalty: positive,
  }),
  /** broken = by an explosion, before the impact; depleted = absorbed to 0; expired = time ran out. */
  event("shieldEnded", {
    player: playerIdSchema,
    reason: z.enum(["broken", "depleted", "expired"]),
  }),
  event("statusTick", {
    player: playerIdSchema,
    status: z.enum(OVER_TIME_STATUSES),
    damage: positive,
    hpAfter: amount,
  }),
  /** extinguished = an ice shield put the burn out; expired = time ran out. */
  event("statusEnded", {
    player: playerIdSchema,
    status: z.enum(OVER_TIME_STATUSES),
    reason: z.enum(["extinguished", "expired"]),
  }),
  /** amount = mana actually gained, after the slow penalty and the maximum. */
  event("manaRegen", {
    player: playerIdSchema,
    amount,
    penalty: amount,
    manaAfter: amount,
  }),
  /** change = before the 0–5 bounds; favorAfter = within them. */
  event("favor", {
    player: playerIdSchema,
    change: z.number().int(),
    reason: z.enum(FAVOR_REASONS),
    favorAfter: amount,
  }),
  event("matchEnded", {
    winner: playerIdSchema.nullable(),
    reason: z.enum(MATCH_END_REASONS),
  }),
]);
export type MatchEvent = z.infer<typeof matchEventSchema>;
export type MatchEventOf<T extends EventType> = Extract<MatchEvent, { type: T }>;
