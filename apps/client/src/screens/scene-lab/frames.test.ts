import { describe, expect, it } from "vitest";
import { motion } from "../../theme/tokens";
import {
  flightFrame,
  flightPoint,
  impactFrame,
  LAB_FLIGHT_MS,
  mergeFrames,
  testFrame,
} from "./frames";

describe("scene lab frames", () => {
  const from = { x: 380, y: 250 };
  const to = { x: 960, y: 330 };

  it("flies the test spell from the weapon to the chest, its light on the ground under it", () => {
    expect(flightPoint(from, to, 0)).toEqual(from);
    expect(flightPoint(from, to, 1).x).toBeCloseTo(to.x);
    expect(flightPoint(from, to, 1).y).toBeCloseTo(to.y);
    expect(LAB_FLIGHT_MS).toBeGreaterThanOrEqual(motion.flightMs.min);
    expect(LAB_FLIGHT_MS).toBeLessThanOrEqual(motion.flightMs.max);
    const middle = flightFrame(from, to, "fire", LAB_FLIGHT_MS / 2);
    const core = middle.shapes.find((shape) => shape.kind === "circle");
    expect(middle.cue.groundLight?.x).toBe(core?.kind === "circle" ? core.x : Number.NaN);
    expect(middle.shapes.filter((shape) => shape.kind === "light")).toHaveLength(1);
  });

  it("holds the scene 60 ms at the impact and flashes the target", () => {
    expect(impactFrame(to, "frost", 0).cue.hitStop).toBe(true);
    expect(impactFrame(to, "frost", motion.hitStopMs).cue.hitStop).toBe(false);
    expect(impactFrame(to, "frost", 10).cue.flash?.side).toBe("target");
    const shake = impactFrame(to, "frost", 30).cue.shake;
    expect(Math.hypot(shake?.x ?? 0, shake?.y ?? 0)).toBeLessThanOrEqual(motion.screenShakePx.max);
    expect(impactFrame(to, "frost", 250).cue.shake).toEqual({ x: 0, y: 0 });
  });

  it("goes past the budget on purpose, and merges with a spell", () => {
    expect(testFrame(0).shapes).toHaveLength(320);
    expect(testFrame(0, 100).shapes.length).toBeGreaterThanOrEqual(40);
    const spell = flightFrame(from, to, "fire", 0);
    expect(mergeFrames(null, spell)).toBe(spell);
    expect(mergeFrames(spell, null)).toBe(spell);
    const both = mergeFrames(testFrame(0), spell);
    expect(both?.shapes).toHaveLength(320 + spell.shapes.length);
    expect(both?.cue.groundLight).toEqual(spell.cue.groundLight);
  });
});
