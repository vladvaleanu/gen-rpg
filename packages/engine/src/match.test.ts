import { catalog } from "@arena/runes";
import { describe, expect, it } from "vitest";
import type { TurnInputs } from "./actions";
import { setup } from "./fixtures";
import { playTurn, replayMatch, startMatch, TIMED_OUT } from "./match";
import { InvalidInputError } from "./resolve";
import { createMatch, type MatchSetup, type SlotId } from "./state";

const FIREBALLS: TurnInputs = {
  p1: { action: { kind: "cast", slot: "ability1" } },
  p2: { action: { kind: "cast", slot: "ability1" } },
};
const PASSES: TurnInputs = { p1: TIMED_OUT, p2: { action: { kind: "pass", timedOut: false } } };

describe("the match cycle", () => {
  it("starts with an empty log and the initial state", () => {
    const match = startMatch(setup());
    expect(match.record).toEqual({ setup: setup(), turns: [] });
    expect(match.state).toEqual(createMatch(setup()));
    expect(match.turns).toEqual([]);
  });

  it("appends each played turn to the log, without changing the previous match", () => {
    const start = startMatch(setup());
    const first = playTurn(start, FIREBALLS);
    const second = playTurn(first, PASSES);
    expect(start.turns).toHaveLength(0);
    expect(second.record.turns).toEqual([FIREBALLS, PASSES]);
    expect(second.turns.map((turn) => turn.turn)).toEqual([1, 2]);
    expect(second.state.turn).toBe(3);
    expect(second.turns[1]?.events[0]).toEqual({
      type: "pass",
      phase: "reveal",
      player: "p1",
      timedOut: true,
    });
  });

  it("replays a log into exactly the same match", () => {
    const played = playTurn(playTurn(startMatch(setup()), FIREBALLS), PASSES);
    expect(replayMatch(played.record)).toEqual(played);
  });

  it("refuses a log that goes on after the end", () => {
    const mirror: MatchSetup = {
      seed: "mirror",
      players: {
        p1: { classId: "ashMage", grimoire: [] },
        p2: { classId: "ashMage", grimoire: [] },
      },
    };
    const both = (slot: SlotId): TurnInputs => ({
      p1: { action: { kind: "cast", slot } },
      p2: { action: { kind: "cast", slot } },
    });
    let match = startMatch(mirror);
    for (let turn = 0; !match.state.result; turn++) {
      match = playTurn(match, both(turn % 2 === 0 ? "ability1" : "ability3"));
    }
    expect(match.state.result).toMatchObject({ winner: null, reason: "knockout" });
    const longer = { ...match.record, turns: [...match.record.turns, PASSES] };
    expect(() => replayMatch(longer)).toThrow(InvalidInputError);
  });

  it("refuses a log longer than the turn limit", () => {
    const turns = Array.from({ length: catalog.rules.turnLimit + 1 }, () => PASSES);
    expect(() => replayMatch({ setup: setup(), turns })).toThrow();
  });

  it("refuses an input that cannot be played", () => {
    const twice = { setup: setup(), turns: [FIREBALLS, FIREBALLS] };
    expect(() => replayMatch(twice)).toThrow(InvalidInputError);
  });

  it("refuses an invalid log", () => {
    expect(() => replayMatch({ setup: { ...setup(), seed: "" }, turns: [] })).toThrow();
  });
});
