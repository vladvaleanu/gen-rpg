import { Graphics } from "pixi.js";
import { STAGE } from "../vfx/display-list";
import { clipAtX } from "./geometry";
import { FLOOR, FLOOR_RING, HORIZON_Y, MOON, PILLAR_WIDTH, PILLARS, type Side } from "./layout";
import { tone } from "./palette";

/**
 * The arena behind the duel, in direction A (docs/design-archive/explorations/rev1-2026-12-11/
 * Arena-A, as drawn under the battle mockup, rev3 Lupta-alegere): night sky, a matte moon, mountains
 * in two steps, the ground line, the stone floor with its spokes and dotted ring, two stone pillars.
 * No stars, no fog, no light of its own: the light comes only from magic. Drawn once; it runs on past
 * the stage on every side, so any screen shape is filled.
 */

/** How far the backdrop runs past the stage, in stage px. */
const OVERSCAN = 1600;

/** The mockup's mountain ridges (1440 × 900), brought to the stage (layout.ts). */
const FAR_RIDGE = [
  0, 378, 107, 253, 204, 333, 338, 218, 462, 324, 569, 262, 693, 342, 818, 227, 942, 316, 1067, 244,
  1182, 333, 1280, 280,
];
const NEAR_RIDGE = [
  0, 404, 142, 324, 267, 387, 418, 316, 569, 396, 729, 333, 889, 396, 1049, 342, 1191, 387, 1280,
  351,
];

/** A ridge repeated in mirror past both edges of the stage, closed down to the horizon. */
function ridge(points: readonly number[]): number[] {
  const out: number[] = [];
  const pairs: [number, number][] = [];
  for (let i = 0; i + 1 < points.length; i += 2) pairs.push([points[i] ?? 0, points[i + 1] ?? 0]);
  for (const [x, y] of [...pairs].reverse()) if (x > 0) out.push(-x, y);
  for (const [x, y] of pairs) out.push(x, y);
  for (const [x, y] of [...pairs].reverse()) if (x < STAGE.width) out.push(2 * STAGE.width - x, y);
  out.push(2 * STAGE.width, HORIZON_Y + 4, -STAGE.width, HORIZON_Y + 4);
  return out;
}

function pillar(g: Graphics, x: number, top: number, bottom: number): void {
  const body = [x, top, x + PILLAR_WIDTH, top, x + PILLAR_WIDTH, bottom, x, bottom];
  g.poly(body).fill(tone("panel-raised"));
  g.poly(clipAtX(body, x + PILLAR_WIDTH / 2, "right")).fill(tone("panel"));
  g.poly(body).stroke({ width: 2, color: tone("border"), join: "round" });
  const cap = [
    x - 7,
    top - 11,
    x + PILLAR_WIDTH + 7,
    top - 11,
    x + PILLAR_WIDTH + 7,
    top,
    x - 7,
    top,
  ];
  g.poly(cap).fill(tone("panel-raised"));
  g.poly(cap).stroke({ width: 2, color: tone("border"), join: "round" });
}

export function drawBackdrop(): Graphics {
  const g = new Graphics();
  const left = -OVERSCAN;
  const width = STAGE.width + OVERSCAN * 2;

  g.rect(left, -OVERSCAN, width, STAGE.height + OVERSCAN * 2).fill(tone("sky"));
  g.circle(MOON.x, MOON.y, MOON.halo).fill({ color: tone("text"), alpha: 0.04 });
  g.circle(MOON.x, MOON.y, MOON.radius).fill({ color: tone("text"), alpha: 0.8 });

  g.poly(ridge(FAR_RIDGE)).fill({ color: tone("panel"), alpha: 0.65 });
  g.poly(ridge(NEAR_RIDGE)).fill(tone("panel"));

  g.rect(left, HORIZON_Y, width, STAGE.height + OVERSCAN).fill(tone("bg"));
  g.rect(left, HORIZON_Y, width, 2).fill(tone("border"));

  g.ellipse(FLOOR.x, FLOOR.y, FLOOR.rx, FLOOR.ry)
    .fill(tone("panel"))
    .stroke({ width: 2, color: tone("border") });
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    g.moveTo(FLOOR.x + cos * FLOOR_RING.rx, FLOOR.y + sin * FLOOR_RING.ry)
      .lineTo(FLOOR.x + cos * (FLOOR.rx - 2), FLOOR.y + sin * (FLOOR.ry - 1))
      .stroke({ width: 2, color: tone("border"), alpha: 0.55 });
  }
  // The dotted inner ring: violet, not gold (gold belongs to the interface; Arena-A's note).
  const dots = 96;
  for (let i = 0; i < dots; i++) {
    const angle = (i / dots) * Math.PI * 2;
    g.circle(
      FLOOR.x + Math.cos(angle) * FLOOR_RING.rx,
      FLOOR.y + Math.sin(angle) * FLOOR_RING.ry,
      1.1,
    );
  }
  g.fill({ color: tone("border-strong"), alpha: 0.55 });

  for (const { x, top, bottom } of PILLARS) pillar(g, x, top, bottom);
  return g;
}

/** The flat shadow under a fighter (direction A: the shadow is a shape, in `bg`). */
export function drawShadow(x: number, y: number, side: Side): Graphics {
  const g = new Graphics();
  g.ellipse(0, 0, 48, 6.5).fill({ color: tone("bg"), alpha: 0.9 });
  g.position.set(x, y + 2);
  g.label = `shadow-${side}`;
  return g;
}
