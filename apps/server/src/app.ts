import { readFile } from "node:fs/promises";
import { MockInterpreter } from "@arena/interpreter";
import type { ApiResponse } from "./api";
import { contentType, resolveArchiveFile, scanArchive } from "./archive";
import { renderGallery } from "./gallery";
import { type Env, handleRequest, healthReport } from "./http";
import { createPlayground, type Playground } from "./playground/match";
import { createPlaygroundRoutes } from "./playground/routes";

export interface AppResponse {
  readonly status: number;
  readonly headers: Readonly<Record<string, string>>;
  readonly body: string | Uint8Array;
}

const JSON_TYPE = "application/json; charset=utf-8";

/**
 * The server's routes until Colyseus arrives (stage 5): the design gallery at `/`, the archive
 * files under `/design/`, the rules playground under `/teren` and `/health`. The archive is read
 * once, at start: it only changes with a deploy.
 */
export type ApiHandler = (
  method: string,
  url: string,
  body: string,
  authorization: string | undefined,
) => Promise<ApiResponse | null>;

export async function createApp(options: {
  archiveRoot: string;
  env: Env;
  playground?: Playground;
  /** The players' API under `/api` (needs the database). */
  api?: ApiHandler;
}): Promise<
  (method: string, url: string, body?: string, authorization?: string) => Promise<AppResponse>
> {
  const zones = await scanArchive(options.archiveRoot);
  const gallery = renderGallery(zones, { commit: healthReport(options.env).commit });
  const script = await readFile(new URL("./playground/client.js", import.meta.url), "utf8");
  const playground = createPlaygroundRoutes(
    options.playground ?? createPlayground({ interpreter: new MockInterpreter() }),
    script,
  );

  return async (method, url, requestBody = "", authorization = undefined) => {
    const path = url.split("?")[0] ?? "/";
    const readOnly = method === "GET" || method === "HEAD";

    const fromApi = options.api ? await options.api(method, url, requestBody, authorization) : null;
    if (fromApi) return fromApi;

    const fromPlayground = await playground(method, path, requestBody);
    if (fromPlayground) return fromPlayground;

    if (path === "/" || path === "/design" || path === "/design/") {
      if (!readOnly) return json(405, { error: "method_not_allowed" });
      return {
        status: 200,
        headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache" },
        body: gallery,
      };
    }

    if (path.startsWith("/design/")) {
      if (!readOnly) return json(405, { error: "method_not_allowed" });
      const file = resolveArchiveFile(options.archiveRoot, path);
      if (!file) return json(404, { error: "not_found" });
      try {
        const body = await readFile(file);
        return {
          status: 200,
          headers: {
            "content-type": contentType(file),
            "cache-control": "public, max-age=3600",
            "x-content-type-options": "nosniff",
          },
          body,
        };
      } catch {
        return json(404, { error: "not_found" });
      }
    }

    const health = handleRequest(method, url, options.env);
    return json(health.status, health.body);
  };
}

function json(status: number, body: unknown): AppResponse {
  return { status, headers: { "content-type": JSON_TYPE }, body: JSON.stringify(body) };
}
