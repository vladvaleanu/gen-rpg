import type { SpellInterpreter } from "@arena/interpreter";
import { classIdSchema } from "@arena/runes";
import { z } from "zod";
import type { Player, Store } from "./db/store";
import { incant } from "./incantation";
import type { RateLimiter } from "./limits";

/**
 * The players' JSON API under `/api` (docs/DESIGN.md, "Flow de ecrane": entry and Grimoire):
 * anonymous players with a token, and the Grimoire per class. The token travels as
 * `Authorization: Bearer …`; the client keeps it in localStorage.
 */

export interface ApiResponse {
  readonly status: number;
  readonly headers: Readonly<Record<string, string>>;
  readonly body: string;
}

/** The rules of the entry screen: 3–16 characters, letters, digits, space, - or _. */
export const playerNameSchema = z
  .string()
  .trim()
  .min(3)
  .max(16)
  .regex(/^[\p{L}\p{N} _-]+$/u);

/** "Păstrează cel puțin 3 vrăji pentru meci." */
export const MINIMUM_GRIMOIRE = 3;

const createPlayerSchema = z.object({ name: playerNameSchema });
const saveSpellSchema = z.object({
  classId: classIdSchema,
  text: z.string().trim().min(1).max(400),
});

function json(status: number, body: unknown): ApiResponse {
  return {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
    body: body === undefined ? "" : JSON.stringify(body),
  };
}

function parseBody<T>(schema: z.ZodType<T>, body: string): T | null {
  try {
    const result = schema.safeParse(JSON.parse(body));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

export function createApiRoutes(
  store: Store,
  interpreter: SpellInterpreter,
  interpretations?: RateLimiter,
) {
  async function authenticate(authorization: string | undefined): Promise<Player | null> {
    const token = authorization?.match(/^Bearer (\S+)$/)?.[1];
    return token ? store.playerByToken(token) : null;
  }

  return async (
    method: string,
    url: string,
    body: string,
    authorization: string | undefined,
  ): Promise<ApiResponse | null> => {
    const [path = "/", query = ""] = url.split("?");
    if (!path.startsWith("/api/")) return null;

    if (path === "/api/jucatori" && method === "POST") {
      const request = parseBody(createPlayerSchema, body);
      if (!request) return json(400, { error: "invalid_name" });
      const { player, token } = await store.createPlayer(request.name);
      return json(201, { ...player, token });
    }

    const player = await authenticate(authorization);
    if (!player) return json(401, { error: "unknown_player" });

    if (path === "/api/jucatori/eu" && method === "GET") return json(200, player);

    if (path === "/api/grimoar" && method === "GET") {
      const classId = classIdSchema.safeParse(new URLSearchParams(query).get("clasa"));
      if (!classId.success) return json(400, { error: "invalid_class" });
      return json(200, { spells: await store.grimoire(player.id, classId.data) });
    }

    // "Descifrează" reads an incantation without keeping it; "Păstrează" keeps it. The second
    // reading of the same words comes from the cache, so it costs no interpretation.
    const reading = path === "/api/grimoar/descifrare" || path === "/api/grimoar";
    if (reading && method === "POST") {
      const request = parseBody(saveSpellSchema, body);
      if (!request) return json(400, { error: "invalid_request" });
      const { hash, result, limited } = await incant(
        interpreter,
        request.classId,
        request.text,
        undefined,
        {
          get: (key) => store.cachedChoice(key),
          put: (key, classId, id, choice) => store.cacheChoice(key, classId, id, choice),
        },
        interpretations ? () => interpretations.take(player.id) : undefined,
      );
      if (limited) return json(429, { status: "rateLimited" });
      if (result.status === "dissipated") return json(503, { status: "dissipated" });
      if (result.status === "rejected") return json(422, result);
      const { spell } = result;
      const grimoire = await store.grimoire(player.id, request.classId);
      // "E deja în Grimoar": the same mechanics under the same name.
      const same = grimoire.find(
        (kept) =>
          kept.name === spell.name &&
          kept.form === spell.form &&
          kept.element === spell.element &&
          kept.effects.join(",") === spell.effects.join(","),
      );
      if (path === "/api/grimoar/descifrare") {
        return json(200, { status: "ok", spell, alreadySaved: same?.id ?? null });
      }
      if (same) return json(409, { error: "already_saved", spell: same });
      const saved = await store.saveSpell(
        player.id,
        request.classId,
        {
          name: spell.name,
          form: spell.form,
          element: spell.element,
          effects: [...spell.effects],
          visual: spell.visual,
          seed: `${spell.seed}:${hash.slice(16, 24)}`,
        },
        request.text,
      );
      return json(201, { spell: saved, card: spell });
    }

    const removing = path.match(/^\/api\/grimoar\/([^/]+)$/);
    if (removing && method === "DELETE") {
      const id = decodeURIComponent(removing[1] ?? "");
      const owned = (
        await Promise.all([
          store.grimoire(player.id, "ashMage"),
          store.grimoire(player.id, "frostKnight"),
        ])
      )
        .flat()
        .find((spell) => spell.id === id);
      if (!owned) return json(404, { error: "not_found" });
      const sameClass = await store.grimoire(player.id, owned.classId);
      if (sameClass.length <= MINIMUM_GRIMOIRE) return json(409, { error: "minimum_spells" });
      await store.removeSpell(player.id, id);
      return json(204, undefined);
    }

    return json(404, { error: "not_found" });
  };
}
