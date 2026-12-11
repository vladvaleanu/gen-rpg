import {
  FAVOR_REASONS,
  type FavorReason,
  matchEventSchema,
  matchResultSchema,
  matchSpellSchema,
  slotIdSchema,
} from "@arena/engine";
import { z } from "zod";

/**
 * Messages between the client and the server (docs/DESIGN.md, "Multiplayer", "Mesaje").
 * The turn events and the match state belong to the engine; these messages carry them.
 * The incantation and room messages (`prepare`, `incant.*`, `opponent.status`) come with
 * the interpreter (stage 4) and the room (stage 5).
 */

/** client → server: the slot chosen for this turn, or pass. Final once sent. */
export const chooseMessageSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("cast"), slot: slotIdSchema }),
  z.object({ kind: z.literal("pass") }),
]);
export type ChooseMessage = z.infer<typeof chooseMessageSchema>;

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
export const CLIENT_MESSAGES = { choose: chooseMessageSchema } as const;
export const SERVER_MESSAGES = {
  "turn.resolved": turnResolvedMessageSchema,
  "match.finished": matchFinishedMessageSchema,
} as const;
export type ClientMessageType = keyof typeof CLIENT_MESSAGES;
export type ServerMessageType = keyof typeof SERVER_MESSAGES;
