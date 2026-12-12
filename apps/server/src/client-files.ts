import { resolve, sep } from "node:path";

/**
 * The built client (apps/client/dist, docs/decisions/0012): a URL path becomes a file inside it,
 * never outside. Hashed files under /assets/ never change, so they are cached for good.
 */
export function resolveClientFile(root: string, urlPath: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(urlPath.split("?")[0] ?? "");
  } catch {
    return null;
  }
  const relative = decoded.replace(/^\/+/, "");
  if (relative.length === 0 || relative.includes("\0") || relative.endsWith("/")) return null;
  const base = resolve(root);
  const target = resolve(base, relative);
  return target.startsWith(base + sep) ? target : null;
}

export function clientCacheControl(urlPath: string): string {
  return urlPath.startsWith("/assets/") ? "public, max-age=31536000, immutable" : "no-cache";
}
