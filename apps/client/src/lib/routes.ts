/**
 * Screens by hash (`#/lobby`), so the server serves one page for every screen and the back button
 * works. The screens come from docs/screens/. A screen may carry one argument after its name:
 * the room code of an invitation (`#/lobby/KVRTM`).
 */
export const ROUTES = [
  "intrare",
  "clasa",
  "lobby",
  "pregatire",
  "lupta",
  "rezultat",
  "grimoar",
  "ui-lab",
  "scena-lab",
] as const;
export type Route = (typeof ROUTES)[number];

export interface RouteTarget {
  readonly route: Route;
  /** What follows the screen's name: `KVRTM` in `#/lobby/KVRTM`. */
  readonly param?: string;
}

const isRoute = (name: string): name is Route => (ROUTES as readonly string[]).includes(name);

/** The screen and its argument; an unknown screen falls back to the entry, without argument. */
export function routeFrom(hash: string): RouteTarget {
  const [name = "", param = ""] = hash.replace(/^#\/?/, "").split("/");
  if (!isRoute(name)) return { route: "intrare" };
  const decoded = safeDecode(param).trim();
  return decoded ? { route: name, param: decoded } : { route: name };
}

/** The hash of a screen: `#/lobby`, `#/lobby/KVRTM`. */
export function hashOf(route: Route, param?: string): string {
  return param ? `#/${route}/${encodeURIComponent(param)}` : `#/${route}`;
}

/** The invitation to a room, built from the page's own address: `<origin>/#/lobby/KVRTM`. */
export function inviteLink(location: Pick<Location, "origin" | "pathname">, code: string): string {
  return `${location.origin}${location.pathname}${hashOf("lobby", code)}`;
}

function safeDecode(text: string): string {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}
