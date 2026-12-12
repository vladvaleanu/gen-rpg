import {
  FAVOR_REASONS,
  type FavorReason,
  INPUT_PROBLEMS,
  matchEventSchema,
  matchResultSchema,
  matchSpellSchema,
  SLOT_IDS,
  slotIdSchema,
} from "@arena/engine";
import { type FinalSpell, MAX_INCANTATION_LENGTH, rejectionCategorySchema } from "@arena/runes";
import { z } from "zod";

/**
 * Messages between the client and the server (docs/DESIGN.md, "Multiplayer", "Mesaje").
 * The turn events and the match state belong to the engine; these messages carry them.
 * The public state of the room (phase, turn, HP, mana, favor, who is channeling) is synced by
 * the Colyseus schema; these messages carry what is not public or happens once.
 */

/** client → server: the ids of up to 3 spells from the player's Grimoire. Final once sent. */
export const prepareMessageSchema = z.object({
  spellIds: z.array(z.string().min(1).max(80)).max(3),
});
export type PrepareMessage = z.infer<typeof prepareMessageSchema>;

/**
 * client → server: an incantation. `incant.preview` reads it early and costs nothing (at most
 * 3 a turn); `incant.commit` uses the turn's improvisation. The text is cut like the pipeline's.
 */
export const incantMessageSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1)
    .max(MAX_INCANTATION_LENGTH * 2),
});
export type IncantMessage = z.infer<typeof incantMessageSchema>;

/** client → server: the slot chosen for this turn, or pass. Final once sent. */
export const chooseMessageSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("cast"), slot: slotIdSchema }),
  z.object({ kind: z.literal("pass") }),
]);
export type ChooseMessage = z.infer<typeof chooseMessageSchema>;

const incantKind = z.enum(["preview", "commit"]);

/** Why the room did not read an incantation. */
export const INCANT_REFUSALS = [
  "notChoosing",
  "previewLimit",
  "alreadyCommitted",
  "busy",
  "rateLimited",
] as const;

/**
 * server → author only: the spell, or why there is none. A committed spell goes into the
 * improvisation slot; the text never reaches the opponent.
 */
export const incantResultMessageSchema = z.discriminatedUnion("status", [
  z.object({
    kind: incantKind,
    status: z.literal("ok"),
    spell: z.custom<FinalSpell>((value) => typeof value === "object" && value !== null),
  }),
  z.object({
    kind: incantKind,
    status: z.literal("rejected"),
    category: rejectionCategorySchema,
    quote: z.string().optional(),
  }),
  z.object({ kind: incantKind, status: z.literal("dissipated") }),
  z.object({ kind: incantKind, status: z.literal("refused"), reason: z.enum(INCANT_REFUSALS) }),
]);
export type IncantResultMessage = z.infer<typeof incantResultMessageSchema>;

/** server → client, on joining: which fighter the client plays ("p1" or "p2"). */
export const seatMessageSchema = z.object({ player: z.enum(["p1", "p2"]) });
export type SeatMessage = z.infer<typeof seatMessageSchema>;

/** One of the player's slots: its spell (null when empty) and the turns before it can be cast again. */
export const loadoutSlotSchema = z.object({
  slot: slotIdSchema,
  spell: matchSpellSchema.nullable(),
  cooldown: z.number().int().nonnegative(),
});
export type LoadoutSlot = z.infer<typeof loadoutSlotSchema>;

/**
 * server → owner only: the player's 7 slots, in key order (1–7), with their spells and cooldowns,
 * for the turn about to be chosen. Sent when the match starts, after each `turn.resolved` and on
 * reconnection. Runes and names only: the HUD reads the numbers from the catalog. The opponent's
 * Grimoire spells stay hidden until cast (they show in `turn.resolved`).
 */
export const loadoutMessageSchema = z.object({
  turn: z.number().int().positive(),
  slots: z
    .array(loadoutSlotSchema)
    .length(SLOT_IDS.length)
    .refine((slots) => slots.every((entry, index) => entry.slot === SLOT_IDS[index]), {
      message: "slots must follow the key order",
    }),
});
export type LoadoutMessage = z.infer<typeof loadoutMessageSchema>;

/** What the opponent sees of a player during the choice. */
export const OPPONENT_STATUSES = ["idle", "channeling", "ready"] as const;
export type OpponentStatus = (typeof OPPONENT_STATUSES)[number];

/** server → both: a player's status changed (the opponent never sees the text or the choice). */
export const opponentStatusMessageSchema = z.object({
  player: z.enum(["p1", "p2"]),
  status: z.enum(OPPONENT_STATUSES),
});
export type OpponentStatusMessage = z.infer<typeof opponentStatusMessageSchema>;

/** server → author only: a choice that cannot be played, and why. */
export const choiceRefusedMessageSchema = z.object({
  reason: z.enum([...INPUT_PROBLEMS, "notChoosing", "alreadyChosen"]),
});
export type ChoiceRefusedMessage = z.infer<typeof choiceRefusedMessageSchema>;

/** server → both: the ordered events of a resolved turn. */
export const turnResolvedMessageSchema = z.object({
  turn: z.number().int().positive(),
  events: z.array(matchEventSchema),
});
export type TurnResolvedMessage = z.infer<typeof turnResolvedMessageSchema>;

const favorSourceSchema = z.object({
  count: z.number().int().nonnegative(),
  total: z.number().int(),
});

const favorSummarySchema = z.object({
  final: z.number().int().nonnegative(),
  sources: z.object(
    Object.fromEntries(FAVOR_REASONS.map((reason) => [reason, favorSourceSchema])) as Record<
      FavorReason,
      typeof favorSourceSchema
    >,
  ),
});
export type FavorSummary = z.infer<typeof favorSummarySchema>;

/**
 * server → both, each with its own copy: the result, the final favor by source and the
 * recipient's own improvisations (never the opponent's). The statistics come with PR 8.4.
 */
export const matchFinishedMessageSchema = z.object({
  result: matchResultSchema,
  favor: z.object({ p1: favorSummarySchema, p2: favorSummarySchema }),
  improvisations: z.array(matchSpellSchema),
});
export type MatchFinishedMessage = z.infer<typeof matchFinishedMessageSchema>;

/** Message names as sent over the wire. */
export const CLIENT_MESSAGES = {
  prepare: prepareMessageSchema,
  "incant.preview": incantMessageSchema,
  "incant.commit": incantMessageSchema,
  choose: chooseMessageSchema,
} as const;
export const SERVER_MESSAGES = {
  seat: seatMessageSchema,
  loadout: loadoutMessageSchema,
  "incant.result": incantResultMessageSchema,
  "opponent.status": opponentStatusMessageSchema,
  "choice.refused": choiceRefusedMessageSchema,
  "turn.resolved": turnResolvedMessageSchema,
  "match.finished": matchFinishedMessageSchema,
} as const;
export type ClientMessageType = keyof typeof CLIENT_MESSAGES;
export type ServerMessageType = keyof typeof SERVER_MESSAGES;
