import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { createApp } from "./app";
import { contentType, readmeSummary, resolveArchiveFile, scanArchive, ZONES } from "./archive";
import { escapeHtml, renderGallery } from "./gallery";

const ARCHIVE = fileURLToPath(new URL("../../../docs/design-archive/", import.meta.url));

describe("resolveArchiveFile", () => {
  const root = join(tmpdir(), "arhiva");

  it("maps paths under /design/ into the archive", () => {
    expect(resolveArchiveFile(root, "/design/mockups/rev2/captures/Main.png")).toBe(
      join(root, "mockups", "rev2", "captures", "Main.png"),
    );
    expect(resolveArchiveFile(root, "/design/a%20b.png?x=1")).toBe(join(root, "a b.png"));
  });

  it("refuses anything that leaves the archive or names a folder", () => {
    for (const path of [
      "/design/../package.json",
      "/design/%2e%2e/package.json",
      "/design/mockups/../../secret",
      "/design/",
      "/design/mockups/",
      "/design/%E0%A4%A",
      "/other/file.png",
    ]) {
      expect(resolveArchiveFile(root, path), path).toBeNull();
    }
  });
});

describe("contentType", () => {
  it("knows the archive's file types", () => {
    expect(contentType("a/Main.png")).toBe("image/png");
    expect(contentType("Main.dc.html")).toBe("text/html; charset=utf-8");
    expect(contentType("README.md")).toBe("text/plain; charset=utf-8");
    expect(contentType("blob.bin")).toBe("application/octet-stream");
  });
});

describe("readmeSummary", () => {
  it("reads the title and the status line without Markdown", () => {
    const readme = "# Mockup-uri — revizia 2\n\n- **Stare:** aprobată de Vlad ([PR](x)) `ok`\n";
    expect(readmeSummary(readme)).toEqual({
      title: "Mockup-uri — revizia 2",
      status: "aprobată de Vlad (PR) ok",
    });
  });
});

describe("scanArchive", () => {
  it("reads the real archive: every zone, newest revision first, with captures", async () => {
    const zones = await scanArchive(ARCHIVE);
    expect(zones.map((z) => z.id)).toEqual(ZONES.map((z) => z.id));
    const mockups = zones.find((z) => z.id === "mockups");
    const numbers = (mockups?.revisions ?? []).map((r) => Number(/^rev(\d+)-/.exec(r.folder)?.[1]));
    expect(numbers.length).toBeGreaterThan(1);
    expect(numbers).toEqual([...numbers].sort((a, b) => b - a));
    expect(mockups?.revisions[0]?.captures.length).toBeGreaterThan(0);
  });

  it("returns empty zones when the archive is missing", async () => {
    const zones = await scanArchive(join(tmpdir(), "nu-exista-arhiva"));
    expect(zones.every((z) => z.revisions.length === 0)).toBe(true);
  });
});

describe("renderGallery", () => {
  it("escapes text and links captures to their pages", async () => {
    const html = renderGallery(
      [
        {
          id: "mockups",
          title: "Mockup <ecrane>",
          blurb: "x",
          revisions: [
            {
              zone: "mockups",
              folder: "rev1-2026-12-11",
              title: "Revizia 1",
              status: "aprobată",
              captures: ["Main.png"],
              pages: ["Main.dc.html"],
            },
          ],
        },
      ],
      { commit: "abc1234" },
    );
    expect(html).toContain("Mockup &lt;ecrane&gt;");
    expect(html).toContain('src="/design/mockups/rev1-2026-12-11/captures/Main.png"');
    expect(html).toContain('href="/design/mockups/rev1-2026-12-11/Main.dc.html"');
    expect(html).toContain("versiunea abc1234");
    expect(escapeHtml(`"'&`)).toBe("&quot;&#39;&amp;");
  });
});

describe("createApp", () => {
  it("serves the gallery, archive files, health and 404s", async () => {
    const root = await mkdtemp(join(tmpdir(), "arhiva-"));
    await mkdir(join(root, "mockups", "rev1-2026-12-11", "captures"), { recursive: true });
    await writeFile(join(root, "mockups", "rev1-2026-12-11", "README.md"), "# Revizia 1\n");
    await writeFile(join(root, "mockups", "rev1-2026-12-11", "captures", "Main.png"), "png");
    const app = await createApp({ archiveRoot: root, env: {} });

    const home = await app("GET", "/");
    expect(home.status).toBe(200);
    expect(String(home.body)).toContain("galeria de design");

    const png = await app("GET", "/design/mockups/rev1-2026-12-11/captures/Main.png");
    expect(png.status).toBe(200);
    expect(png.headers["content-type"]).toBe("image/png");

    expect((await app("GET", "/design/mockups/rev1-2026-12-11/lipsa.png")).status).toBe(404);
    expect((await app("GET", "/design/../package.json")).status).toBe(404);
    expect((await app("POST", "/")).status).toBe(405);
    expect((await app("GET", "/health")).status).toBe(200);
    expect((await app("GET", "/altceva")).status).toBe(404);
  });
});
