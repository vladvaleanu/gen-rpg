import { readdir, readFile } from "node:fs/promises";
import { extname, join, relative, resolve, sep } from "node:path";

/**
 * Reads docs/design-archive (docs/design-archive/README.md has the rules) for the design gallery:
 * zones, their revisions, the captures and the pages of each revision.
 */

export interface ArchiveZoneInfo {
  readonly id: string;
  readonly title: string;
  readonly blurb: string;
}

/** The zones shown in the gallery, in this order. */
export const ZONES: readonly ArchiveZoneInfo[] = [
  {
    id: "mockups",
    title: "Mockup-urile ecranelor",
    blurb: "Ecranele prototipului, de la intrare la rezultat.",
  },
  {
    id: "design-system",
    title: "Design system",
    blurb: "Fundațiile, mișcarea și componentele din care se construiesc ecranele.",
  },
  {
    id: "explorations",
    title: "Explorări vizuale",
    blurb: "Personaje, creaturi, efecte, animații, atacuri, obiecte și arena, în trei direcții.",
  },
  {
    id: "proposals",
    title: "Propuneri din genul arenei",
    blurb: "Publicul, favoarea, crainicul, animația cut-out, modul local.",
  },
];

export interface ArchiveRevision {
  readonly zone: string;
  /** Folder name, e.g. "rev2-2026-12-11". */
  readonly folder: string;
  readonly title: string;
  readonly status: string;
  /** Capture file names, e.g. "Main.png". */
  readonly captures: readonly string[];
  /** HTML pages, as paths relative to the revision folder. */
  readonly pages: readonly string[];
}

export interface ArchiveZone extends ArchiveZoneInfo {
  /** Newest first. */
  readonly revisions: readonly ArchiveRevision[];
}

const REVISION_FOLDER = /^rev(\d+)-\d{4}-\d{2}-\d{2}$/;

/** Removes Markdown emphasis and links from one line of a README. */
function plain(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*`]/g, "")
    .trim();
}

/** Title (first heading) and status (the „Stare” line) of a revision README. */
export function readmeSummary(readme: string): { title: string; status: string } {
  const title = readme.match(/^#\s+(.+)$/m)?.[1] ?? "";
  const status = readme.match(/^- \*\*Stare:\*\*\s*(.+)$/m)?.[1] ?? "";
  return { title: plain(title), status: plain(status) };
}

async function listFiles(dir: string, base = dir): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) return listFiles(full, base);
      return [relative(base, full).split(sep).join("/")];
    }),
  );
  return nested.flat().sort();
}

async function readRevision(root: string, zone: string, folder: string): Promise<ArchiveRevision> {
  const dir = join(root, zone, folder);
  const files = await listFiles(dir);
  let readme = "";
  try {
    readme = await readFile(join(dir, "README.md"), "utf8");
  } catch {
    // A revision without README still shows its captures.
  }
  const { title, status } = readmeSummary(readme);
  return {
    zone,
    folder,
    title: title || folder,
    status,
    captures: files
      .filter((f) => f.startsWith("captures/") && f.endsWith(".png"))
      .map((f) => f.slice(9)),
    pages: files.filter((f) => f.endsWith(".html")),
  };
}

/** Every zone of the gallery with its revisions, newest first. Missing zones come back empty. */
export async function scanArchive(root: string): Promise<ArchiveZone[]> {
  return Promise.all(
    ZONES.map(async (zone) => {
      let folders: string[] = [];
      try {
        const entries = await readdir(join(root, zone.id), { withFileTypes: true });
        folders = entries
          .filter((e) => e.isDirectory() && REVISION_FOLDER.test(e.name))
          .map((e) => e.name);
      } catch {
        folders = [];
      }
      const number = (name: string) => Number(REVISION_FOLDER.exec(name)?.[1] ?? 0);
      folders.sort((a, b) => number(b) - number(a));
      const revisions = await Promise.all(folders.map((f) => readRevision(root, zone.id, f)));
      return { ...zone, revisions };
    }),
  );
}

/**
 * Maps a URL path under /design/ to a file inside the archive, or null when it would leave the
 * archive (`..`, encoded or not), is malformed, or names a folder.
 */
export function resolveArchiveFile(root: string, urlPath: string): string | null {
  const prefix = "/design/";
  if (!urlPath.startsWith(prefix)) return null;
  let decoded: string;
  try {
    decoded = decodeURIComponent(urlPath.slice(prefix.length).split("?")[0] ?? "");
  } catch {
    return null;
  }
  if (decoded.length === 0 || decoded.includes("\0") || decoded.endsWith("/")) return null;
  const base = resolve(root);
  const target = resolve(base, decoded);
  return target.startsWith(base + sep) ? target : null;
}

const CONTENT_TYPES: Readonly<Record<string, string>> = {
  ".png": "image/png",
  ".html": "text/html; charset=utf-8",
  ".md": "text/plain; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".js": "text/javascript; charset=utf-8",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
};

export function contentType(path: string): string {
  return CONTENT_TYPES[extname(path).toLowerCase()] ?? "application/octet-stream";
}
