import type { ElementId } from "@arena/runes";
import { clamp01, ease, lerp } from "../../scene/easing";
import { GROUND_Y } from "../../scene/layout";
import { elementTone } from "../../scene/palette";
import { motion } from "../../theme/tokens";
import type { Frame, Point, Shape } from "../../vfx/display-list";

/**
 * Test frames for /scena-lab: a plain spell in flight and its impact, and a dense display list for
 * the budget. They only exercise the scene's contract (src/vfx/display-list.ts); the real effects are
 * the VFX library's (PR 7.2). Pure functions of time, so the lab is the same at every run.
 */

/** The flight in the lab: inside motion.flightMs (400–700 ms). */
export const LAB_FLIGHT_MS = 600;

const palette = (element: ElementId) => ({
  core: elementTone(element, "core"),
  main: elementTone(element, "main"),
  deep: elementTone(element, "deep"),
});

/** Where the test spell is, `p` of the way (0–1) along a low arc from `from` to `to`. */
export function flightPoint(from: Point, to: Point, p: number): Point {
  const e = ease.flight(clamp01(p));
  return { x: lerp(from.x, to.x, e), y: lerp(from.y, to.y, e) - Math.sin(Math.PI * e) * 36 };
}

/**
 * The test spell `t` ms into its flight: a glow, a short trail, a core; the light on the ground goes
 * under it (docs/design-system/visual-direction.md, "Pata de lumină").
 */
export function flightFrame(from: Point, to: Point, element: ElementId, t: number): Frame {
  const p = clamp01(t / LAB_FLIGHT_MS);
  const at = flightPoint(from, to, p);
  const c = palette(element);
  const trail: number[] = [];
  for (let step = 6; step >= 0; step--) {
    const back = flightPoint(from, to, Math.max(0, p - step * 0.025));
    trail.push(back.x, back.y);
  }
  const shapes: Shape[] = [
    { kind: "light", x: at.x, y: at.y, radius: 44, color: c.main, alpha: 0.9 },
    {
      kind: "polyline",
      points: trail,
      stroke: { color: c.deep, alpha: 0.55, blend: "add", width: 8 },
    },
    {
      kind: "circle",
      x: at.x,
      y: at.y,
      radius: 11,
      fill: { color: c.main, alpha: 1, blend: "normal" },
    },
    {
      kind: "circle",
      x: at.x + 1.5,
      y: at.y - 1,
      radius: 5,
      fill: { color: c.core, alpha: 1, blend: "normal" },
    },
  ];
  return { shapes, cue: { groundLight: { x: at.x, color: c.deep, alpha: 0.6 } } };
}

/** The impact, `t` ms after it: hit-stop, a short shake, the flash, a ring and a fading light. */
export function impactFrame(at: Point, element: ElementId, t: number): Frame {
  const p = clamp01(t / motion.impactMs);
  const fade = 1 - ease.exit(p);
  const c = palette(element);
  const shake = t < 200 ? motion.screenShakePx.max * (1 - t / 200) : 0;
  return {
    shapes: [
      { kind: "light", x: at.x, y: at.y, radius: 70 * (0.6 + 0.4 * p), color: c.main, alpha: fade },
      {
        kind: "circle",
        x: at.x,
        y: at.y,
        radius: 14 + 46 * ease.enter(p),
        stroke: { color: c.main, alpha: fade, blend: "add", width: 3 },
      },
    ],
    cue: {
      hitStop: t < motion.hitStopMs,
      shake: { x: Math.sin(t / 9) * shake, y: Math.cos(t / 13) * shake * 0.6 },
      flash: { side: "target", color: c.main, alpha: fade },
      groundLight: { x: at.x, color: c.deep, alpha: 0.6 * fade },
    },
  };
}

/**
 * A dense display list, past the budget on purpose: a slow ring of particles, shards, trails and
 * lights (`count` shapes in all). The scene draws the first 300.
 */
export function testFrame(t: number, count = 320): Frame {
  const fire = palette("fire");
  const frost = palette("frost");
  const shapes: Shape[] = [];
  const centre = { x: 640, y: 250 };
  for (let i = 0; i < 4; i++) {
    const angle = t / 1400 + (i * Math.PI) / 2;
    shapes.push({
      kind: "light",
      x: centre.x + Math.cos(angle) * 170,
      y: centre.y + Math.sin(angle) * 60,
      radius: 40,
      color: i % 2 ? frost.main : fire.main,
      alpha: 0.7,
    });
  }
  for (let i = 0; i < 8; i++) {
    const points: number[] = [];
    for (let k = 0; k < 6; k++) {
      const angle = t / 900 + i * 0.8 + k * 0.12;
      points.push(centre.x + Math.cos(angle) * (210 + i * 6), GROUND_Y - 60 + Math.sin(angle) * 40);
    }
    shapes.push({
      kind: "polyline",
      points,
      stroke: { color: i % 2 ? frost.main : fire.main, alpha: 0.6, blend: "add", width: 3 },
    });
  }
  for (let i = 0; i < 28; i++) {
    const angle = (i / 28) * Math.PI * 2 - t / 2200;
    const x = centre.x + Math.cos(angle) * 120;
    const y = centre.y + Math.sin(angle) * 120;
    const r = 9;
    shapes.push({
      kind: "polygon",
      points: [x, y - r, x + r * 0.45, y, x, y + r, x - r * 0.45, y],
      fill: { color: frost.main, alpha: 0.85, blend: "normal" },
      stroke: { color: frost.core, alpha: 0.9, blend: "normal", width: 1 },
    });
  }
  let i = 0;
  while (shapes.length < count) {
    const angle = (i / 160) * Math.PI * 2 + t / 1600;
    const wobble = Math.sin(t / 300 + i) * 8;
    shapes.push({
      kind: "circle",
      x: centre.x + Math.cos(angle * 2) * (60 + (i % 5) * 18 + wobble),
      y: centre.y + Math.sin(angle * 3) * (40 + (i % 7) * 9),
      radius: 2 + (i % 3),
      fill: { color: i % 4 ? fire.main : fire.core, alpha: 0.8, blend: "add" },
    });
    i++;
  }
  return { shapes, cue: {} };
}

/** Two frames as one: the shapes of both, in order; the second frame's cue wins. */
export function mergeFrames(a: Frame | null, b: Frame | null): Frame | null {
  if (!a) return b;
  if (!b) return a;
  return { shapes: [...a.shapes, ...b.shapes], cue: { ...a.cue, ...b.cue } };
}
