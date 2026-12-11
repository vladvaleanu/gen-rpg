import { abilitySpells, FAVOR_REASONS } from "@arena/engine";
import { describe, expect, it } from "vitest";
import {
  CLIENT_MESSAGES,
  chooseMessageSchema,
  matchFinishedMessageSchema,
  SERVER_MESSAGES,
  turnResolvedMessageSchema,
} from "./messages";

const [fireball] = abilitySpells("ashMage");

describe("choose", () => {
  it("carries a slot or a pass, nothing else", () => {
    expect(chooseMessageSchema.parse({ kind: "cast", slot: "ability1" })).toEqual({
      kind: "cast",
      slot: "ability1",
    });
    expect(chooseMessageSchema.parse({ kind: "pass" })).toEqual({ kind: "pass" });
    expect(chooseMessageSchema.safeParse({ kind: "cast", slot: "ability9" }).success).toBe(false);
    // The client cannot claim a timeout: only the server's clock can.
    expect(chooseMessageSchema.parse({ kind: "pass", timedOut: true })).toEqual({ kind: "pass" });
  });
});

describe("turn.resolved", () => {
  it("carries the ordered engine events", () => {
    const message = {
      turn: 1,
      events: [
        {
          type: "cast",
          phase: "reveal",
          player: "p1",
          slot: "ability1",
          spell: fireball,
          manaSpent: 2,
          manaAfter: 2,
        },
        { type: "pass", phase: "reveal", player: "p2", timedOut: false },
      ],
    };
    expect(turnResolvedMessageSchema.parse(message)).toEqual(message);
    expect(turnResolvedMessageSchema.safeParse({ turn: 0, events: [] }).success).toBe(false);
  });
});

describe("match.finished", () => {
  it("carries the result, the favor by source and the recipient's improvisations", () => {
    const sources = Object.fromEntries(
      FAVOR_REASONS.map((reason) => [reason, { count: 0, total: 0 }]),
    );
    const message = {
      result: { winner: "p1", reason: "knockout", turn: 6 },
      favor: {
        p1: {
          final: 5,
          sources: {
            ...sources,
            improvisation: { count: 4, total: 4 },
            newSpell: { count: 3, total: 3 },
          },
        },
        p2: { final: 0, sources },
      },
      improvisations: [fireball],
    };
    expect(matchFinishedMessageSchema.parse(message)).toEqual(message);
    expect(
      matchFinishedMessageSchema.safeParse({
        ...message,
        favor: { ...message.favor, p2: { final: 0, sources: {} } },
      }).success,
    ).toBe(false);
  });
});

describe("message names", () => {
  it("match the design document's table", () => {
    expect(Object.keys(CLIENT_MESSAGES)).toEqual(["choose"]);
    expect(Object.keys(SERVER_MESSAGES)).toEqual(["turn.resolved", "match.finished"]);
  });
});
