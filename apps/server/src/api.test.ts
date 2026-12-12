import { MockInterpreter, type SpellInterpreter } from "@arena/interpreter";
import { afterEach, describe, expect, it } from "vitest";
import { createApiRoutes, MINIMUM_GRIMOIRE } from "./api";
import { type OpenDatabase, openDatabase } from "./db/database";
import { createStore } from "./db/store";

const opened: OpenDatabase[] = [];
afterEach(() => {
  for (const database of opened.splice(0)) database.close();
});

async function api(interpreter: SpellInterpreter = new MockInterpreter()) {
  const database = await openDatabase(":memory:");
  opened.push(database);
  const routes = createApiRoutes(createStore(database.db), interpreter);
  const call = async (method: string, url: string, body?: unknown, token?: string) => {
    const response = await routes(
      method,
      url,
      body === undefined ? "" : JSON.stringify(body),
      token ? `Bearer ${token}` : undefined,
    );
    return {
      status: response?.status,
      body: response?.body ? JSON.parse(response.body) : undefined,
    };
  };
  const newPlayer = async (name = "Mara") =>
    (await call("POST", "/api/jucatori", { name })).body as {
      id: string;
      name: string;
      token: string;
    };
  return { call, newPlayer, routes };
}

describe("players", () => {
  it("creates an anonymous player with a token and knows it by that token", async () => {
    const { call, newPlayer } = await api();
    const player = await newPlayer("  Mara  ");
    expect(player).toMatchObject({ name: "Mara" });
    expect(await call("GET", "/api/jucatori/eu", undefined, player.token)).toEqual({
      status: 200,
      body: { id: player.id, name: "Mara" },
    });
    expect((await call("GET", "/api/jucatori/eu", undefined, "altceva")).status).toBe(401);
    expect((await call("GET", "/api/jucatori/eu")).status).toBe(401);
  });

  it("refuses names outside the entry rules", async () => {
    const { call } = await api();
    for (const name of ["ab", "x".repeat(17), "Mara!", "<b>"]) {
      expect((await call("POST", "/api/jucatori", { name })).status, name).toBe(400);
    }
    expect((await call("POST", "/api/jucatori", "nu e json")).status).toBe(400);
  });
});

describe("the Grimoire", () => {
  it("lists the starter spells of a class", async () => {
    const { call, newPlayer } = await api();
    const { token } = await newPlayer();
    const grimoire = await call("GET", "/api/grimoar?clasa=frostKnight", undefined, token);
    expect(grimoire.status).toBe(200);
    expect(grimoire.body.spells).toHaveLength(3);
    expect((await call("GET", "/api/grimoar?clasa=dragon", undefined, token)).status).toBe(400);
  });

  it("keeps an incantation as a spell, and refuses one the grimoire rejects", async () => {
    const { call, newPlayer } = await api();
    const { token } = await newPlayer();
    const saved = await call(
      "POST",
      "/api/grimoar",
      { classId: "ashMage", text: "Lance de foc care explodează" },
      token,
    );
    expect(saved.status).toBe(201);
    expect(saved.body.spell).toMatchObject({
      effects: ["explosion"],
      incantation: "Lance de foc care explodează",
    });
    expect(saved.body.card.quotes).toContainEqual({ id: "explosion", quote: "explodează" });
    const grimoire = await call("GET", "/api/grimoar?clasa=ashMage", undefined, token);
    expect(grimoire.body.spells).toHaveLength(MINIMUM_GRIMOIRE + 1);
    const rejected = await call(
      "POST",
      "/api/grimoar",
      { classId: "ashMage", text: "Mă vindec" },
      token,
    );
    expect(rejected).toMatchObject({
      status: 422,
      body: { status: "rejected", category: "healing" },
    });
    expect((await call("POST", "/api/grimoar", { classId: "ashMage" }, token)).status).toBe(400);
  });

  it("answers a dissipated incantation without keeping anything", async () => {
    const down: SpellInterpreter = {
      id: "down",
      interpret: () => Promise.reject(new Error("down")),
    };
    const { call, newPlayer } = await api(down);
    const { token } = await newPlayer();
    expect(
      (await call("POST", "/api/grimoar", { classId: "ashMage", text: "lance" }, token)).status,
    ).toBe(503);
  });

  it("removes a spell only while at least 3 remain, and only the player's own", async () => {
    const { call, newPlayer } = await api();
    const mara = await newPlayer("Mara");
    const radu = await newPlayer("Radu");
    const [starter] = (await call("GET", "/api/grimoar?clasa=ashMage", undefined, mara.token)).body
      .spells;
    expect((await call("DELETE", `/api/grimoar/${starter.id}`, undefined, mara.token)).status).toBe(
      409,
    );
    await call("POST", "/api/grimoar", { classId: "ashMage", text: "Minge de foc" }, mara.token);
    expect((await call("DELETE", `/api/grimoar/${starter.id}`, undefined, radu.token)).status).toBe(
      404,
    );
    expect((await call("DELETE", `/api/grimoar/${starter.id}`, undefined, mara.token)).status).toBe(
      204,
    );
    expect((await call("DELETE", "/api/grimoar/nu-exista", undefined, mara.token)).status).toBe(
      404,
    );
  });

  it("leaves other paths alone and answers unknown API paths with 404", async () => {
    const { call, routes, newPlayer } = await api();
    expect(await routes("GET", "/teren", "", undefined)).toBeNull();
    const { token } = await newPlayer();
    expect((await call("GET", "/api/altceva", undefined, token)).status).toBe(404);
  });
});

describe("the hourly interpretation limit", () => {
  it("answers 429 once a player is over it", async () => {
    const database = await openDatabase(":memory:");
    opened.push(database);
    const store = createStore(database.db);
    const routes = createApiRoutes(store, new MockInterpreter(), { take: () => false });
    const { token } = await store.createPlayer("Mara");
    const response = await routes(
      "POST",
      "/api/grimoar",
      JSON.stringify({ classId: "ashMage", text: "Lance de foc" }),
      `Bearer ${token}`,
    );
    expect(response?.status).toBe(429);
  });
});

describe("reading an incantation in the Grimoire", () => {
  it("reads without keeping, then keeps; the same spell twice is refused as already kept", async () => {
    const { call, newPlayer } = await api();
    const { token } = await newPlayer();
    const text = "Lance de foc care explodează";
    const read = await call("POST", "/api/grimoar/descifrare", { classId: "ashMage", text }, token);
    expect(read).toMatchObject({
      status: 200,
      body: { status: "ok", spell: { effects: ["explosion"] }, alreadySaved: null },
    });
    expect(
      (await call("GET", "/api/grimoar?clasa=ashMage", undefined, token)).body.spells,
    ).toHaveLength(3);
    const kept = await call("POST", "/api/grimoar", { classId: "ashMage", text }, token);
    expect(kept.status).toBe(201);
    const again = await call(
      "POST",
      "/api/grimoar/descifrare",
      { classId: "ashMage", text },
      token,
    );
    expect(again.body.alreadySaved).toBe(kept.body.spell.id);
    expect((await call("POST", "/api/grimoar", { classId: "ashMage", text }, token)).status).toBe(
      409,
    );
    const rejected = await call(
      "POST",
      "/api/grimoar/descifrare",
      { classId: "ashMage", text: "Mă vindec" },
      token,
    );
    expect(rejected).toMatchObject({ status: 422, body: { category: "healing" } });
  });
});
