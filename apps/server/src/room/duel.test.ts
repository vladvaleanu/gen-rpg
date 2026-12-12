import { abilitySpells, type MatchSpell, SLOT_IDS } from "@arena/engine";
import { MockInterpreter, type SpellInterpreter } from "@arena/interpreter";
import { defaultVisuals, resolveStats } from "@arena/runes";
import { describe, expect, it } from "vitest";
import {
  type Clock,
  Duel,
  type DuelOutput,
  PREVIEWS_PER_TURN,
  ROOM_TIMES,
  type ServerMessages,
  type Timer,
} from "./duel";

/** A clock the test moves by hand. */
class FakeClock implements Clock {
  private time = 1_000;
  private timers: { at: number; callback: () => void; live: boolean }[] = [];

  now(): number {
    return this.time;
  }

  setTimeout(callback: () => void, ms: number): Timer {
    const timer = { at: this.time + ms, callback, live: true };
    this.timers.push(timer);
    return { clear: () => (timer.live = false) };
  }

  advance(ms: number): void {
    const until = this.time + ms;
    for (;;) {
      const next = this.timers
        .filter((t) => t.live && t.at <= until)
        .sort((a, b) => a.at - b.at)[0];
      if (!next) break;
      this.time = next.at;
      next.live = false;
      next.callback();
    }
    this.time = until;
  }
}

type Sent = { to: "p1" | "p2" | "all"; type: keyof ServerMessages; payload: unknown };

function setup(
  interpreter: SpellInterpreter = new MockInterpreter(),
  incantationMs = ROOM_TIMES.incantationMs,
) {
  const clock = new FakeClock();
  const sent: Sent[] = [];
  let changes = 0;
  const output: DuelOutput = {
    send: (player, type, payload) => sent.push({ to: player, type, payload }),
    broadcast: (type, payload) => sent.push({ to: "all", type, payload }),
    changed: () => {
      changes += 1;
    },
  };
  const duel = new Duel({
    seed: "room-1",
    interpreter,
    clock,
    output,
    times: { ...ROOM_TIMES, incantationMs },
  });
  return { duel, clock, sent, changes: () => changes };
}

function seated() {
  const context = setup();
  context.duel.join({ name: "Mara", classId: "ashMage" });
  context.duel.join({ name: "Radu", classId: "frostKnight" });
  return context;
}

function choosing() {
  const context = seated();
  context.duel.prepare("p1", []);
  context.duel.prepare("p2", []);
  return context;
}

const last = (sent: Sent[], type: keyof ServerMessages) =>
  sent.filter((m) => m.type === type).at(-1);

/** The events of the last resolved turn. */
function lastEvents(sent: Sent[]): ServerMessages["turn.resolved"]["events"] {
  const message = last(sent, "turn.resolved");
  if (!message) throw new Error("no turn.resolved");
  return (message.payload as ServerMessages["turn.resolved"]).events;
}

const lavaLance: MatchSpell = (() => {
  const shape = { form: "projectile", element: "fire", effects: ["explosion"] } as const;
  return {
    id: "g-lava",
    name: "Lance de jar",
    ...shape,
    effects: [...shape.effects],
    visual: defaultVisuals(shape),
    seed: "g",
  };
})();

describe("waiting and preparing", () => {
  it("seats two players, then prepares; a third finds the room full", () => {
    const { duel, changes } = setup();
    expect(duel.join({ name: "Mara", classId: "ashMage" })).toBe("p1");
    expect(duel.phase).toBe("waiting");
    expect(duel.join({ name: "Radu", classId: "frostKnight" })).toBe("p2");
    expect(duel.phase).toBe("preparing");
    expect(duel.join({ name: "Ana", classId: "ashMage" })).toBeNull();
    expect(changes()).toBeGreaterThan(0);
  });

  it("frees a seat when a player leaves before the match", () => {
    const { duel } = setup();
    duel.join({ name: "Mara", classId: "ashMage" });
    duel.leave("p1");
    expect(duel.join({ name: "Ana", classId: "frostKnight" })).toBe("p1");
  });

  it("accepts up to 3 Grimoire spells the class can cast, once", () => {
    const { duel } = seated();
    expect(duel.prepare("p2", [lavaLance])).toBe(false);
    expect(duel.prepare("p1", [lavaLance, lavaLance])).toBe(false);
    expect(duel.prepare("p1", [lavaLance])).toBe(true);
    expect(duel.prepare("p1", [])).toBe(false);
    expect(duel.publicState().fighters.p1?.prepared).toBe(true);
    expect(duel.phase).toBe("preparing");
    duel.prepare("p2", []);
    expect(duel.phase).toBe("choosing");
  });

  it("shows the preparation deadline to whoever has not confirmed yet", () => {
    const { duel, clock } = seated();
    const deadline = clock.now() + ROOM_TIMES.prepareMs;
    expect(duel.publicState().fighters.p1?.deadline).toBe(deadline);
    duel.prepare("p1", []);
    expect(duel.publicState().fighters.p1?.deadline).toBe(0);
    expect(duel.publicState().fighters.p2?.deadline).toBe(deadline);
  });

  it("starts the match when the preparation time runs out", () => {
    const { duel, clock } = seated();
    duel.prepare("p1", [lavaLance]);
    clock.advance(ROOM_TIMES.prepareMs);
    expect(duel.phase).toBe("choosing");
    expect(duel.publicState().turn).toBe(1);
  });
});

describe("choosing and resolving", () => {
  it("resolves once both have chosen, then starts the next turn after the presentation", () => {
    const { duel, clock, sent } = choosing();
    duel.choose("p1", { kind: "cast", slot: "ability1" });
    expect(last(sent, "opponent.status")?.payload).toEqual({ player: "p1", status: "ready" });
    expect(duel.publicState().fighters.p1?.status).toBe("ready");
    duel.choose("p2", { kind: "pass" });
    expect(duel.phase).toBe("resolving");
    const resolved = last(sent, "turn.resolved");
    expect(resolved?.to).toBe("all");
    expect(resolved?.payload).toMatchObject({ turn: 1 });
    clock.advance(ROOM_TIMES.presentationMs);
    expect(duel.phase).toBe("choosing");
    expect(duel.publicState().turn).toBe(2);
    expect(duel.publicState().fighters.p2?.hp).toBe(70);
  });

  it("passes for a player whose 30 s run out", () => {
    const { duel, clock, sent } = choosing();
    expect(duel.publicState().fighters.p1?.deadline).toBe(clock.now() + ROOM_TIMES.chooseMs);
    duel.choose("p1", { kind: "pass" });
    clock.advance(ROOM_TIMES.chooseMs);
    const events = lastEvents(sent);
    expect(events[1]).toEqual({ type: "pass", phase: "reveal", player: "p2", timedOut: true });
  });

  it("refuses a choice out of turn, twice in a turn, or one the engine cannot play", () => {
    const seatedOnly = seated();
    seatedOnly.duel.choose("p1", { kind: "pass" });
    expect(last(seatedOnly.sent, "choice.refused")?.payload).toEqual({ reason: "notChoosing" });
    const { duel, sent, clock } = choosing();
    duel.choose("p1", { kind: "cast", slot: "improvisation" });
    expect(last(sent, "choice.refused")?.payload).toEqual({ reason: "emptySlot" });
    duel.choose("p1", { kind: "cast", slot: "ability1" });
    duel.choose("p1", { kind: "pass" });
    expect(last(sent, "choice.refused")?.payload).toEqual({ reason: "alreadyChosen" });
    duel.choose("p2", { kind: "pass" });
    clock.advance(ROOM_TIMES.presentationMs);
    duel.choose("p1", { kind: "cast", slot: "ability1" });
    expect(last(sent, "choice.refused")).toMatchObject({
      to: "p1",
      payload: { reason: "onCooldown" },
    });
  });
});

describe("incantations", () => {
  it("reads an early incantation for the author only, at most 3 a turn", async () => {
    const { duel, sent } = choosing();
    await duel.incant("p1", "preview", "Lance de foc care explodează");
    expect(last(sent, "incant.result")).toMatchObject({
      to: "p1",
      payload: { kind: "preview", status: "ok", spell: { effects: ["explosion"] } },
    });
    for (let i = 1; i < PREVIEWS_PER_TURN; i++) await duel.incant("p1", "preview", "lance");
    await duel.incant("p1", "preview", "lance");
    expect(last(sent, "incant.result")?.payload).toEqual({
      kind: "preview",
      status: "refused",
      reason: "previewLimit",
    });
  });

  it("channels a committed incantation with the clock stopped, then puts it in the improvisation slot", async () => {
    const { duel, sent, clock } = choosing();
    const pending = duel.incant("p1", "commit", "Lance de foc care explodează");
    expect(duel.publicState().fighters.p1).toMatchObject({ status: "channeling", deadline: 0 });
    expect(
      sent.some(
        (m) =>
          m.type === "opponent.status" && (m.payload as { status: string }).status === "channeling",
      ),
    ).toBe(true);
    duel.choose("p1", { kind: "pass" });
    expect(last(sent, "choice.refused")?.payload).toEqual({ reason: "notChoosing" });
    await duel.incant("p1", "preview", "lance");
    expect(last(sent, "incant.result")?.payload).toEqual({
      kind: "preview",
      status: "refused",
      reason: "busy",
    });
    await pending;
    expect(duel.publicState().fighters.p1?.status).toBe("idle");
    expect(duel.publicState().fighters.p1?.deadline).toBeGreaterThan(clock.now());
    await duel.incant("p1", "commit", "lance");
    expect(last(sent, "incant.result")?.payload).toEqual({
      kind: "commit",
      status: "refused",
      reason: "alreadyCommitted",
    });
    duel.choose("p1", { kind: "cast", slot: "improvisation" });
    duel.choose("p2", { kind: "pass" });
    const events = lastEvents(sent);
    expect(events[0]).toMatchObject({
      type: "cast",
      slot: "improvisation",
      spell: { effects: ["explosion"] },
    });
  });

  it("spends the improvisation on a rejection, not on a dissipated incantation", async () => {
    const rejected = choosing();
    await rejected.duel.incant("p1", "commit", "Mă vindec cu flăcări");
    expect(last(rejected.sent, "incant.result")?.payload).toMatchObject({
      status: "rejected",
      category: "healing",
      quote: "vindec",
    });
    await rejected.duel.incant("p1", "commit", "lance");
    expect(last(rejected.sent, "incant.result")?.payload).toMatchObject({
      reason: "alreadyCommitted",
    });

    const silent: SpellInterpreter = {
      id: "slow",
      interpret: () => new Promise((resolve) => setTimeout(() => resolve({}), 200)),
    };
    const slow = setup(silent, 10);
    slow.duel.join({ name: "Mara", classId: "ashMage" });
    slow.duel.join({ name: "Radu", classId: "frostKnight" });
    slow.duel.prepare("p1", []);
    slow.duel.prepare("p2", []);
    await slow.duel.incant("p1", "commit", "lance");
    expect(last(slow.sent, "incant.result")?.payload).toEqual({
      kind: "commit",
      status: "dissipated",
    });
    expect(slow.duel.publicState().fighters.p1?.status).toBe("idle");
  });

  it("refuses incantations outside the choice", async () => {
    const { duel, sent } = seated();
    await duel.incant("p1", "preview", "lance");
    expect(last(sent, "incant.result")?.payload).toEqual({
      kind: "preview",
      status: "refused",
      reason: "notChoosing",
    });
  });
});

describe("the player's slots (loadout)", () => {
  const loadouts = (sent: Sent[]) => sent.filter((m) => m.type === "loadout");
  const payloadOf = (message: Sent | undefined) => message?.payload as ServerMessages["loadout"];

  it("sends each player only their own slots when the match starts", () => {
    const { duel, sent } = seated();
    duel.prepare("p1", [lavaLance]);
    expect(loadouts(sent)).toEqual([]);
    duel.prepare("p2", []);
    const [mine, theirs, ...rest] = loadouts(sent);
    expect(rest).toEqual([]);
    expect(mine?.to).toBe("p1");
    expect(theirs?.to).toBe("p2");
    const p1 = payloadOf(mine);
    expect(p1.turn).toBe(1);
    expect(p1.slots.map((entry) => entry.slot)).toEqual(SLOT_IDS);
    expect(p1.slots.map((entry) => entry.spell?.id ?? null)).toEqual([
      ...abilitySpells("ashMage").map((spell) => spell.id),
      "g-lava",
      null,
      null,
      null,
    ]);
    expect(p1.slots.every((entry) => entry.cooldown === 0)).toBe(true);
    // The opponent's Grimoire stays hidden: only its owner receives it.
    expect(payloadOf(theirs).slots.find((entry) => entry.slot === "grimoire1")?.spell).toBeNull();
    expect(JSON.stringify(theirs?.payload)).not.toContain("g-lava");
  });

  it("sends the new cooldowns after each resolved turn, the improvisation in its slot", async () => {
    const { duel, sent } = choosing();
    await duel.incant("p2", "commit", "Ploaie de cioburi de gheață");
    const before = sent.length;
    duel.choose("p1", { kind: "cast", slot: "ability1" });
    duel.choose("p2", { kind: "cast", slot: "improvisation" });
    const after = sent.slice(before).map((m) => `${m.type}:${m.to}`);
    expect(after.indexOf("loadout:p1")).toBeGreaterThan(after.indexOf("turn.resolved:all"));
    const [mine, theirs] = loadouts(sent.slice(before)).map(payloadOf);
    expect(mine?.turn).toBe(2);
    const cooldown = resolveStats(abilitySpells("ashMage")[0]).cooldownTurns;
    expect(mine?.slots.find((entry) => entry.slot === "ability1")?.cooldown).toBe(cooldown);
    expect(mine?.slots.find((entry) => entry.slot === "ability2")?.cooldown).toBe(0);
    const improvisation = theirs?.slots.find((entry) => entry.slot === "improvisation");
    expect(improvisation?.spell?.effects).toContain("volley");
    expect(improvisation?.cooldown).toBeGreaterThan(0);
  });

  it("sends the slots again to a player back from a dropped connection", () => {
    const { duel, sent } = choosing();
    duel.disconnected("p1");
    const before = sent.length;
    duel.reconnected("p1");
    expect(loadouts(sent.slice(before))).toMatchObject([{ to: "p1", payload: { turn: 1 } }]);

    const preparing = seated();
    preparing.duel.disconnected("p1");
    preparing.duel.reconnected("p1");
    expect(loadouts(preparing.sent)).toEqual([]);
  });

  it("shows a pending Puls and its damage on its caster", () => {
    const { duel, clock } = choosing();
    const pulse = abilitySpells("ashMage")[2];
    expect(pulse.form).toBe("pulse");
    duel.choose("p1", { kind: "cast", slot: "ability3" });
    duel.choose("p2", { kind: "pass" });
    expect(duel.publicState().fighters.p1).toMatchObject({
      pulse: true,
      pulseDamage: resolveStats(pulse).directDamage,
    });
    expect(duel.publicState().fighters.p2).toMatchObject({ pulse: false, pulseDamage: 0 });
    clock.advance(ROOM_TIMES.presentationMs);
    duel.choose("p1", { kind: "pass" });
    duel.choose("p2", { kind: "pass" });
    expect(duel.publicState().fighters.p1).toMatchObject({ pulse: false, pulseDamage: 0 });
  });
});

describe("the end of the match", () => {
  it("sends each player the result, the favor and only their own improvisations", async () => {
    const { duel, sent, clock } = choosing();
    await duel.incant("p1", "commit", "Lance de foc care explodează");
    while (duel.phase !== "finished") {
      if (duel.phase === "choosing") {
        const p1 = duel.publicState().fighters.p1;
        duel.choose(
          "p1",
          p1 && p1.mana >= 2 ? { kind: "cast", slot: "ability1" } : { kind: "pass" },
        );
        if (duel.publicState().fighters.p1?.status !== "ready") duel.choose("p1", { kind: "pass" });
        duel.choose("p2", { kind: "pass" });
      }
      clock.advance(ROOM_TIMES.presentationMs);
    }
    const finished = sent.filter((m) => m.type === "match.finished");
    expect(finished.map((m) => m.to)).toEqual(["p1", "p2"]);
    const mine = finished[0]?.payload as ServerMessages["match.finished"];
    expect(mine.result.winner).toBe("p1");
    expect(mine.improvisations).toHaveLength(1);
    const theirs = finished[1]?.payload as ServerMessages["match.finished"] | undefined;
    expect(theirs?.improvisations).toEqual([]);
    expect(duel.record()?.turns.length).toBe(mine.result.turn);
    duel.dispose();
  });

  it("shows only public facts in the public state", () => {
    const { duel } = choosing();
    const view = duel.publicState();
    expect(view.phase).toBe("choosing");
    expect(Object.keys(view.fighters.p1 ?? {})).not.toContain("text");
    expect(view.fighters.p2).toMatchObject({
      name: "Radu",
      classId: "frostKnight",
      hp: 90,
      mana: 4,
      favor: 0,
    });
    expect(abilitySpells("ashMage")).toHaveLength(3);
  });
});

describe("dropped connections", () => {
  it("keeps the seat, shows the deadline and sends the turn's incantation again on return", async () => {
    const { duel, clock, sent } = choosing();
    await duel.incant("p1", "commit", "Lance de foc care explodează");
    duel.disconnected("p1");
    expect(duel.publicState().fighters.p1).toMatchObject({
      connected: false,
      reconnectDeadline: clock.now() + ROOM_TIMES.reconnectMs,
    });
    const before = sent.length;
    duel.reconnected("p1");
    expect(sent.slice(before).find((m) => m.type === "incant.result")).toMatchObject({
      to: "p1",
      payload: { kind: "commit", status: "ok" },
    });
    expect(duel.publicState().fighters.p1).toMatchObject({ connected: true, reconnectDeadline: 0 });
  });

  it("passes for a dropped player, and two missed turns in a row lose the match", () => {
    const { duel, clock, sent } = choosing();
    duel.disconnected("p2");
    duel.choose("p1", { kind: "pass" });
    clock.advance(ROOM_TIMES.chooseMs);
    expect(lastEvents(sent)[1]).toMatchObject({ type: "pass", player: "p2", timedOut: true });
    clock.advance(ROOM_TIMES.presentationMs);
    duel.choose("p1", { kind: "pass" });
    clock.advance(ROOM_TIMES.chooseMs);
    expect(duel.phase).toBe("finished");
    const finished = last(sent, "match.finished")?.payload as ServerMessages["match.finished"];
    expect(finished.result).toEqual({ winner: "p1", reason: "forfeit", turn: 2 });
  });

  it("forgets missed turns once the player is back", () => {
    const { duel, clock } = choosing();
    duel.disconnected("p2");
    duel.choose("p1", { kind: "pass" });
    clock.advance(ROOM_TIMES.chooseMs);
    clock.advance(ROOM_TIMES.presentationMs);
    duel.reconnected("p2");
    duel.disconnected("p2");
    duel.choose("p1", { kind: "pass" });
    clock.advance(ROOM_TIMES.chooseMs);
    expect(duel.phase).not.toBe("finished");
  });

  it("frees the seat of a player gone before the match, and forfeits one gone during it", () => {
    const waiting = setup();
    waiting.duel.join({ name: "Mara", classId: "ashMage" });
    waiting.duel.abandon("p1");
    expect(waiting.duel.join({ name: "Ana", classId: "frostKnight" })).toBe("p1");

    const finished: unknown[] = [];
    const preparing = seated();
    preparing.duel.prepare("p1", [lavaLance]);
    preparing.duel.abandon("p2");
    expect(preparing.duel.phase).toBe("finished");
    expect(last(preparing.sent, "match.finished")?.payload).toMatchObject({
      result: { winner: "p1", reason: "forfeit", turn: 1 },
    });
    expect(preparing.duel.record()?.setup.players.p1.grimoire).toHaveLength(1);
    preparing.duel.abandon("p1");
    expect(finished).toEqual([]);
    preparing.duel.disconnected("p1");
    expect(preparing.duel.publicState().fighters.p1?.connected).toBe(true);
  });
});

describe("the hourly interpretation limit", () => {
  it("refuses incantations over the limit, without spending the improvisation", async () => {
    const clock = new FakeClock();
    const sent: Sent[] = [];
    let allowed = false;
    const duel = new Duel({
      seed: "room-2",
      interpreter: new MockInterpreter(),
      clock,
      output: {
        send: (player, type, payload) => sent.push({ to: player, type, payload }),
        broadcast: (type, payload) => sent.push({ to: "all", type, payload }),
        changed: () => undefined,
      },
      allowInterpretation: () => allowed,
    });
    duel.join({ name: "Mara", classId: "ashMage" });
    duel.join({ name: "Radu", classId: "frostKnight" });
    duel.prepare("p1", []);
    duel.prepare("p2", []);
    await duel.incant("p1", "preview", "lance de foc");
    expect(last(sent, "incant.result")?.payload).toEqual({
      kind: "preview",
      status: "refused",
      reason: "rateLimited",
    });
    await duel.incant("p1", "commit", "lance de foc");
    expect(last(sent, "incant.result")?.payload).toEqual({
      kind: "commit",
      status: "refused",
      reason: "rateLimited",
    });
    expect(duel.publicState().fighters.p1?.status).toBe("idle");
    allowed = true;
    await duel.incant("p1", "commit", "lance de foc");
    expect(last(sent, "incant.result")?.payload).toMatchObject({ kind: "commit", status: "ok" });
  });
});
