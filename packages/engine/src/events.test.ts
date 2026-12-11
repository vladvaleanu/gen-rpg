import { catalog } from "@arena/runes";
import { describe, expect, it } from "vitest";
import { matchRecordSchema, turnInputSchema } from "./actions";
import { EVENT_PHASES, EVENT_TYPES, type MatchEvent, matchEventSchema, PHASES } from "./events";
import { lavaLance, setup } from "./fixtures";
import { abilitySpells } from "./spells";

const [fireball] = abilitySpells("ashMage");
const [, rimeWall] = abilitySpells("frostKnight");

/** A hand-written turn: the Mage throws a fireball, the Knight raises Zid de brumă. */
const TURN: MatchEvent[] = [
  {
    type: "cast",
    phase: "reveal",
    player: "p1",
    slot: "ability1",
    spell: fireball,
    manaSpent: 2,
    manaAfter: 2,
  },
  {
    type: "cast",
    phase: "reveal",
    player: "p2",
    slot: "ability2",
    spell: rimeWall,
    manaSpent: 3,
    manaAfter: 1,
  },
  {
    type: "shieldApplied",
    phase: "defense",
    player: "p2",
    spellId: "rimeWall",
    value: 25,
    ice: true,
    turnsLeft: 2,
  },
  {
    type: "hit",
    phase: "attack",
    attacker: "p1",
    target: "p2",
    spellId: "fireball",
    index: 0,
    amount: 20,
    absorbed: 20,
    damage: 0,
    pierced: false,
    hpAfter: 130,
    shieldAfter: 5,
  },
  {
    type: "hit",
    phase: "attack",
    attacker: "p2",
    target: "p1",
    spellId: "rimeWall",
    index: 0,
    amount: 8,
    absorbed: 0,
    damage: 8,
    pierced: false,
    hpAfter: 92,
    shieldAfter: 0,
  },
  { type: "manaRegen", phase: "end", player: "p1", amount: 3, penalty: 0, manaAfter: 5 },
  { type: "manaRegen", phase: "end", player: "p2", amount: 3, penalty: 0, manaAfter: 4 },
  { type: "favor", phase: "end", player: "p1", change: 1, reason: "newSpell", favorAfter: 1 },
  { type: "favor", phase: "end", player: "p2", change: 1, reason: "newSpell", favorAfter: 1 },
];

/** One valid sample per event type, for the schema checks. */
const SAMPLES: Record<string, MatchEvent> = {
  pass: { type: "pass", phase: "reveal", player: "p1", timedOut: true },
  dodgeReady: { type: "dodgeReady", phase: "defense", player: "p1", spellId: "mist" },
  pulsePending: { type: "pulsePending", phase: "attack", player: "p1", spellId: "slowFlame" },
  dodged: { type: "dodged", phase: "attack", player: "p1", attacker: "p2", spellId: "coldBlade" },
  statusApplied: {
    type: "statusApplied",
    phase: "attack",
    player: "p2",
    by: "p1",
    spellId: "lava-lance",
    status: "pool",
    damagePerTurn: 4,
    turnsLeft: 3,
    refreshed: false,
  },
  slowApplied: {
    type: "slowApplied",
    phase: "attack",
    player: "p1",
    by: "p2",
    spellId: "numb",
    manaPenalty: 1,
  },
  shieldEnded: { type: "shieldEnded", phase: "end", player: "p2", reason: "expired" },
  statusTick: {
    type: "statusTick",
    phase: "end",
    player: "p2",
    status: "burn",
    damage: 6,
    hpAfter: 100,
  },
  statusEnded: {
    type: "statusEnded",
    phase: "defense",
    player: "p1",
    status: "burn",
    reason: "extinguished",
  },
  matchEnded: { type: "matchEnded", phase: "attack", winner: null, reason: "knockout" },
};

describe("event types", () => {
  it("are unique and only use known phases", () => {
    expect(new Set(EVENT_TYPES).size).toBe(EVENT_TYPES.length);
    for (const type of EVENT_TYPES) {
      for (const phase of EVENT_PHASES[type]) expect(PHASES).toContain(phase);
    }
  });

  it("each have a sample here", () => {
    const covered = new Set([...TURN, ...Object.values(SAMPLES)].map((event) => event.type));
    expect([...covered].sort()).toEqual([...EVENT_TYPES].sort());
  });
});

describe("matchEventSchema", () => {
  it("accepts a whole turn in order", () => {
    for (const event of [...TURN, ...Object.values(SAMPLES)]) {
      expect(matchEventSchema.parse(event)).toEqual(event);
    }
  });

  it("refuses an event in a phase it cannot appear in", () => {
    expect(matchEventSchema.safeParse({ ...SAMPLES.pass, phase: "attack" }).success).toBe(false);
    expect(matchEventSchema.safeParse({ ...TURN[3], phase: "end" }).success).toBe(false);
  });

  it("refuses unknown types, negative numbers and unknown players", () => {
    expect(matchEventSchema.safeParse({ type: "heal", phase: "end", player: "p1" }).success).toBe(
      false,
    );
    expect(matchEventSchema.safeParse({ ...TURN[3], damage: -1 }).success).toBe(false);
    expect(matchEventSchema.safeParse({ ...SAMPLES.pass, player: "p3" }).success).toBe(false);
  });
});

describe("turn inputs and match records", () => {
  it("accept a cast, a pass and an improvisation", () => {
    expect(turnInputSchema.parse({ action: { kind: "cast", slot: "grimoire1" } })).toBeTruthy();
    expect(turnInputSchema.parse({ action: { kind: "pass", timedOut: false } })).toBeTruthy();
    const improvised = {
      improvisation: lavaLance({ id: "imp-1" }),
      action: { kind: "cast", slot: "improvisation" },
    };
    expect(turnInputSchema.parse(improvised)).toEqual(improvised);
    expect(turnInputSchema.safeParse({ action: { kind: "cast", slot: "grimoire4" } }).success).toBe(
      false,
    );
  });

  it("replay a match from its setup and inputs", () => {
    const record = {
      setup: setup(),
      turns: [
        {
          p1: {
            improvisation: lavaLance({ id: "imp-1" }),
            action: { kind: "cast", slot: "improvisation" },
          },
          p2: { action: { kind: "cast", slot: "ability2" } },
        },
      ],
    };
    expect(matchRecordSchema.parse(record)).toEqual(record);
  });

  it("refuse an improvisation the class cannot cast", () => {
    const result = matchRecordSchema.safeParse({
      setup: setup(),
      turns: [
        {
          p1: { action: { kind: "pass", timedOut: false } },
          p2: {
            improvisation: lavaLance({ id: "imp-1" }),
            action: { kind: "cast", slot: "improvisation" },
          },
        },
      ],
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(["turns", 0, "p2", "improvisation"]);
  });

  it("refuse more turns than the turn limit", () => {
    const turn = {
      p1: { action: { kind: "pass", timedOut: true } },
      p2: { action: { kind: "pass", timedOut: true } },
    };
    const turns = Array.from({ length: catalog.rules.turnLimit + 1 }, () => turn);
    expect(matchRecordSchema.safeParse({ setup: setup(), turns }).success).toBe(false);
  });
});
