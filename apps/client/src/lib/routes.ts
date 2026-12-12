/**
 * Screens by hash (`#/lobby`), so the server serves one page for every screen and the back button
 * works. The screens come from docs/screens/.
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
] as const;
export type Route = (typeof ROUTES)[number];

export function routeFrom(hash: string): Route {
  const name = hash.replace(/^#\/?/, "").split("/")[0] ?? "";
  return (ROUTES as readonly string[]).includes(name) ? (name as Route) : "intrare";
}
