import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { colors } from "../theme/tokens";
import type { Frame } from "./display-list";
import { cubicBezier, flamePoints, flightEase } from "./draw";
import { PALETTES, palette } from "./palette";
import { mixSeed, rng, spellSeed } from "./random";
import { frameToSvg, shapeToSvg } from "./svg";

/** The library's foundations: seeded randomness, the palettes, the easing, the SVG preview. */

describe("seeded randomness", () => {
  it("repeats the same sequence for the same seed, another for another seed", () => {
    const draw = (seed: number) => {
      const r = rng(seed);
      return Array.from({ length: 8 }, () => r.next());
    };
    expect(draw(42)).toEqual(draw(42));
    expect(draw(42)).not.toEqual(draw(43));
  });

  it("stays inside its ranges", () => {
    const r = rng(7);
    for (let i = 0; i < 2000; i++) {
      const x = r.next();
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
      const v = r.range(-3, 5);
      expect(v).toBeGreaterThanOrEqual(-3);
      expect(v).toBeLessThan(5);
      const n = r.int(4, 6);
      expect([4, 5, 6]).toContain(n);
      expect([-1, 1]).toContain(r.sign());
    }
  });

  it("gives each part of an effect its own seed", () => {
    const seeds = new Set(["a", "b", "c", 1, 2, 3].map((salt) => mixSeed(99, salt)));
    expect(seeds.size).toBe(6);
    expect(mixSeed(99, "a")).toBe(mixSeed(99, "a"));
    expect(mixSeed(99, "a")).not.toBe(mixSeed(100, "a"));
  });

  it("derives a spell's visual seed from its stored seed only", () => {
    expect(spellSeed({ seed: "ashMage:fireball" })).toBe(spellSeed({ seed: "ashMage:fireball" }));
    expect(spellSeed({ seed: "ashMage:fireball" })).not.toBe(
      spellSeed({ seed: "ashMage:slowFlame" }),
    );
  });

  it("uses no clock and no Math.random anywhere in the library", () => {
    const dir = fileURLToPath(new URL(".", import.meta.url));
    const sources = readdirSync(dir).filter(
      (name) => name.endsWith(".ts") && !name.endsWith(".test.ts"),
    );
    expect(sources.length).toBeGreaterThan(8);
    for (const name of sources) {
      // Code only: the comments may say what is not allowed.
      const text = readFileSync(`${dir}/${name}`, "utf8")
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/\/\/.*$/gm, "");
      expect(text, name).not.toMatch(/Math\.random|Date\.now|performance\.now|new Date\(/);
    }
  });
});

describe("palettes", () => {
  it("are the element's three tones from the design tokens, nothing else", () => {
    const hex = (token: keyof typeof colors) => Number.parseInt(colors[token].slice(1), 16);
    expect(PALETTES.fire).toEqual({
      element: "fire",
      core: hex("fire-core"),
      main: hex("fire"),
      deep: hex("fire-deep"),
    });
    expect(palette("frost")).toEqual({
      element: "frost",
      core: hex("frost-core"),
      main: hex("frost"),
      deep: hex("frost-deep"),
    });
  });
});

describe("drawing helpers", () => {
  it("follows the design system's flight curve, exact at both ends", () => {
    expect(flightEase(0)).toBe(0);
    expect(flightEase(1)).toBe(1);
    expect(flightEase(0.5)).toBeGreaterThan(0.5);
    const linear = cubicBezier(0, 0, 1, 1);
    expect(linear(0.3)).toBeCloseTo(0.3, 5);
  });

  it("draws a flame as a closed outline from its base to its tip", () => {
    const points = flamePoints(100, 200, 40, 0);
    expect(points.length % 2).toBe(0);
    const ys = points.filter((_, i) => i % 2 === 1);
    expect(Math.min(...ys)).toBeCloseTo(160, 6);
    expect(Math.max(...ys)).toBe(200);
  });
});

describe("SVG preview", () => {
  const frame: Frame = {
    shapes: [
      {
        kind: "circle",
        x: 10,
        y: 20,
        radius: 5,
        fill: { color: 0xff9a4d, alpha: 1, blend: "add" },
      },
      {
        kind: "polygon",
        points: [0, 0, 10, 0, 5, 8],
        fill: { color: 0x2e5a7a, alpha: 0.5, blend: "normal" },
        stroke: { color: 0x7cc8ff, alpha: 1, blend: "normal", width: 2 },
      },
      {
        kind: "polyline",
        points: [0, 0, 4, 4],
        stroke: { color: 0xe3f4ff, alpha: 0.8, blend: "add", width: 1.5 },
      },
      { kind: "light", x: 3, y: 4, radius: 60, color: 0xff9a4d, alpha: 0.7 },
    ],
    cue: { shake: { x: 2, y: -1 }, groundLight: { x: 640, color: 0xff7a3d, alpha: 0.5 } },
  };

  it("writes every kind of shape, the lights through one gradient per colour", () => {
    const svg = frameToSvg(frame, {
      groundY: 500,
      background: 0x0e0c16,
      view: { x: 100, y: 50, width: 640, height: 360 },
    });
    expect(svg).toContain('viewBox="100 50 640 360"');
    expect(svg).toContain('<circle cx="10" cy="20" r="5" fill="#ff9a4d"');
    expect(svg).toContain('<polygon points="0,0 10,0 5,8"');
    expect(svg).toContain("<polyline");
    expect(svg).toContain("url(#light-ff9a4d)");
    expect(svg).toContain("url(#light-ff7a3d)");
    expect(svg).toContain('transform="translate(2 -1)"');
    expect(svg).toContain('fill="#0e0c16"');
    expect(svg.match(/<radialGradient/g)).toHaveLength(2);
    expect(
      shapeToSvg({
        kind: "polyline",
        points: [1, 2, 3, 4],
        stroke: { color: 1, alpha: 1, blend: "normal", width: 1 },
      }),
    ).toContain('fill="none"');
  });
});
