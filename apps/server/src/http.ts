import { catalog } from "@arena/runes";

/**
 * Walking skeleton of the game server: enough HTTP for Railway's health check and for
 * checking which build is live. Etapa 5 replaces it with the Colyseus server.
 */

export type Env = Readonly<Record<string, string | undefined>>;

export interface HealthReport {
  readonly status: "ok";
  readonly service: "arena-server";
  readonly lexiconVersion: number;
  readonly balanceVersion: number;
  /** Git commit Railway deployed, when known. */
  readonly commit: string | null;
  /** Railway environment name (production, or a PR environment), when known. */
  readonly environment: string | null;
}

export function healthReport(env: Env): HealthReport {
  return {
    status: "ok",
    service: "arena-server",
    lexiconVersion: catalog.lexiconVersion,
    balanceVersion: catalog.balanceVersion,
    commit: env.RAILWAY_GIT_COMMIT_SHA?.slice(0, 7) ?? null,
    environment: env.RAILWAY_ENVIRONMENT_NAME ?? null,
  };
}

export interface HttpResponse {
  readonly status: number;
  readonly body: unknown;
}

export function handleRequest(method: string, path: string, env: Env): HttpResponse {
  const route = path.split("?")[0];
  if (route !== "/health") return { status: 404, body: { error: "not_found" } };
  if (method !== "GET" && method !== "HEAD") {
    return { status: 405, body: { error: "method_not_allowed" } };
  }
  return { status: 200, body: healthReport(env) };
}

/** Port from the environment (Railway sets PORT), else the Colyseus default. */
export function portFrom(env: Env): number {
  const port = Number(env.PORT);
  return Number.isInteger(port) && port > 0 && port < 65536 ? port : 2567;
}
