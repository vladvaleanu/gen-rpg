import { motion } from "../theme/tokens";
import type { Blend, Paint, Point, Shape, Stroke } from "./display-list";
import type { Palette } from "./palette";

/**
 * Drawing helpers shared by the layers: math, easing, paints in the element's tones and a small
 * collector that skips invisible marks and rounds every number, so frames compare as plain data.
 */

/**
 * How much a mark matters when the frame is over budget: the lowest rank is dropped first.
 * core = the spell's body, its light, shields and status marks; form = rings and trails;
 * detail = small extras; particle = debris, embers, motes.
 */
export const RANK = { particle: 0, detail: 1, form: 2, core: 3 } as const;
export type Rank = (typeof RANK)[keyof typeof RANK];

/** A shape with its rank: what every layer returns. */
export interface Piece {
  readonly shape: Shape;
  readonly rank: Rank;
}

/** Where a moving shape is and where it heads (radians, 0 = towards +x, y down). */
export interface Pose {
  readonly x: number;
  readonly y: number;
  readonly angle: number;
}

export const TAU = Math.PI * 2;

export function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

export function lerp(a: number, b: number, k: number): number {
  return a + (b - a) * k;
}

/** 0 before `start`, 1 after `end`, linear between. */
export function progress(t: number, start: number, end: number): number {
  if (end <= start) return t >= end ? 1 : 0;
  return clamp((t - start) / (end - start));
}

/** `count` items from `make(i, count)`. */
export function times<T>(count: number, make: (i: number, count: number) => T): T[] {
  return Array.from({ length: count }, (_, i) => make(i, count));
}

export const easeOut = (k: number) => 1 - (1 - k) ** 2;
export const easeOutCubic = (k: number) => 1 - (1 - k) ** 3;
export const easeIn = (k: number) => k * k;
export const smooth = (k: number) => k * k * (3 - 2 * k);
/** Up then down: 0 at both ends, 1 in the middle. */
export const bump = (k: number) => Math.sin(Math.PI * clamp(k));

/** A CSS cubic-bezier easing as a function of [0, 1]. */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number): (k: number) => number {
  const bx = (s: number) => 3 * x1 * s * (1 - s) ** 2 + 3 * x2 * s * s * (1 - s) + s ** 3;
  const by = (s: number) => 3 * y1 * s * (1 - s) ** 2 + 3 * y2 * s * s * (1 - s) + s ** 3;
  return (k) => {
    const x = clamp(k);
    if (x === 0 || x === 1) return x;
    // Bisection: monotonic in s for x1, x2 in [0, 1]; 24 steps is below 1e-7.
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (bx(mid) < x) lo = mid;
      else hi = mid;
    }
    return by((lo + hi) / 2);
  };
}

/** Reads `cubic-bezier(a, b, c, d)` from the motion tokens. */
export function parseCubicBezier(css: string): (k: number) => number {
  const values = css.match(/-?\d*\.?\d+/g)?.map(Number) ?? [];
  const [x1 = 0, y1 = 0, x2 = 1, y2 = 1] = values;
  return cubicBezier(x1, y1, x2, y2);
}

/** The flight easing of the design system (`motion.easing.flight`). */
export const flightEase = parseCubicBezier(motion.easing.flight);

/** A unit vector and the normal to its left (y down: the normal of +x is −y, "up"). */
export function direction(
  from: Point,
  to: Point,
): { dx: number; dy: number; nx: number; ny: number } {
  const lx = to.x - from.x;
  const ly = to.y - from.y;
  const length = Math.hypot(lx, ly) || 1;
  const dx = lx / length;
  const dy = ly / length;
  return { dx, dy, nx: dy, ny: -dx };
}

/** Maps points given in a pose's frame (x forward, y to the side) to a flat stage list. */
export function place(pose: Pose, scale: number, local: readonly number[]): number[] {
  const c = Math.cos(pose.angle) * scale;
  const s = Math.sin(pose.angle) * scale;
  const out: number[] = [];
  for (let i = 0; i + 1 < local.length; i += 2) {
    const lx = local[i] ?? 0;
    const ly = local[i + 1] ?? 0;
    out.push(pose.x + lx * c - ly * s, pose.y + lx * s + ly * c);
  }
  return out;
}

/** An ellipse as a polygon; `wobble(i)` scales the radius of the i-th point. */
export function ellipsePoints(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  count: number,
  wobble: (i: number) => number = () => 1,
  rotation = 0,
): number[] {
  const out: number[] = [];
  for (let i = 0; i < count; i++) {
    const a = rotation + (TAU * i) / count;
    const w = wobble(i);
    out.push(cx + Math.cos(a) * rx * w, cy + Math.sin(a) * ry * w);
  }
  return out;
}

/** A small flame standing on (x, y), `h` tall, its tip moved sideways by `lean`. */
export function flamePoints(x: number, y: number, h: number, lean = 0): number[] {
  // Two cubic curves, as in the explorations' flame, sampled into a polygon.
  const curve = (side: number) => {
    const pts: number[] = [];
    for (let i = 0; i <= 4; i++) {
      const s = i / 4;
      const u = 1 - s;
      const p0x = x;
      const p0y = y;
      const p1x = x + side * h * 0.45;
      const p1y = y - h * 0.25;
      const p2x = x + side * h * 0.2 + lean * 0.5;
      const p2y = y - h * 0.7;
      const p3x = x + lean;
      const p3y = y - h;
      pts.push(
        u ** 3 * p0x + 3 * u * u * s * p1x + 3 * u * s * s * p2x + s ** 3 * p3x,
        u ** 3 * p0y + 3 * u * u * s * p1y + 3 * u * s * s * p2y + s ** 3 * p3y,
      );
    }
    return pts;
  };
  const left = curve(-1);
  const right = curve(1);
  // Left side up, right side down (without repeating the tip and the base).
  const back: number[] = [];
  for (let i = right.length - 4; i >= 2; i -= 2) back.push(right[i] ?? x, right[i + 1] ?? y);
  return [...left, ...back];
}

/** A pointed crystal standing on (x, y): a hexagonal prism seen from the side. */
export function crystalPoints(x: number, y: number, h: number, w: number, angle: number): number[] {
  const pose = { x, y, angle: angle - Math.PI / 2 };
  return place(pose, 1, [0, -w / 2, h - w, -w / 2, h, 0, h - w, w / 2, 0, w / 2]);
}

export const fill = (color: number, alpha: number, blend: Blend = "normal"): Paint => ({
  color,
  alpha,
  blend,
});

export const stroke = (
  color: number,
  alpha: number,
  width: number,
  blend: Blend = "normal",
): Stroke => ({ color, alpha, blend, width });

/** The three planes of direction A: deep outer plane, main body, additive core. */
export const outer = (p: Palette, alpha = 1) => fill(p.deep, 0.55 * alpha);
export const body = (p: Palette, alpha = 1) => fill(p.main, alpha);
export const core = (p: Palette, alpha = 1) => fill(p.core, alpha, "add");

const r2 = (value: number) => Math.round(value * 100) / 100;
const r3 = (value: number) => Math.round(clamp(value) * 1000) / 1000;
const MIN_ALPHA = 0.004;

function roundPaint<T extends Paint>(paint: T): T {
  return { ...paint, alpha: r3(paint.alpha) };
}

function visible(paint: Paint | undefined): boolean {
  return paint !== undefined && paint.alpha > MIN_ALPHA;
}

/**
 * Collects the pieces of a layer. Marks that cannot be seen (alpha ≈ 0, zero size, no paint)
 * are skipped; numbers are rounded to 0.01 px and alphas to 0.001.
 */
export class Sketch {
  readonly pieces: Piece[] = [];

  constructor(private readonly rank: Rank = RANK.core) {}

  circle(
    x: number,
    y: number,
    radius: number,
    paint: { fill?: Paint; stroke?: Stroke },
    rank = this.rank,
  ) {
    const f = visible(paint.fill) ? paint.fill : undefined;
    const s = visible(paint.stroke) && (paint.stroke?.width ?? 0) > 0 ? paint.stroke : undefined;
    if (radius <= 0.05 || (!f && !s)) return;
    this.pieces.push({
      rank,
      shape: {
        kind: "circle",
        x: r2(x),
        y: r2(y),
        radius: r2(radius),
        ...(f ? { fill: roundPaint(f) } : {}),
        ...(s ? { stroke: { ...roundPaint(s), width: r2(s.width) } } : {}),
      },
    });
  }

  polygon(points: readonly number[], paint: { fill?: Paint; stroke?: Stroke }, rank = this.rank) {
    const f = visible(paint.fill) ? paint.fill : undefined;
    const s = visible(paint.stroke) && (paint.stroke?.width ?? 0) > 0 ? paint.stroke : undefined;
    if (points.length < 6 || (!f && !s)) return;
    this.pieces.push({
      rank,
      shape: {
        kind: "polygon",
        points: points.map(r2),
        ...(f ? { fill: roundPaint(f) } : {}),
        ...(s ? { stroke: { ...roundPaint(s), width: r2(s.width) } } : {}),
      },
    });
  }

  polyline(points: readonly number[], paint: Stroke, rank = this.rank) {
    if (points.length < 4 || !visible(paint) || paint.width <= 0) return;
    this.pieces.push({
      rank,
      shape: {
        kind: "polyline",
        points: points.map(r2),
        stroke: { ...roundPaint(paint), width: r2(paint.width) },
      },
    });
  }

  light(x: number, y: number, radius: number, color: number, alpha: number, rank = this.rank) {
    if (radius <= 0.05 || alpha <= MIN_ALPHA) return;
    this.pieces.push({
      rank,
      shape: { kind: "light", x: r2(x), y: r2(y), radius: r2(radius), color, alpha: r3(alpha) },
    });
  }

  add(pieces: readonly Piece[]) {
    for (const piece of pieces) this.pieces.push(piece);
  }
}

/** Rounds a point the way shapes are rounded. */
export function roundPoint(point: Point): Point {
  return { x: r2(point.x), y: r2(point.y) };
}
