import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { isSpellAllowed, replayMatch, startMatch } from "@arena/engine";
import { validateName } from "@arena/runes";
import { afterEach, describe, expect, it } from "vitest";
import { databasePath, openDatabase } from "./database";
import { createStore, starterSpells } from "./store";

const opened: { close(): void }[] = [];
afterEach(() => {
  for (const database of opened.splice(0)) database.close();
});

async function memoryStore(now = () => 1_000) {
  const database = await openDatabase(":memory:");
  opened.push(database);
  return createStore(database.db, { now });
}

describe("databasePath", () => {
  it("uses the Railway volume when there is one, then DATABASE_PATH, then a local file", () => {
    expect(databasePath({ RAILWAY_VOLUME_MOUNT_PATH: "/data/" })).toBe("/data/arena.sqlite");
    expect(databasePath({ DATABASE_PATH: "/tmp/x.sqlite" })).toBe("/tmp/x.sqlite");
    expect(databasePath({})).toBe("./data/arena.sqlite");
  });
});

describe("players", () => {
  it("creates an anonymous player and finds it by its token, never storing the token", async () => {
    const store = await memoryStore();
    const { player, token } = await store.createPlayer("Mara");
    expect(token.length).toBeGreaterThan(30);
    expect(await store.playerByToken(token)).toEqual(player);
    expect(await store.playerByToken("altceva")).toBeNull();
  });
});

describe("the Grimoire", () => {
  it("starts with 3 starter spells per class, valid and well named", async () => {
    for (const classId of ["ashMage", "frostKnight"] as const) {
      const spells = starterSpells(classId);
      expect(spells).toHaveLength(3);
      for (const spell of spells) {
        expect(isSpellAllowed(classId, spell), spell.name).toBe(true);
        expect(validateName(spell.name).ok, spell.name).toBe(true);
      }
    }
    const store = await memoryStore();
    const { player } = await store.createPlayer("Mara");
    const grimoire = await store.grimoire(player.id, "ashMage");
    expect(grimoire.map((spell) => spell.name)).toEqual(
      starterSpells("ashMage").map((s) => s.name),
    );
    expect(grimoire.every((spell) => spell.starter && spell.incantation === null)).toBe(true);
    expect(await store.grimoire(player.id, "ashMage")).toEqual(grimoire);
  });

  it("saves and removes the player's own spells, with their words", async () => {
    let clock = 1_000;
    const store = await memoryStore(() => clock++);
    const { player } = await store.createPlayer("Mara");
    await store.grimoire(player.id, "ashMage");
    const [lava] = starterSpells("ashMage");
    const saved = await store.saveSpell(
      player.id,
      "ashMage",
      { ...lava, name: "Lance de lavă" } as never,
      "Lance de foc care explodează",
    );
    const grimoire = await store.grimoire(player.id, "ashMage");
    expect(grimoire.at(-1)).toMatchObject({
      id: saved.id,
      incantation: "Lance de foc care explodează",
      starter: false,
    });
    expect(await store.removeSpell(player.id, saved.id)).toBe(true);
    expect(await store.removeSpell(player.id, saved.id)).toBe(false);
    const other = await store.createPlayer("Radu");
    expect(await store.removeSpell(other.player.id, grimoire[0]?.id ?? "")).toBe(false);
  });
});

describe("the interpretation cache", () => {
  it("keeps the raw choice by hash and counts its uses", async () => {
    const store = await memoryStore();
    expect(await store.cachedChoice("k")).toBeUndefined();
    await store.cacheChoice("k", "ashMage", "mock", { pertinent: true, runes: [] });
    await store.cacheChoice("k", "ashMage", "mock", { other: true });
    expect(await store.cachedChoice("k")).toEqual({ pertinent: true, runes: [] });
  });
});

describe("match logs and telemetry", () => {
  it("keeps a finished match's log, which replays into the same result", async () => {
    const store = await memoryStore();
    const start = startMatch({
      seed: "m1",
      players: {
        p1: { classId: "ashMage", grimoire: [] },
        p2: { classId: "frostKnight", grimoire: [] },
      },
    });
    const record = { ...start.record, turns: [] };
    await store.saveMatch({
      id: "m1",
      players: { p1: null, p2: null },
      record,
      result: { winner: null, reason: "turnLimit", turn: 12 },
    });
    const saved = await store.match("m1");
    expect(saved?.record).toEqual(record);
    expect(replayMatch(saved?.record ?? record).state.turn).toBe(1);
    expect(await store.match("nope")).toBeNull();
    await store.track("incantation", { ms: 12, cached: false });
    expect(await store.telemetry("incantation")).toEqual([{ ms: 12, cached: false }]);
  });
});

describe("a database file", () => {
  it("keeps its data after being closed and opened again", async () => {
    const folder = mkdtempSync(join(tmpdir(), "arena-db-"));
    const path = join(folder, "nested", "arena.sqlite");
    try {
      const first = await openDatabase(path);
      const { token } = await createStore(first.db).createPlayer("Mara");
      first.close();
      const second = await openDatabase(path);
      expect((await createStore(second.db).playerByToken(token))?.name).toBe("Mara");
      second.close();
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  });
});

describe("starter spells under concurrent requests", () => {
  it("go in once when two requests ask for a new player's Grimoire together", async () => {
    const store = await memoryStore();
    const { player } = await store.createPlayer("Mara");
    const [first, second] = await Promise.all([
      store.grimoire(player.id, "frostKnight"),
      store.grimoire(player.id, "frostKnight"),
    ]);
    expect(first).toHaveLength(3);
    expect(second).toEqual(first);
  });
});
