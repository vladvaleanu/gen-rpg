import { createServer, type IncomingMessage } from "node:http";
import type { AddressInfo } from "node:net";
import { createApiRoutes } from "./api";
import { createApp } from "./app";
import { attachGameServer } from "./game-server";
import type { Env } from "./http";
import { createRateLimiter, HOUR_MS, INTERPRETATIONS_PER_HOUR } from "./limits";
import type { ArenaRoomSettings } from "./room/arena-room";

/**
 * The whole server on one port: Colyseus' matchmaking and WebSocket rooms, then the app's own
 * routes (the gallery, the playground, `/health`). `main.ts` starts it; the tests start it on a
 * free port.
 */

/** Request bodies are small JSON: a name, an incantation, a choice. */
const MAX_BODY_BYTES = 16 * 1024;

function readBody(request: IncomingMessage): Promise<string | null> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    request.on("data", (chunk: Buffer) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        resolve(null);
        request.destroy();
        return;
      }
      chunks.push(chunk);
    });
    request.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    request.on("error", reject);
  });
}

export interface StartOptions extends ArenaRoomSettings {
  readonly port: number;
  readonly archiveRoot: string;
  readonly env: Env;
  /** The built client, served at `/` (docs/decisions/0012). */
  readonly clientRoot?: string;
}

/**
 * In development the client runs on Vite (port 5173) and calls this server on 2567: localhost
 * origins may call the API and the matchmaking. On Railway the client has the same origin.
 */
export function devCorsOrigin(env: Env, origin: string | undefined): string | null {
  if (env.RAILWAY_ENVIRONMENT_NAME !== undefined || !origin) return null;
  return /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin) ? origin : null;
}

export interface RunningServer {
  readonly port: number;
  close(): Promise<void>;
}

export async function startServer(options: StartOptions): Promise<RunningServer> {
  // One hourly limit per player, for the rooms and the Grimoire alike.
  const interpretations =
    options.interpretations ?? createRateLimiter(INTERPRETATIONS_PER_HOUR, HOUR_MS);
  const app = await createApp({
    archiveRoot: options.archiveRoot,
    env: options.env,
    api: createApiRoutes(options.store, options.interpreter, interpretations),
    ...(options.clientRoot ? { clientRoot: options.clientRoot } : {}),
  });

  const server = createServer((request, response) => {
    const method = request.method ?? "GET";
    const origin = devCorsOrigin(options.env, request.headers.origin);
    if (origin) {
      response.setHeader("access-control-allow-origin", origin);
      response.setHeader("access-control-allow-headers", "content-type, authorization");
      response.setHeader("access-control-allow-methods", "GET, POST, DELETE, OPTIONS");
      response.setHeader("vary", "origin");
      if (method === "OPTIONS" && request.url?.startsWith("/api/")) {
        response.writeHead(204);
        response.end();
        return;
      }
    }
    game.handle(request, response, () => {
      readBody(request)
        .then((body) => {
          if (body === null) {
            return {
              status: 413,
              headers: { "content-type": "application/json; charset=utf-8" },
              body: JSON.stringify({ error: "too_large" }),
            };
          }
          return app(method, request.url ?? "/", body, request.headers.authorization);
        })
        .then(
          ({ status, headers, body }) => {
            response.writeHead(status, headers);
            response.end(method === "HEAD" ? undefined : body);
          },
          (error: unknown) => {
            console.error(error);
            response.writeHead(500, { "content-type": "application/json; charset=utf-8" });
            response.end(JSON.stringify({ error: "internal" }));
          },
        );
    });
  });
  const game = await attachGameServer(server, {
    interpreter: options.interpreter,
    store: options.store,
    interpretations,
    ...(options.times ? { times: options.times } : {}),
  });

  // "::" accepts IPv4 and IPv6, which Railway's network needs.
  await new Promise<void>((resolve) => server.listen(options.port, "::", resolve));
  const { port } = server.address() as AddressInfo;

  return {
    port,
    async close() {
      await game.shutdown();
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
        server.closeAllConnections();
      });
    },
  };
}
