import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { PROP_IDS, propCatalog, propDrawingPath } from "@arena/props";
import { PROP_PANEL_DIR, PROP_PANELS, propSvg } from "./props-svg";

/**
 * Writes apps/client/public/props/<drawing>.svg for every object in the props catalog, cut from
 * the approved rev3 panels. Run with `pnpm --filter @arena/doc-check extract-props`; the
 * doc-check test fails when a file and its panel differ.
 */

const root = new URL("../../../", import.meta.url);
const panels = PROP_PANELS.map((file) =>
  readFileSync(new URL(`${PROP_PANEL_DIR}/${file}`, root), "utf8"),
);
mkdirSync(new URL("apps/client/public/props/", root), { recursive: true });

for (const id of PROP_IDS) {
  const word = propCatalog[id].name.word;
  const label = word.charAt(0).toUpperCase() + word.slice(1);
  const svg = panels.map((panel) => propSvg(panel, label)).find((found) => found !== undefined);
  if (svg === undefined) throw new Error(`no panel draws "${label}"`);
  writeFileSync(new URL(`apps/client/public/${propDrawingPath(id)}`, root), svg);
  console.log(`${propDrawingPath(id)}: ${svg.length} bytes`);
}
