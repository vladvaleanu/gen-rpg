import { IMPACTS, MOTIONS, SHAPES } from "@arena/runes";
import { describe, expect, it } from "vitest";
import { pulseWaitPieces, type SpellLike } from "./compose";
import {
  burnPieces,
  DODGE_MS,
  dodgeFighterAlpha,
  dodgePieces,
  type Fighter,
  launchPieces,
  PIERCE_MS,
  piercePieces,
  SHIELD_BREAK_MS,
  shieldBreakPieces,
  shieldPieces,
  slowPieces,
} from "./derived";
import type { Piece } from "./draw";
import { IMPACT_LAYERS, IMPACT_MS, poolPieces } from "./impacts";
import { DELAYED_PHASES, delayedApex, extendTrack, motionPose, motionTrack } from "./motions";
import { PALETTES, type Palette, tones } from "./palette";
import type { Seed } from "./random";
import { SHAPE_LAYERS } from "./shapes";
import { PATH, shapeProblems, shapesOf } from "./test-support";

/**
 * Every layer of the library, as a pure function `(params, seed, t)`: the same input draws the
 * same thing, another seed draws something else within the same limits, and every number is
 * finite. (docs/DESIGN.md, "VFX procedural"; issue #27: "fiecare strat are test de determinism".)
 */

const fire = PALETTES.fire;
const frost = PALETTES.frost;
const target: Fighter = { x: PATH.to.x, y: PATH.to.y, groundY: PATH.groundY };
const caster: Fighter = { x: 340, y: 420, groundY: PATH.groundY };
const SEEDS: readonly Seed[] = [1, 2, 3, 0xdeadbeef, 123456789, 42];
const FAR = 10_000_000;

interface LayerCase {
  readonly name: string;
  readonly draw: (seed: Seed, t: number) => readonly Piece[];
  readonly times: readonly number[];
  readonly colors: readonly number[];
  /** The most pieces it may draw at once. */
  readonly max: number;
}

const flight = motionTrack("arc", { path: PATH, durationMs: 520 }, 99);

const cases: LayerCase[] = [
  ...SHAPES.map((shape, i) => {
    const palette: Palette = i % 2 === 0 ? fire : frost;
    return {
      name: `shape ${shape}`,
      draw: (seed: Seed, t: number) =>
        SHAPE_LAYERS[shape]({ palette, track: flight, arriveMs: 520 }, seed, t),
      times: [0, 40, 130, 260, 400, 520],
      colors: tones(palette),
      max: 40,
    };
  }),
  ...IMPACTS.map((impact, i) => {
    const palette: Palette = i % 2 === 0 ? fire : frost;
    return {
      name: `impact ${impact}`,
      draw: (seed: Seed, t: number) =>
        IMPACT_LAYERS[impact]({ palette, at: PATH.to, groundY: PATH.groundY, angle: 0.2 }, seed, t),
      times: [0, 30, 90, 160, 240, IMPACT_MS],
      colors: tones(palette),
      max: 50,
    };
  }),
  {
    name: "launch",
    draw: (seed, t) => launchPieces({ palette: fire, at: PATH.from, durationMs: 220 }, seed, t),
    times: [0, 60, 150, 220],
    colors: tones(fire),
    max: 12,
  },
  {
    name: "pool (Bazin)",
    draw: (seed, t) => poolPieces({ palette: fire, x: target.x, groundY: target.groundY }, seed, t),
    times: [0, 100, 260, 900, 4321, FAR],
    colors: tones(fire),
    max: 16,
  },
  ...(["fire", "frost"] as const).flatMap((element) =>
    (["full", "light"] as const).flatMap((strength) =>
      [false, true].map((ring) => ({
        name: `shield ${element} ${strength}${ring ? " with ring" : ""} (Scut, Orbită)`,
        draw: (seed: Seed, t: number) =>
          shieldPieces({ palette: PALETTES[element], fighter: caster, strength, ring }, seed, t),
        times: [0, 80, 220, 700, 1650, FAR],
        colors: tones(PALETTES[element]),
        max: 24,
      })),
    ),
  ),
  ...(["fire", "frost"] as const).map((element) => ({
    name: `shield break ${element}`,
    draw: (seed: Seed, t: number) =>
      shieldBreakPieces({ palette: PALETTES[element], fighter: target }, seed, t),
    times: [0, 50, 160, SHIELD_BREAK_MS],
    colors: tones(PALETTES[element]),
    max: 16,
  })),
  {
    name: "dodge (Eschivă)",
    draw: (seed, t) => dodgePieces({ palette: frost, fighter: caster, away: -1 }, seed, t),
    times: [0, 120, 270, 330, 450, DODGE_MS - 20],
    colors: tones(frost),
    max: 26,
  },
  {
    name: "burn (Arsură)",
    draw: (seed, t) => burnPieces({ palette: fire, fighter: target }, seed, t),
    times: [0, 90, 400, 1300, FAR],
    colors: tones(fire),
    max: 12,
  },
  {
    name: "slow (Încetinire)",
    draw: (seed, t) => slowPieces({ palette: frost, fighter: target }, seed, t),
    times: [0, 90, 400, 1300, FAR],
    colors: tones(frost),
    max: 12,
  },
  {
    name: "pierce (Străpungere)",
    draw: (seed, t) =>
      piercePieces(
        { palette: frost, from: PATH.from, to: PATH.to, groundY: PATH.groundY },
        seed,
        t,
      ),
    times: [0, 60, 130, PIERCE_MS],
    colors: tones(frost),
    max: 8,
  },
  {
    name: "pierce through a shield",
    draw: (seed, t) =>
      piercePieces(
        { palette: frost, from: PATH.from, to: PATH.to, groundY: PATH.groundY, shield: fire },
        seed,
        t,
      ),
    times: [0, 60, 130, PIERCE_MS],
    colors: [...tones(frost), ...tones(fire)],
    max: 16,
  },
  ...(["sphere", "column"] as const).map((shape) => {
    const spell: SpellLike = {
      form: "pulse",
      element: "fire",
      effects: [],
      visual: { shape, motion: "delayed", impact: "shockwave" },
      seed: "pulse",
    };
    return {
      name: `pulse waiting (${shape})`,
      draw: (seed: Seed, t: number) => pulseWaitPieces(spell, PATH, seed, t),
      times: [0, 250, 800, FAR],
      colors: tones(fire),
      max: 30,
    };
  }),
];

describe.each(cases)("layer: $name", ({ draw, times, colors, max }) => {
  it("draws the same thing for the same (params, seed, t)", () => {
    for (const seed of SEEDS) {
      for (const t of times) expect(draw(seed, t)).toEqual(draw(seed, t));
    }
  });

  it("draws something else for another seed, within the same limits", () => {
    const base = times.map((t) => draw(SEEDS[0] ?? 1, t));
    const differs = SEEDS.slice(1).some((seed) =>
      times.some((t, i) => JSON.stringify(draw(seed, t)) !== JSON.stringify(base[i])),
    );
    expect(differs).toBe(true);
    for (const seed of SEEDS) {
      for (const t of times) {
        const pieces = draw(seed, t);
        expect(pieces.length).toBeLessThanOrEqual(max);
        expect(shapeProblems(shapesOf(pieces), colors)).toEqual([]);
      }
    }
  });

  it("draws something while it is on, and nothing before it starts", () => {
    expect(draw(1, -1)).toEqual([]);
    expect(times.some((t) => draw(1, t).length > 0)).toBe(true);
  });
});

describe("impacts last motion.impactMs", () => {
  it.each(IMPACTS)("%s draws nothing after 300 ms", (impact) => {
    const params = { palette: fire, at: PATH.to, groundY: PATH.groundY, angle: 0 };
    expect(IMPACT_LAYERS[impact](params, 1, IMPACT_MS + 1)).toEqual([]);
    expect(IMPACT_LAYERS[impact](params, 1, IMPACT_MS / 2).length).toBeGreaterThan(0);
  });
});

describe("motions", () => {
  const params = { path: PATH, durationMs: 560 };

  it.each(MOTIONS)("%s goes from the launch point to the landing point", (motion) => {
    for (const seed of SEEDS) {
      const start = motionPose(motion, params, seed, 0);
      const end = motionPose(motion, params, seed, 560);
      expect(start.x).toBeCloseTo(PATH.from.x, 6);
      expect(start.y).toBeCloseTo(PATH.from.y, 6);
      expect(end.x).toBeCloseTo(PATH.to.x, 6);
      expect(end.y).toBeCloseTo(PATH.to.y, 6);
      // Clamped to the flight on both sides.
      expect(motionPose(motion, params, seed, -50)).toEqual(start);
      expect(motionPose(motion, params, seed, 9999)).toEqual(end);
    }
  });

  it.each(MOTIONS)("%s is deterministic, seeded and finite", (motion) => {
    const sample = (seed: Seed) =>
      [0, 70, 140, 200, 280, 350, 420, 500, 560].map((t) => motionPose(motion, params, seed, t));
    for (const seed of SEEDS) {
      expect(sample(seed)).toEqual(sample(seed));
      for (const pose of sample(seed)) {
        expect([pose.x, pose.y, pose.angle].every(Number.isFinite)).toBe(true);
        expect(pose.x).toBeGreaterThan(-200);
        expect(pose.x).toBeLessThan(1480);
        expect(pose.y).toBeGreaterThan(0);
        expect(pose.y).toBeLessThan(720);
      }
    }
    const base = JSON.stringify(sample(1));
    expect(SEEDS.slice(1).some((seed) => JSON.stringify(sample(seed)) !== base)).toBe(true);
  });

  it("works the other way round, and on a path of zero length", () => {
    const back = { path: { ...PATH, from: PATH.to, to: PATH.from }, durationMs: 500 };
    for (const motion of MOTIONS) {
      expect(motionPose(motion, back, 3, 500).x).toBeCloseTo(PATH.from.x, 6);
      const still = { path: { ...PATH, to: PATH.from }, durationMs: 500 };
      const pose = motionPose(motion, still, 3, 250);
      expect([pose.x, pose.y, pose.angle].every(Number.isFinite)).toBe(true);
    }
  });

  it("a Puls rises over its caster, hangs pointing down, then falls on the target", () => {
    const apex = delayedApex(PATH, 5);
    expect(apex.y).toBeLessThan(PATH.from.y - 150);
    expect(Math.abs(apex.x - PATH.from.x)).toBeLessThan(60);
    const hang = motionPose(
      "delayed",
      params,
      5,
      560 * ((DELAYED_PHASES.rise + DELAYED_PHASES.hold) / 2),
    );
    expect(hang.angle).toBeCloseTo(Math.PI / 2, 6);
    expect(hang.y).toBeLessThan(apex.y + 1);
    const landing = motionPose("delayed", params, 5, 555);
    expect(landing.angle).toBeGreaterThan(Math.PI / 4);
  });

  it("an extended track keeps going past the landing point", () => {
    const track = extendTrack(motionTrack("fastStraight", params, 1), 560);
    const end = track(560);
    const later = track(660);
    expect(later.x).toBeGreaterThan(end.x + 40);
    expect(later.angle).toBe(end.angle);
    expect(track(300)).toEqual(motionTrack("fastStraight", params, 1)(300));
    const fall = extendTrack(motionTrack("delayed", params, 1), 560, PATH.groundY);
    expect(fall(2000).y).toBe(PATH.groundY);
  });
});

describe("dodgeFighterAlpha", () => {
  it("fades the fighter out and back in within the dodge", () => {
    expect(dodgeFighterAlpha(-5)).toBe(1);
    expect(dodgeFighterAlpha(DODGE_MS / 2)).toBeLessThan(0.2);
    expect(dodgeFighterAlpha(DODGE_MS)).toBe(1);
    for (let t = 0; t <= DODGE_MS; t += 20) {
      const alpha = dodgeFighterAlpha(t);
      expect(alpha).toBeGreaterThanOrEqual(0.1 - 1e-9);
      expect(alpha).toBeLessThanOrEqual(1);
    }
  });
});
