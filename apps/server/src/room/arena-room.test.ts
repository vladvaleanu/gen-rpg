import { fileURLToPath } from "node:url";
import { MockInterpreter } from "@arena/interpreter";
import { Client, type Room } from "@colyseus/sdk";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type OpenDatabase, openDatabase } from "../db/database";
import { createStore, type Store } from "../db/store";
import { type RunningServer, startServer } from "../server";
import { ROOM_TIMES } from "./duel";
import { ArenaState } from "./state";

/**
 * The room with real clients over WebSocket: the server on a free port, two Colyseus clients,
 * every phase from waiting to finished. Short times keep the test fast.
 */

const ARCHIVE = fileURLToPath(new URL("../../../../docs/design-archive/", import.meta.url));
let server: RunningServer;
let database: OpenDatabase;
let store: Store;
let endpoint: string;
let http: string;

beforeAll(async () => {
  database = await openDatabase(":memory:");
  store = createStore(database.db);
  server = await startServer({
    port: 0,
    archiveRoot: ARCHIVE,
    env: {},
    interpreter: new MockInterpreter(),
    store,
    times: { ...ROOM_TIMES, prepareMs: 4_000, chooseMs: 150, presentationMs: 30, reconnectMs: 600 },
  });
  endpoint = `ws://localhost:${server.port}`;
  http = `http://localhost:${server.port}`;
});

afterAll(async () => {
  await server.close();
  database.close();
});

/** A new anonymous player, through the entry API. */
async function newPlayer(name: string): Promise<string> {
  const response = await fetch(`${http}/api/jucatori`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name }),
  });
  return ((await response.json()) as { token: string }).token;
}

async function grimoireIds(token: string, classId: string): Promise<string[]> {
  const response = await fetch(`${http}/api/grimoar?clasa=${classId}`, {
    headers: { authorization: `Bearer ${token}` },
  });
  return ((await response.json()) as { spells: { id: string }[] }).spells.map((spell) => spell.id);
}

type ArenaRoom = Room<ArenaState>;

/** The SDK types the room by the server room; the tests read it by its state schema. */
function quiet(joined: unknown): ArenaRoom {
  const room = joined as unknown as ArenaRoom;
  // No automatic reconnection in tests: a closed room stays closed.
  const reconnection = (room as unknown as { reconnection?: { enabled: boolean } }).reconnection;
  if (reconnection) reconnection.enabled = false;
  return room;
}

function until(room: ArenaRoom, test: (state: ArenaState) => boolean, ms = 5_000): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error(`state never matched (phase ${room.state.phase})`)),
      ms,
    );
    const check = () => {
      if (room.state && test(room.state)) {
        clearTimeout(timer);
        resolve();
        return true;
      }
      return false;
    };
    if (!check()) room.onStateChange(() => void check());
  });
}

function next<T>(room: ArenaRoom, type: string, ms = 5_000): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`no ${type}`)), ms);
    const off = room.onMessage(type, (payload: T) => {
      clearTimeout(timer);
      off();
      resolve(payload);
    });
  });
}

describe("the arena room", () => {
  it("goes through every phase, from waiting to finished, and keeps the match", async () => {
    const maraToken = await newPlayer("Mara");
    const raduToken = await newPlayer("Radu");
    const mara = quiet(
      await new Client(endpoint).create(
        "arena",
        { token: maraToken, classId: "ashMage" },
        ArenaState,
      ),
    );
    await until(mara, (s) => s.phase === "waiting" && s.fighters.size === 1);

    const radu = quiet(
      await new Client(endpoint).joinById(
        mara.roomId,
        { token: raduToken, classId: "frostKnight" },
        ArenaState,
      ),
    );
    await until(mara, (s) => s.phase === "preparing" && s.fighters.size === 2);
    expect(radu.state.fighters.get("p2")?.name).toBe("Radu");

    // Each player receives their own slots: Mara her 3 Grimoire spells, Radu none.
    type Loadout = { turn: number; slots: { slot: string; spell: { id: string } | null }[] };
    const maraLoadout = next<Loadout>(mara, "loadout");
    const raduLoadout = next<Loadout>(radu, "loadout");
    const maraSpells = (await grimoireIds(maraToken, "ashMage")).slice(0, 3);
    mara.send("prepare", { spellIds: maraSpells });
    radu.send("prepare", { spellIds: ["not-mine"] });
    radu.send("prepare", { spellIds: [] });
    await until(mara, (s) => s.phase === "choosing" && s.turn === 1);
    expect(mara.state.fighters.get("p1")).toMatchObject({ hp: 70, mana: 4, status: "idle" });
    const grimoireOf = (loadout: Loadout) =>
      loadout.slots.filter((entry) => entry.slot.startsWith("grimoire")).map((e) => e.spell?.id);
    expect(grimoireOf(await maraLoadout)).toEqual(maraSpells);
    expect(grimoireOf(await raduLoadout)).toEqual([undefined, undefined, undefined]);

    // The incantation answer reaches its author only; the opponent sees the channeling.
    const result = next<{ status: string; spell: { effects: string[] } }>(mara, "incant.result");
    mara.send("incant.commit", { text: "Lance de foc care explodează" });
    expect(await result).toMatchObject({ status: "ok", spell: { effects: ["explosion"] } });

    const resolved = next<{ turn: number; events: { type: string }[] }>(radu, "turn.resolved");
    mara.send("choose", { kind: "cast", slot: "improvisation" });
    radu.send("choose", { kind: "pass" });
    const turn = await resolved;
    expect(turn.turn).toBe(1);
    expect(turn.events[0]).toMatchObject({ type: "cast", slot: "improvisation" });
    await until(radu, (s) => s.phase === "choosing" && s.turn === 2);
    expect(radu.state.fighters.get("p2")?.hp).toBe(90 - 26);

    // Nobody chooses any more: the clocks pass for both until the turn limit ends the match.
    const finished = next<{ result: { reason: string } }>(radu, "match.finished", 10_000);
    await until(mara, (s) => s.phase === "finished", 10_000);
    expect((await finished).result.reason).toBe("turnLimit");
    const kept = await store.match(mara.roomId);
    expect(kept?.result.reason).toBe("turnLimit");
    expect(kept?.record.setup.players.p1.grimoire).toHaveLength(3);
    expect((await store.telemetry("incantation"))[0]).toMatchObject({
      kind: "commit",
      status: "ok",
    });

    await mara.leave();
    await radu.leave();
  });

  it("refuses an unknown player, bad join options and a third player", async () => {
    await expect(
      new Client(endpoint).create("arena", { token: "x".repeat(40), classId: "ashMage" }),
    ).rejects.toThrow();
    await expect(new Client(endpoint).create("arena", { classId: "ashMage" })).rejects.toThrow();
    const first = quiet(
      await new Client(endpoint).create(
        "arena",
        { token: await newPlayer("Mara"), classId: "ashMage" },
        ArenaState,
      ),
    );
    const second = quiet(
      await new Client(endpoint).joinById(
        first.roomId,
        { token: await newPlayer("Radu"), classId: "frostKnight" },
        ArenaState,
      ),
    );
    await until(first, (s) => s.phase === "preparing");
    await expect(
      new Client(endpoint).joinById(first.roomId, {
        token: await newPlayer("Ana"),
        classId: "ashMage",
      }),
    ).rejects.toThrow();
    await first.leave();
    await second.leave();
  });

  it("names the room with a 5-letter code, lets a dropped player back, forfeits one who stays away", async () => {
    const mara = quiet(
      await new Client(endpoint).create(
        "arena",
        { token: await newPlayer("Mara"), classId: "ashMage" },
        ArenaState,
      ),
    );
    expect(mara.roomId).toMatch(/^[A-HJ-NP-Z]{5}$/);
    const raduClient = new Client(endpoint);
    const radu = quiet(
      await raduClient.joinById(
        mara.roomId,
        { token: await newPlayer("Radu"), classId: "frostKnight" },
        ArenaState,
      ),
    );
    await until(mara, (s) => s.phase === "preparing");

    // A drop, not a deliberate leave: the seat waits and the opponent sees the deadline.
    const token = radu.reconnectionToken;
    await radu.leave(false);
    await until(mara, (s) => s.fighters.get("p2")?.connected === false);
    expect(mara.state.fighters.get("p2")?.reconnectDeadline).toBeGreaterThan(0);
    const back = quiet(await raduClient.reconnect(token, ArenaState));
    await until(mara, (s) => s.fighters.get("p2")?.connected === true);
    expect(back.state.phase).toBe("preparing");

    // Away for longer than the grace: the match goes to the one who stayed.
    const finished = next<{ result: { winner: string; reason: string } }>(mara, "match.finished");
    await back.leave(false);
    expect((await finished).result).toMatchObject({ winner: "p1", reason: "forfeit" });
    await until(mara, (s) => s.phase === "finished");
    await mara.leave();
  });

  it("keeps serving the app's routes on the same port", async () => {
    const health = await fetch(`http://localhost:${server.port}/health`);
    expect(health.status).toBe(200);
    const playground = await fetch(`http://localhost:${server.port}/teren`);
    expect(playground.status).toBe(200);
  });
});
