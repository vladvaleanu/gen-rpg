import { fileURLToPath } from "node:url";
import { MockInterpreter } from "@arena/interpreter";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type OpenDatabase, openDatabase } from "../db/database";
import { createStore, type Store } from "../db/store";
import { ROOM_TIMES } from "../room/duel";
import { type RunningServer, startServer } from "../server";
import { playHeadlessMatch } from "./play";

/** PR 5.4: two players without an interface play a whole match against a real server. */

const ARCHIVE = fileURLToPath(new URL("../../../../docs/design-archive/", import.meta.url));
let server: RunningServer;
let database: OpenDatabase;
let store: Store;

beforeAll(async () => {
  database = await openDatabase(":memory:");
  store = createStore(database.db);
  server = await startServer({
    port: 0,
    archiveRoot: ARCHIVE,
    env: {},
    interpreter: new MockInterpreter(),
    store,
    // The real choice time: the players answer at once; only the animation pause is shorter.
    times: { ...ROOM_TIMES, presentationMs: 30 },
  });
});

afterAll(async () => {
  await server.close();
  database.close();
});

describe("a headless match", () => {
  it("plays from the entry to the result, with improvisations on both sides, and is kept", async () => {
    const report = await playHeadlessMatch({
      url: `http://localhost:${server.port}`,
      timeoutMs: 30_000,
    });
    expect(report.roomCode).toMatch(/^[A-HJ-NP-Z]{5}$/);
    expect(["knockout", "turnLimit"]).toContain(report.result.reason);
    expect(report.turnsResolved).toBe(report.result.turn);
    for (const seat of report.seats) expect(seat.improvisations, seat.name).toBeGreaterThan(0);
    const kept = await store.match(report.roomCode);
    expect(kept?.result).toEqual(report.result);
    expect(kept?.record.turns.some((turn) => turn.p1.improvisation && turn.p2.improvisation)).toBe(
      true,
    );
  }, 40_000);
});
