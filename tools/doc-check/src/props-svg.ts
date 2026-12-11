/**
 * The props' drawings (apps/client/public/props) are cut from the approved panels of the
 * visual explorations, rev3, "Recuzita · primul set", byte for byte: the base drawing of each
 * object (column "Desenul", no element) and the gradients it uses, in a 120 x 120 SVG.
 * Nothing is redrawn; only the <svg> wrapper is new.
 */

export const PROP_PANEL_DIR = "docs/design-archive/explorations/rev3-2026-12-11";
export const PROP_PANELS = ["Recuzita-set-1.dc.html", "Recuzita-set-2.dc.html"] as const;

/** The markup inside the element whose opening tag ends at `from`, nested same tags included. */
function innerOf(markup: string, from: number, tag: string): string {
  const tags = new RegExp(`<(/?)${tag}[\\s>]`, "g");
  tags.lastIndex = from;
  let depth = 1;
  for (let found = tags.exec(markup); found !== null; found = tags.exec(markup)) {
    depth += found[1] === "/" ? -1 : 1;
    if (depth === 0) return markup.slice(from, found.index);
  }
  throw new Error(`<${tag}> opened at ${from} is never closed`);
}

/**
 * The base drawing of the object labelled `label` („Pizza”), or undefined if the panel does not
 * show it. The panel writes the label at (48, y) and the drawing's cell 32 px lower.
 */
export function baseDrawing(panel: string, label: string): string | undefined {
  const y = panel.match(new RegExp(`<text x="48" y="(\\d+)"[^>]*>${label}</text>`))?.[1];
  if (y === undefined) return undefined;
  const open = `<g transform="translate(317 ${Number(y) + 32}) rotate(0) scale(0.92) translate(-60 -60)">`;
  const start = panel.indexOf(open);
  if (start === -1) throw new Error(`no base drawing next to the label "${label}"`);
  return innerOf(panel, start + open.length, "g");
}

/** The gradient definitions a drawing refers to, as the panel writes them, in order of use. */
export function gradientsOf(panel: string, drawing: string): string[] {
  const ids = new Set([...drawing.matchAll(/url\(#([\w-]+)\)/g)].map((found) => found[1]));
  return [...ids].map((id) => {
    const definition = panel.match(
      new RegExp(`<(linearGradient|radialGradient) id="${id}"[\\s\\S]*?</\\1>`),
    )?.[0];
    if (definition === undefined) throw new Error(`the panel does not define #${id}`);
    return definition;
  });
}

/** The standalone SVG for the object labelled `label`, or undefined if the panel lacks it. */
export function propSvg(panel: string, label: string): string | undefined {
  const drawing = baseDrawing(panel, label);
  if (drawing === undefined) return undefined;
  const defs = gradientsOf(panel, drawing).join("\n");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><defs>\n${defs}\n</defs>${drawing}</svg>\n`;
}
