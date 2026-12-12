import type { ElementId } from "@arena/runes";
import { colors, elementPalettes } from "../theme/tokens";

/**
 * The element's three fixed tones (docs/DESIGN.md, "Culori"): the only colours an effect uses.
 * core = the hot centre, drawn additive; main = the body; deep = the outer plane and shadows.
 */
export interface Palette {
  readonly element: ElementId;
  readonly core: number;
  readonly main: number;
  readonly deep: number;
}

function hex(value: string): number {
  return Number.parseInt(value.slice(1), 16);
}

function build(element: ElementId): Palette {
  const tones = elementPalettes[element];
  return {
    element,
    core: hex(colors[tones.core]),
    main: hex(colors[tones.main]),
    deep: hex(colors[tones.deep]),
  };
}

export const PALETTES: Readonly<Record<ElementId, Palette>> = {
  fire: build("fire"),
  frost: build("frost"),
};

export function palette(element: ElementId): Palette {
  return PALETTES[element];
}

/** The three tones, for checks. */
export function tones(p: Palette): readonly number[] {
  return [p.core, p.main, p.deep];
}
