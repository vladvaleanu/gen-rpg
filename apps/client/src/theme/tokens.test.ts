import { describe, expect, it } from "vitest";
import {
  contrastRatio,
  MIN_NON_TEXT_CONTRAST,
  MIN_TEXT_CONTRAST,
  parseHex,
  relativeLuminance,
} from "./contrast";
import {
  COLOR_TOKENS,
  type ColorToken,
  colors,
  cssVar,
  DECORATIVE_ONLY,
  elementPalettes,
  fills,
  NON_TEXT_PAIRS,
  radii,
  roles,
  sizes,
  space,
  TEXT_PAIRS,
  typeScale,
} from "./tokens";

const ratio = (fg: ColorToken, bg: ColorToken) => contrastRatio(colors[fg], colors[bg]);
const label = (fg: ColorToken, bg: ColorToken) => `${fg} on ${bg}: ${ratio(fg, bg).toFixed(2)}:1`;

describe("contrast helpers", () => {
  it("parses long and short hex", () => {
    expect(parseHex("#0B0A10")).toEqual([11, 10, 16]);
    expect(parseHex("#fff")).toEqual([255, 255, 255]);
    expect(() => parseHex("red")).toThrow();
    expect(() => parseHex("#12345")).toThrow();
  });

  it("matches the WCAG reference values", () => {
    expect(relativeLuminance("#000000")).toBe(0);
    expect(relativeLuminance("#FFFFFF")).toBe(1);
    expect(contrastRatio("#000000", "#FFFFFF")).toBe(21);
    expect(contrastRatio("#FFFFFF", "#000000")).toBe(21);
    expect(contrastRatio("#777777", "#FFFFFF")).toBeCloseTo(4.48, 2);
  });
});

describe("colors (docs/DESIGN.md, Culori)", () => {
  it("are 18 hex values, uppercase like the document", () => {
    expect(COLOR_TOKENS).toHaveLength(18);
    for (const token of COLOR_TOKENS) expect(colors[token]).toMatch(/^#[0-9A-F]{6}$/);
  });

  it("name CSS custom properties after the tokens", () => {
    expect(cssVar("panel-raised")).toBe("var(--panel-raised)");
  });

  it("keep every role, palette and fill pointing at a real token", () => {
    const refs: string[] = [
      ...Object.values(roles),
      ...Object.values(elementPalettes).flatMap((p) => Object.values(p)),
      ...Object.values(fills).flatMap((f) => Object.values(f)),
    ];
    for (const ref of refs) expect(COLOR_TOKENS).toContain(ref);
  });
});

describe("text pairs: at least 4.5:1 (docs/DESIGN.md, Principii UX)", () => {
  it.each(TEXT_PAIRS.map((p) => [label(p.fg, p.bg), p] as const))("%s", (_name, pair) => {
    expect(ratio(pair.fg, pair.bg)).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST);
  });

  it("include the ink of every filled action", () => {
    for (const { fill, ink } of Object.values(fills)) {
      expect(TEXT_PAIRS.some((p) => p.fg === ink && p.bg === fill)).toBe(true);
    }
  });

  it("never use a decorative line as text", () => {
    for (const pair of TEXT_PAIRS) expect(DECORATIVE_ONLY[pair.fg]).toBeUndefined();
  });

  it("leave out the tokens that fail as text on the panels", () => {
    // hp is a bar fill; frost-deep is a shadow tone. Neither reaches 4.5:1 on a panel.
    for (const fg of ["hp", "frost-deep", "border", "border-strong"] as const) {
      expect(ratio(fg, "panel")).toBeLessThan(MIN_TEXT_CONTRAST);
      expect(TEXT_PAIRS.some((p) => p.fg === fg)).toBe(false);
    }
  });
});

describe("non-text marks: at least 3:1 (WCAG 1.4.11)", () => {
  it.each(NON_TEXT_PAIRS.map((p) => [label(p.fg, p.bg), p] as const))("%s", (_name, pair) => {
    expect(ratio(pair.fg, pair.bg)).toBeGreaterThanOrEqual(MIN_NON_TEXT_CONTRAST);
  });
});

describe("coverage of the palette", () => {
  it("vets every color: in a checked pair, or declared decorative", () => {
    const used = new Set<ColorToken>(
      [...TEXT_PAIRS, ...NON_TEXT_PAIRS].flatMap((p) => [p.fg, p.bg]),
    );
    for (const token of COLOR_TOKENS) {
      expect(used.has(token) || DECORATIVE_ONLY[token] !== undefined, token).toBe(true);
    }
  });
});

describe("scales (docs/DESIGN.md, Reguli de compoziție)", () => {
  it("keep chips and buttons at 6–10 px and panels at 10–16 px", () => {
    expect(radii.sm).toBeGreaterThanOrEqual(6);
    expect(radii.md).toBeLessThanOrEqual(10);
    expect(radii.lg).toBeGreaterThanOrEqual(10);
    expect(radii.xl).toBeLessThanOrEqual(16);
  });

  it("make controls at least 44 px tall", () => {
    expect(sizes.control).toBeGreaterThanOrEqual(44);
    expect(sizes.controlLarge).toBeGreaterThan(sizes.control);
    expect(sizes.slot).toBeGreaterThanOrEqual(44);
  });

  it("keep spacing on the 4 px grid and text at 12 px or more", () => {
    for (const value of Object.values(space)) expect(value % 4).toBe(0);
    for (const style of Object.values(typeScale)) expect(style.size).toBeGreaterThanOrEqual(12);
  });
});
