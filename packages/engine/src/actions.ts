import { catalog } from "@arena/runes";
import { z } from "zod";
import { isSpellAllowed, matchSpellSchema } from "./spells";
import { matchSetupSchema, PLAYER_IDS, slotIdSchema } from "./state";

/** What a player does in a turn: cast the spell in a slot, or pass. */
export const turnActionSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("cast"), slot: slotIdSchema }),
  /** timedOut = the 30 s ran out without a choice (automatic pass). */
  z.object({ kind: z.literal("pass"), timedOut: z.boolean() }),
]);
export type TurnAction = z.infer<typeof turnActionSchema>;

/** One player's input for a turn. */
export const turnInputSchema = z.object({
  /** An improvisation committed this turn. It replaces the slot before the action is taken. */
  improvisation: matchSpellSchema.optional(),
  action: turnActionSchema,
});
export type TurnInput = z.infer<typeof turnInputSchema>;

export const turnInputsSchema = z.object({ p1: turnInputSchema, p2: turnInputSchema });
export type TurnInputs = z.infer<typeof turnInputsSchema>;

/**
 * A whole match: its setup (seed, classes, Grimoire spells) and both inputs of every turn.
 * Replaying it through the engine gives exactly the same events (docs/decisions/0007).
 */
export const matchRecordSchema = z
  .object({
    setup: matchSetupSchema,
    turns: z.array(turnInputsSchema).max(catalog.rules.turnLimit),
  })
  .superRefine((record, ctx) => {
    record.turns.forEach((inputs, turn) => {
      for (const player of PLAYER_IDS) {
        const spell = inputs[player].improvisation;
        if (spell && !isSpellAllowed(record.setup.players[player].classId, spell)) {
          ctx.addIssue({
            code: "custom",
            path: ["turns", turn, player, "improvisation"],
            message: "improvisation not allowed for the class",
          });
        }
      }
    });
  });
export type MatchRecord = z.infer<typeof matchRecordSchema>;
