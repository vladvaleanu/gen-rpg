import type { MatchRecord, TurnInput, TurnInputs } from "./actions";
import { matchRecordSchema } from "./actions";
import type { MatchEvent } from "./events";
import { resolveTurn } from "./resolve";
import { createMatch, type MatchSetup, type MatchState } from "./state";

/**
 * The match cycle: a state, the log that produced it and the events of every turn. The log
 * (setup + inputs) is all that needs to be kept: replaying it gives exactly the same match
 * (docs/decisions/0007-meci-reluabil.md). The server keeps one of these per room.
 */

export interface PlayedTurn {
  readonly turn: number;
  readonly inputs: TurnInputs;
  readonly events: readonly MatchEvent[];
}

export interface Match {
  /** The log: setup and the inputs of every played turn. */
  readonly record: MatchRecord;
  readonly state: MatchState;
  readonly turns: readonly PlayedTurn[];
}

/** The input the server plays for a player whose 30 s ran out without a choice. */
export const TIMED_OUT: TurnInput = { action: { kind: "pass", timedOut: true } };

export function startMatch(setup: MatchSetup): Match {
  const state = createMatch(setup);
  return { record: { setup, turns: [] }, state, turns: [] };
}

/** Plays one turn and appends it to the log. Throws if an input cannot be played. */
export function playTurn(match: Match, inputs: TurnInputs): Match {
  const { state, events } = resolveTurn(match.state, inputs);
  return {
    record: { setup: match.record.setup, turns: [...match.record.turns, inputs] },
    state,
    turns: [...match.turns, { turn: match.state.turn, inputs, events }],
  };
}

/** Plays a whole log again. Throws if the log is invalid or goes on after the end. */
export function replayMatch(record: MatchRecord): Match {
  const valid = matchRecordSchema.parse(record);
  return valid.turns.reduce(playTurn, startMatch(valid.setup));
}
