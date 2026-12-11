import { FIGHTER_CLASSES, playerIdSchema, slotIdSchema } from "@arena/engine";
import { z } from "zod";
import { type Playground, PlaygroundError } from "./match";
import { renderPlaygroundPage } from "./page";

/**
 * The playground's routes, under `/teren`: the page, its script and a small JSON API. Every
 * request body is checked with zod; the page never sends numbers the engine would trust.
 */

export interface PlaygroundResponse {
  readonly status: number;
  readonly headers: Readonly<Record<string, string>>;
  readonly body: string;
}

const JSON_TYPE = "application/json; charset=utf-8";
const MAX_TEXT = 400;

const createSchema = z.object({
  players: z.tuple([
    z.object({ name: z.string().max(64), classId: z.enum(FIGHTER_CLASSES) }),
    z.object({ name: z.string().max(64), classId: z.enum(FIGHTER_CLASSES) }),
  ]),
});
const incantSchema = z.object({ player: playerIdSchema, text: z.string().min(1).max(MAX_TEXT) });
const chooseSchema = z.object({
  player: playerIdSchema,
  action: z.discriminatedUnion("kind", [
    z.object({ kind: z.literal("cast"), slot: slotIdSchema, improvise: z.boolean() }),
    z.object({ kind: z.literal("pass"), timedOut: z.boolean() }),
  ]),
});

function json(status: number, body: unknown): PlaygroundResponse {
  return {
    status,
    headers: { "content-type": JSON_TYPE, "cache-control": "no-store" },
    body: JSON.stringify(body),
  };
}

function parse<T>(schema: z.ZodType<T>, body: string): T {
  let raw: unknown;
  try {
    raw = JSON.parse(body);
  } catch {
    throw new PlaygroundError(400, "invalid_json");
  }
  const result = schema.safeParse(raw);
  if (!result.success) throw new PlaygroundError(400, "invalid_request");
  return result.data;
}

export function createPlaygroundRoutes(playground: Playground, script: string) {
  const page = renderPlaygroundPage();

  return async (method: string, path: string, body: string): Promise<PlaygroundResponse | null> => {
    if (path === "/teren" || path === "/teren/") {
      if (method !== "GET" && method !== "HEAD") return json(405, { error: "method_not_allowed" });
      return {
        status: 200,
        headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache" },
        body: page,
      };
    }
    if (path === "/teren/client.js") {
      return {
        status: 200,
        headers: { "content-type": "text/javascript; charset=utf-8", "cache-control": "no-cache" },
        body: script,
      };
    }
    if (!path.startsWith("/teren/api/meci")) return null;

    const [, id, action] = path.slice("/teren/api/meci".length).split("/");
    try {
      if (!id) {
        if (method !== "POST") return json(405, { error: "method_not_allowed" });
        const { players } = parse(createSchema, body);
        return json(201, playground.create(players));
      }
      if (!action) {
        if (method !== "GET") return json(405, { error: "method_not_allowed" });
        return json(200, playground.view(id));
      }
      if (method !== "POST") return json(405, { error: "method_not_allowed" });
      switch (action) {
        case "incantatie": {
          const { player, text } = parse(incantSchema, body);
          return json(200, await playground.incant(id, player, text));
        }
        case "alegere": {
          const request = parse(chooseSchema, body);
          return json(200, playground.choose(id, request.player, request.action));
        }
        case "revansa":
          return json(201, playground.rematch(id));
        default:
          return json(404, { error: "not_found" });
      }
    } catch (error) {
      if (error instanceof PlaygroundError) return json(error.status, { message: error.message });
      throw error;
    }
  };
}
