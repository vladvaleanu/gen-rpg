import { ro } from "@arena/client/copy";
import { MockInterpreter, type SpellInterpreter } from "@arena/interpreter";
import { describe, expect, it } from "vitest";
import {
  createPlayground,
  describeEvents,
  MATCH_TTL_MS,
  MAX_MATCHES,
  PlaygroundError,
  PREVIEWS_PER_TURN,
} from "./match";
import { PAGE_TEXTS, renderPlaygroundPage } from "./page";
import { createPlaygroundRoutes } from "./routes";

const mage = { name: "Mara", classId: "ashMage" as const };
const knight = { name: "Radu", classId: "frostKnight" as const };
const golem = { name: "", classId: "obsidianGolem" as const };
const pass = { kind: "pass" as const, timedOut: false };
const cast = (slot: "ability1" | "ability2" | "ability3" | "improvisation", improvise = false) => ({
  kind: "cast" as const,
  slot,
  improvise,
});

function playground(now = () => 0, interpreter: SpellInterpreter = new MockInterpreter()) {
  return createPlayground({ interpreter, now });
}

describe("a local match", () => {
  it("starts with both fighters, their abilities and no Grimoire", () => {
    const view = playground().create([mage, knight]);
    expect(view.turn).toBe(1);
    expect(view.fighters.p1).toMatchObject({
      name: "Mara",
      classLabel: "Mag de Cenușă",
      hp: "70 / 70",
    });
    expect(view.fighters.p2.slots.map((slot) => slot.name)).toEqual([
      "Lovitură de gheață",
      "Zid de brumă",
      "Lamă rece",
    ]);
    expect(view.handover.next).toBe(ro.local.next("Radu"));
    expect(view.resolution).toBeNull();
    expect(view.result).toBeNull();
  });

  it("cleans the names and names the Golem itself", () => {
    const view = playground().create([{ name: "   ", classId: "ashMage" }, golem]);
    expect(view.fighters.p1.name).toBe(ro.playground.defaultNames[0]);
    expect(view.fighters.p2).toMatchObject({ name: "Golem de Obsidian", bot: true });
    expect(() => playground().create([golem, mage])).toThrow(PlaygroundError);
  });

  it("resolves the turn once both have chosen, and keeps the first choice hidden until then", () => {
    const pg = playground();
    const { id } = pg.create([mage, knight]);
    const waiting = pg.choose(id, "p1", cast("ability1"));
    expect(waiting.fighters.p1.chosen).toBe(true);
    expect(waiting.resolution).toBeNull();
    const resolved = pg.choose(id, "p2", pass);
    expect(resolved.turn).toBe(2);
    expect(resolved.resolution?.title).toBe(ro.battle.log.turnHeading(1));
    expect(resolved.resolution?.lines[0]).toContain("Magul aruncă Minge de foc.");
    expect(resolved.fighters.p2.hp).toBe("70 / 90");
  });

  it("refuses a second choice in the same turn and a slot that cannot be cast", () => {
    const pg = playground();
    const { id } = pg.create([mage, knight]);
    pg.choose(id, "p1", cast("ability2"));
    expect(() => pg.choose(id, "p1", pass)).toThrow(ro.battle.chosen);
    pg.choose(id, "p2", pass);
    expect(() => pg.choose(id, "p1", cast("ability2"))).toThrow(ro.battle.slots.onCooldown(2));
    expect(() => pg.choose(id, "p1", cast("improvisation"))).toThrow(PlaygroundError);
    expect(() => pg.choose(id, "p1", cast("improvisation", true))).toThrow(
      ro.battle.slots.emptyImprovisation,
    );
  });

  it("lets the Golem choose by itself", async () => {
    const pg = playground();
    const { id } = pg.create([knight, golem]);
    const view = pg.choose(id, "p1", pass);
    expect(view.turn).toBe(2);
    expect(view.resolution?.lines.some((line) => line.startsWith("Golemul"))).toBe(true);
    await expect(pg.incant(id, "p2", "lance")).rejects.toThrow(ro.playground.golemNote);
  });

  it("plays to the end and shows the winner, the reason and the favor", () => {
    const pg = playground();
    let view = pg.create([mage, knight]);
    while (!view.result) {
      pg.choose(view.id, "p1", view.fighters.p1.slots[0]?.castable ? cast("ability1") : pass);
      view = pg.choose(view.id, "p2", pass);
    }
    expect(view.result.title).toBe(`Mara · ${ro.result.victory}`);
    expect(view.result.reason).toBe(ro.result.reasons.opponentFell("Radu", view.turn));
    expect(view.result.favor[0]).toContain("Mara: ");
    expect(() => pg.choose(view.id, "p1", pass)).toThrow(ro.battle.chosen);
    const rematch = pg.rematch(view.id);
    expect(rematch.id).not.toBe(view.id);
    expect(rematch.fighters.p2.name).toBe("Radu");
  });
});

describe("incantations in the playground", () => {
  it("reads the incantation with the test interpreter and casts it from the improvisation slot", async () => {
    const pg = playground();
    const { id } = pg.create([mage, knight]);
    const { view, failure } = await pg.incant(id, "p1", "Lance de foc care explodează");
    expect(failure).toBeNull();
    expect(view.fighters.p1.candidate).toMatchObject({
      runes: "Proiectil + Foc + Explozie",
      mana: 3,
    });
    expect(view.fighters.p1.candidate?.quotes).toContain("„explodează” → Explozie");
    pg.choose(id, "p1", cast("improvisation", true));
    const resolved = pg.choose(id, "p2", pass);
    expect(
      resolved.resolution?.lines.some(
        (line) => line.includes("Improvizație") || line.includes("Proiectil + Foc + Explozie"),
      ),
    ).toBe(true);
    expect(resolved.fighters.p1.slots.map((slot) => slot.slot)).toContain("improvisation");
  });

  it("shows the hand-written reason of a rejection and of a dissipated incantation", async () => {
    const pg = playground();
    const { id } = pg.create([mage, knight]);
    expect((await pg.incant(id, "p1", "Mă vindec cu flăcări")).failure).toBe(
      ro.failures.rejection.healing.ashMage,
    );
    const silent: SpellInterpreter = {
      id: "silent",
      interpret: () => Promise.reject(new Error("down")),
    };
    const quiet = playground(() => 0, silent);
    const match = quiet.create([mage, knight]);
    expect((await quiet.incant(match.id, "p1", "lance")).failure).toBe(ro.failures.dissipated);
  });

  it("allows 3 incantations a turn", async () => {
    const pg = playground();
    const { id } = pg.create([mage, knight]);
    for (let i = 0; i < PREVIEWS_PER_TURN; i++) await pg.incant(id, "p1", "lance de foc");
    await expect(pg.incant(id, "p1", "lance de foc")).rejects.toThrow(ro.incantation.usedThisTurn);
  });
});

describe("the playground's memory", () => {
  it("forgets quiet matches and keeps at most the newest ones", () => {
    let clock = 0;
    const pg = playground(() => clock);
    const old = pg.create([mage, knight]);
    clock = MATCH_TTL_MS + 1;
    pg.create([mage, knight]);
    expect(() => pg.view(old.id)).toThrow(ro.playground.gone);
    for (let i = 0; i < MAX_MATCHES + 5; i++) pg.create([mage, knight]);
    expect(pg.size()).toBeLessThanOrEqual(MAX_MATCHES);
  });
});

describe("describeEvents", () => {
  it("names fighters by class, with the player's name when both have the same class", () => {
    const names = { p1: "Mara", p2: "Ana" };
    const events = [{ type: "pass", phase: "reveal", player: "p1", timedOut: true }] as const;
    expect(describeEvents(events, names, { p1: "ashMage", p2: "frostKnight" })).toEqual([
      ro.announcer.timeout("Magul"),
    ]);
    expect(describeEvents(events, names, { p1: "ashMage", p2: "ashMage" })).toEqual([
      ro.announcer.timeout("Magul (Mara)"),
    ]);
  });
});

describe("the playground's routes", () => {
  const routes = createPlaygroundRoutes(playground(), "// script");
  const post = (path: string, body: unknown) =>
    routes("POST", path, typeof body === "string" ? body : JSON.stringify(body));

  it("serves the page and its script", async () => {
    const page = await routes("GET", "/teren", "");
    expect(page?.status).toBe(200);
    expect(page?.body).toContain(PAGE_TEXTS.title);
    expect(renderPlaygroundPage()).not.toContain("</script><script>alert");
    expect((await routes("GET", "/teren/client.js", ""))?.body).toBe("// script");
    expect((await routes("POST", "/teren", ""))?.status).toBe(405);
    expect(await routes("GET", "/altceva", "")).toBeNull();
  });

  it("creates a match, reads it, takes choices and refuses bad requests", async () => {
    const created = await post("/teren/api/meci", { players: [mage, knight] });
    expect(created?.status).toBe(201);
    const { id } = JSON.parse(created?.body ?? "{}") as { id: string };
    expect((await routes("GET", `/teren/api/meci/${id}`, ""))?.status).toBe(200);
    const chose = await post(`/teren/api/meci/${id}/alegere`, { player: "p1", action: pass });
    expect(chose?.status).toBe(200);
    const incanted = await post(`/teren/api/meci/${id}/incantatie`, {
      player: "p2",
      text: "lance de gheață",
    });
    expect(incanted?.status).toBe(200);
    expect((await post(`/teren/api/meci/${id}/revansa`, {}))?.status).toBe(201);
    expect((await post("/teren/api/meci", "nu e json"))?.status).toBe(400);
    expect((await post("/teren/api/meci", { players: [] }))?.status).toBe(400);
    expect((await post(`/teren/api/meci/${id}/altceva`, {}))?.status).toBe(404);
    expect((await routes("GET", "/teren/api/meci", ""))?.status).toBe(405);
    expect((await routes("POST", `/teren/api/meci/${id}`, "{}"))?.status).toBe(405);
    expect((await routes("GET", `/teren/api/meci/${id}/alegere`, ""))?.status).toBe(405);
    const missing = await routes("GET", "/teren/api/meci/nu-exista", "");
    expect(missing?.status).toBe(404);
    expect(JSON.parse(missing?.body ?? "{}")).toEqual({ message: ro.playground.gone });
  });
});
