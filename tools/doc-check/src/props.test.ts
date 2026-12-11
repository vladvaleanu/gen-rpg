import { existsSync, readdirSync, readFileSync } from "node:fs";
import { matchProp, PROP_IDS, type PropId, propCatalog, propDrawingPath } from "@arena/props";
import { FORM_IDS, type FormId, runeLabel } from "@arena/runes";
import { describe, expect, it } from "vitest";
import { listItems, section } from "./markdown";
import { baseDrawing, gradientsOf, PROP_PANEL_DIR, PROP_PANELS, propSvg } from "./props-svg";

/**
 * docs/DESIGN.md, "Recuzita", against packages/props, and the props catalog against its
 * drawings in apps/client/public/props, which must stay the approved rev3 panels' drawings.
 */

const ROOT = new URL("../../../", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, ROOT), "utf8");
const DOC = read("docs/DESIGN.md");
const PUBLIC = "apps/client/public/";

function formByLabel(label: string): FormId {
  const form = FORM_IDS.find((id) => runeLabel(id) === label);
  if (!form) throw new Error(`unknown spell form in the document: "${label}"`);
  return form;
}

/** The label the panels write next to the drawing: „Pizza”, „Pâine”. */
function panelLabel(id: PropId): string {
  const word = propCatalog[id].name.word;
  return word.charAt(0).toUpperCase() + word.slice(1);
}

describe("DESIGN.md › Recuzita: obiectele aruncate", () => {
  const firstSet =
    section(DOC, "Recuzita: obiectele aruncate").match(/^- \*\*Primul set:\*\* (.+)$/m)?.[1] ?? "";
  const [names = "", fits = ""] = firstSet.split(/\.\s+/);

  it("lists the first set of the props catalog, in order", () => {
    expect(listItems(names)).toEqual(PROP_IDS.map((id) => propCatalog[id].name.word));
  });

  it("fits the objects to the same spell forms as the catalog", () => {
    const parts = fits.match(/^Toate se potrivesc cu (\S+); (.+) se potrivesc și cu (\S+)/);
    expect(parts, fits).not.toBeNull();
    const [, all = "", heavy = "", more = ""] = parts ?? [];
    // „bolovanul, oala și butucul”: the catalog's own matching finds the objects.
    const heavyIds = listItems(heavy).map((words) => matchProp(words)?.id);
    expect(heavyIds).not.toContain(undefined);
    for (const id of PROP_IDS) {
      const expected = [formByLabel(all), ...(heavyIds.includes(id) ? [formByLabel(more)] : [])];
      expect(propCatalog[id].spellForms, id).toEqual(expected);
    }
  });
});

describe("Recuzita › the drawings", () => {
  const panels = PROP_PANELS.map((file) => read(`${PROP_PANEL_DIR}/${file}`));

  it("has a drawing for every object in the catalog, and no other", () => {
    for (const id of PROP_IDS) {
      expect(existsSync(new URL(PUBLIC + propDrawingPath(id), ROOT)), id).toBe(true);
    }
    expect(readdirSync(new URL(`${PUBLIC}props/`, ROOT)).sort()).toEqual(
      PROP_IDS.map((id) => propDrawingPath(id).replace(/^props\//, "")).sort(),
    );
  });

  it("keeps each drawing byte for byte as the approved rev3 panel draws it", () => {
    for (const id of PROP_IDS) {
      const fromPanel = panels.map((panel) => propSvg(panel, panelLabel(id))).find(Boolean);
      expect(fromPanel, `${id} is not in the rev3 panels`).toBeDefined();
      expect(
        read(PUBLIC + propDrawingPath(id)),
        `${id}: run pnpm --filter @arena/doc-check extract-props`,
      ).toBe(fromPanel);
    }
  });
});

describe("props-svg", () => {
  const panel = [
    '<defs><linearGradient id="gA" x1="0"><stop offset="0"></stop></linearGradient>',
    '<radialGradient id="gB"><stop offset="1"></stop></radialGradient></defs>',
    '<text x="48" y="212" font-size="18">Cană</text>',
    '<g transform="translate(317 244) rotate(0) scale(0.92) translate(-60 -60)">',
    '<path fill="url(#gA)"></path><g transform="rotate(4)"><path fill="url(#gB)"></path></g>',
    '<path fill="url(#gA)"></path></g><g></g>',
  ].join("");

  it("cuts the base drawing next to its label, nested groups included", () => {
    expect(baseDrawing(panel, "Cană")).toBe(
      '<path fill="url(#gA)"></path><g transform="rotate(4)"><path fill="url(#gB)"></path></g><path fill="url(#gA)"></path>',
    );
    expect(baseDrawing(panel, "Oală")).toBeUndefined();
    expect(propSvg(panel, "Oală")).toBeUndefined();
  });

  it("takes each gradient once, as the panel writes it", () => {
    const drawing = baseDrawing(panel, "Cană") ?? "";
    expect(gradientsOf(panel, drawing)).toEqual([
      '<linearGradient id="gA" x1="0"><stop offset="0"></stop></linearGradient>',
      '<radialGradient id="gB"><stop offset="1"></stop></radialGradient>',
    ]);
    expect(propSvg(panel, "Cană")).toContain(`<defs>\n${gradientsOf(panel, drawing).join("\n")}`);
  });

  it("fails loudly on a broken panel", () => {
    expect(() => gradientsOf(panel, '<path fill="url(#gC)"></path>')).toThrow(/#gC/);
    expect(() => baseDrawing(panel.replace("<g></g>", "").replace(/<\/g>$/, ""), "Cană")).toThrow(
      /never closed/,
    );
    expect(() =>
      baseDrawing(panel.replace("translate(317 244)", "translate(1 1)"), "Cană"),
    ).toThrow(/no base drawing/);
  });
});
