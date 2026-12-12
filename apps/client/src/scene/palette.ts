import { type ColorToken, colors, type ElementId, elementPalettes } from "../theme/tokens";

/**
 * The scene's colours, read from the design tokens (apps/client/src/theme/tokens.ts) as the numbers
 * PixiJS takes. No colour of the scene is written anywhere else.
 */

/** A token as 0xRRGGBB. */
export function tone(token: ColorToken): number {
  return Number.parseInt(colors[token].slice(1), 16);
}

/** One tone of an element's palette: core, main or deep. */
export function elementTone(element: ElementId, part: "core" | "main" | "deep"): number {
  return tone(elementPalettes[element][part]);
}

/** Between two colours by `t`, channel by channel: the flash going from core to main. */
export function mixColor(a: number, b: number, t: number): number {
  const channel = (shift: number) => {
    const from = (a >> shift) & 0xff;
    const to = (b >> shift) & 0xff;
    return Math.round(from + (to - from) * t) << shift;
  };
  return channel(16) | channel(8) | channel(0);
}
