import { fileURLToPath } from "node:url";
import { MockInterpreter } from "@arena/interpreter";
import { Client, type Room } from "@colyseus/sdk";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type RunningServer, startServer } from "../server";
import { ROOM_TIMES } from "./duel";
import { ArenaState } from "./state";

/**
 * The room with real clients over WebSocket: the server on a free port, two Colyseus clients,
 * every phase from waiting to finished. Short times keep the test fast.
 */

const ARCHIVE = fileURLToPath(new URL("../../../../docs/design-archive/", import.meta.url));
let server: RunningServer;
let endpoint: string;

beforeAll(async () => {
  server = await startServer({
    port: 0,
    archiveRoot: ARCHIVE,
    env: {},
    interpreter: new MockInterpreter(),
    times: { ...ROOM_TIMES, prepareMs: 2_000, chooseMs: 150, presentationMs: 30 },
  });
  endpoint = `ws://localhost:${server.port}`;
});

afterAll(async () => {
  await server.close();
});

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
  it("goes through every phase, from waiting to finished", async () => {
    const mara = quiet(
      await new Client(endpoint).create("arena", { name: "Mara", classId: "ashMage" }, ArenaState),
    );
    await until(mara, (s) => s.phase === "waiting" && s.fighters.size === 1);

    const radu = quiet(
      await new Client(endpoint).joinById(
        mara.roomId,
        { name: "Radu", classId: "frostKnight" },
        ArenaState,
      ),
    );
    await until(mara, (s) => s.phase === "preparing" && s.fighters.size === 2);
    expect(radu.state.fighters.get("p2")?.name).toBe("Radu");

    mara.send("prepare", { grimoire: [] });
    radu.send("prepare", { grimoire: [] });
    await until(mara, (s) => s.phase === "choosing" && s.turn === 1);
    expect(mara.state.fighters.get("p1")).toMatchObject({ hp: 70, mana: 4, status: "idle" });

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

    await mara.leave();
    await radu.leave();
  });

  it("refuses bad join options and a third player", async () => {
    await expect(
      new Client(endpoint).create("arena", { name: "x", classId: "ashMage" }),
    ).rejects.toThrow();
    const first = quiet(
      await new Client(endpoint).create("arena", { name: "Mara", classId: "ashMage" }, ArenaState),
    );
    const second = quiet(
      await new Client(endpoint).joinById(
        first.roomId,
        { name: "Radu", classId: "frostKnight" },
        ArenaState,
      ),
    );
    await until(first, (s) => s.phase === "preparing");
    await expect(
      new Client(endpoint).joinById(first.roomId, { name: "Ana", classId: "ashMage" }),
    ).rejects.toThrow();
    await first.leave();
    await second.leave();
  });

  it("keeps serving the app's routes on the same port", async () => {
    const health = await fetch(`http://localhost:${server.port}/health`);
    expect(health.status).toBe(200);
    const playground = await fetch(`http://localhost:${server.port}/teren`);
    expect(playground.status).toBe(200);
  });
});
