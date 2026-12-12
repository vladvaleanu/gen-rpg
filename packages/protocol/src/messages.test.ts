import { abilitySpells, FAVOR_REASONS, SLOT_IDS } from "@arena/engine";
import { describe, expect, it } from "vitest";
import {
  CLIENT_MESSAGES,
  choiceRefusedMessageSchema,
  chooseMessageSchema,
  incantMessageSchema,
  incantResultMessageSchema,
  loadoutMessageSchema,
  matchFinishedMessageSchema,
  opponentStatusMessageSchema,
  prepareMessageSchema,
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

describe("loadout", () => {
  const slots = SLOT_IDS.map((slot, index) => ({
    slot,
    spell: index === 0 ? fireball : null,
    cooldown: index === 0 ? 1 : 0,
  }));

  it("carries the 7 slots in key order, with their spells and cooldowns", () => {
    const message = { turn: 2, slots };
    expect(loadoutMessageSchema.parse(message)).toEqual(message);
  });

  it("refuses a short list, another order, a negative cooldown or turn 0", () => {
    expect(loadoutMessageSchema.safeParse({ turn: 2, slots: slots.slice(1) }).success).toBe(false);
    expect(loadoutMessageSchema.safeParse({ turn: 2, slots: [...slots].reverse() }).success).toBe(
      false,
    );
    expect(
      loadoutMessageSchema.safeParse({
        turn: 2,
        slots: slots.map((entry) => ({ ...entry, cooldown: -1 })),
      }).success,
    ).toBe(false);
    expect(loadoutMessageSchema.safeParse({ turn: 0, slots }).success).toBe(false);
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
    expect(Object.keys(CLIENT_MESSAGES)).toEqual([
      "prepare",
      "incant.preview",
      "incant.commit",
      "choose",
    ]);
    expect(Object.keys(SERVER_MESSAGES)).toEqual([
      "seat",
      "loadout",
      "incant.result",
      "opponent.status",
      "choice.refused",
      "turn.resolved",
      "match.finished",
    ]);
  });
});

describe("room and incantation messages", () => {
  it("validate what the client sends", () => {
    expect(prepareMessageSchema.safeParse({ spellIds: ["a", "b"] }).success).toBe(true);
    expect(
      prepareMessageSchema.safeParse({ grimoire: [fireball, fireball, fireball, fireball] })
        .success,
    ).toBe(false);
    expect(incantMessageSchema.parse({ text: "  lance de foc  " })).toEqual({
      text: "lance de foc",
    });
    expect(incantMessageSchema.safeParse({ text: "   " }).success).toBe(false);
  });

  it("validate what the server sends", () => {
    expect(
      incantResultMessageSchema.safeParse({ kind: "commit", status: "dissipated" }).success,
    ).toBe(true);
    expect(
      incantResultMessageSchema.safeParse({
        kind: "preview",
        status: "refused",
        reason: "previewLimit",
      }).success,
    ).toBe(true);
    expect(
      incantResultMessageSchema.safeParse({
        kind: "commit",
        status: "rejected",
        category: "healing",
        quote: "vindec",
      }).success,
    ).toBe(true);
    expect(
      incantResultMessageSchema.safeParse({ kind: "commit", status: "ok", spell: null }).success,
    ).toBe(false);
    expect(
      opponentStatusMessageSchema.safeParse({ player: "p2", status: "channeling" }).success,
    ).toBe(true);
    expect(choiceRefusedMessageSchema.safeParse({ reason: "onCooldown" }).success).toBe(true);
    expect(choiceRefusedMessageSchema.safeParse({ reason: "because" }).success).toBe(false);
  });
});
