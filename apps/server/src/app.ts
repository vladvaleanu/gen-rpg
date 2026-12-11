import { readFile } from "node:fs/promises";
import { contentType, resolveArchiveFile, scanArchive } from "./archive";
import { renderGallery } from "./gallery";
import { type Env, handleRequest, healthReport } from "./http";

export interface AppResponse {
  readonly status: number;
  readonly headers: Readonly<Record<string, string>>;
  readonly body: string | Uint8Array;
}

const JSON_TYPE = "application/json; charset=utf-8";

/**
 * The server's routes until Colyseus arrives (stage 5): the design gallery at `/`, the archive
 * files under `/design/`, and `/health`. The archive is read once, at start: it only changes
 * with a deploy.
 */
export async function createApp(options: {
  archiveRoot: string;
  env: Env;
}): Promise<(method: string, url: string) => Promise<AppResponse>> {
  const zones = await scanArchive(options.archiveRoot);
  const gallery = renderGallery(zones, { commit: healthReport(options.env).commit });

  return async (method, url) => {
    const path = url.split("?")[0] ?? "/";
    const readOnly = method === "GET" || method === "HEAD";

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

    const { status, body } = handleRequest(method, url, options.env);
    return json(status, body);
  };
}

function json(status: number, body: unknown): AppResponse {
  return { status, headers: { "content-type": JSON_TYPE }, body: JSON.stringify(body) };
}
