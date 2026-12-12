import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, describe, expect, it } from "vitest";
import { createApp } from "./app";
import { clientCacheControl, resolveClientFile } from "./client-files";
import { devCorsOrigin } from "./server";

const ARCHIVE = fileURLToPath(new URL("../../../docs/design-archive/", import.meta.url));
const dist = mkdtempSync(join(tmpdir(), "arena-client-"));
mkdirSync(join(dist, "assets"));
writeFileSync(join(dist, "index.html"), "<!doctype html><title>Arena de Cenușă</title>");
writeFileSync(join(dist, "assets", "index-abc.js"), "console.log(1)");
afterAll(() => rmSync(dist, { recursive: true, force: true }));

describe("resolveClientFile", () => {
  it("maps a path into the client folder and never out of it", () => {
    expect(resolveClientFile(dist, "/assets/index-abc.js")).toBe(
      join(dist, "assets", "index-abc.js"),
    );
    for (const path of ["/", "/../secret", "/%2e%2e/secret", "/assets/", "/%E0%A4%A"]) {
      expect(resolveClientFile(dist, path), path).toBeNull();
    }
  });

  it("caches hashed assets for good and the rest not at all", () => {
    expect(clientCacheControl("/assets/index-abc.js")).toContain("immutable");
    expect(clientCacheControl("/props/pizza.svg")).toBe("no-cache");
  });
});

describe("the app with the client", () => {
  it("serves the client at /, its files, and the gallery at /design", async () => {
    const app = await createApp({ archiveRoot: ARCHIVE, env: {}, clientRoot: dist });
    const root = await app("GET", "/");
    expect(String(root.body)).toContain("Arena de Cenușă");
    const asset = await app("GET", "/assets/index-abc.js");
    expect(asset.headers["content-type"]).toContain("javascript");
    expect(String((await app("GET", "/design")).body)).toContain("galeria");
    expect((await app("GET", "/assets/nu-exista.js")).status).toBe(404);
    expect((await app("POST", "/")).status).toBe(405);
    expect((await app("GET", "/health")).status).toBe(200);
  });

  it("shows the gallery at / while the client is not built", async () => {
    const app = await createApp({ archiveRoot: ARCHIVE, env: {}, clientRoot: join(dist, "lipsa") });
    expect(String((await app("GET", "/")).body)).toContain("galeria");
  });
});

describe("devCorsOrigin", () => {
  it("lets localhost call the server in development, nobody on Railway", () => {
    expect(devCorsOrigin({}, "http://localhost:5173")).toBe("http://localhost:5173");
    expect(devCorsOrigin({}, "http://127.0.0.1:5173")).toBe("http://127.0.0.1:5173");
    expect(devCorsOrigin({}, "https://evil.example")).toBeNull();
    expect(devCorsOrigin({}, undefined)).toBeNull();
    expect(
      devCorsOrigin({ RAILWAY_ENVIRONMENT_NAME: "production" }, "http://localhost:5173"),
    ).toBeNull();
  });
});
