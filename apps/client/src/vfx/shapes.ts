import type { Shape as VisualShape } from "@arena/runes";
import type { Point } from "./display-list";
import {
  body,
  core,
  ellipsePoints,
  fill,
  outer,
  type Piece,
  type Pose,
  place,
  RANK,
  Sketch,
  stroke,
  TAU,
} from "./draw";
import type { Track } from "./motions";
import type { Palette } from "./palette";
import { mixSeed, rng, type Seed } from "./random";

/**
 * The shape layer (docs/DESIGN.md, "VFX procedural"): what flies. Each shape is a pure function
 * `(params, seed, t) → pieces`, drawn in the three planes of direction A (deep outer plane, main
 * body, additive core) with a light on the core only. `t` is the flight time: 0 when the shape
 * leaves the hand. The proportions follow the visual explorations (rev3), at stage scale.
 */

export interface ShapeParams {
  readonly palette: Palette;
  /** Where the shape is at flight time t. */
  readonly track: Track;
  /** The contact time: a part whose own time is past it has landed and is not drawn. */
  readonly arriveMs: number;
  /** 1 = full size; Rafală's second hit is smaller. */
  readonly scale?: number;
  /** Fades the whole shape (a dodged spell fading past the target). */
  readonly alpha?: number;
}

export type ShapeLayer = (params: ShapeParams, seed: Seed, t: number) => readonly Piece[];

/** Poses from t back in time, newest first, stopping at the launch. */
function history(track: Track, t: number, count: number, step: number): Pose[] {
  const out: Pose[] = [];
  for (let i = 0; i <= count; i++) {
    const ti = t - i * step;
    out.push(track(Math.max(0, ti)));
    if (ti <= 0) break;
  }
  return out;
}

function pathLength(poses: readonly Pose[]): number {
  let total = 0;
  for (let i = 1; i < poses.length; i++) {
    const a = poses[i - 1];
    const b = poses[i];
    if (a && b) total += Math.hypot(b.x - a.x, b.y - a.y);
  }
  return total;
}

/** A band along the poses, `half(i)` wide at the i-th: a comet's tail. */
function ribbon(poses: readonly Pose[], half: (i: number) => number): number[] {
  const left: number[] = [];
  const right: number[] = [];
  poses.forEach((p, i) => {
    const w = half(i);
    const nx = -Math.sin(p.angle);
    const ny = Math.cos(p.angle);
    left.push(p.x + nx * w, p.y + ny * w);
    right.push(p.x - nx * w, p.y - ny * w);
  });
  const back: number[] = [];
  for (let i = right.length - 2; i >= 0; i -= 2) back.push(right[i] ?? 0, right[i + 1] ?? 0);
  return [...left, ...back];
}

/** Points of a quadratic curve, both ends included. */
function quad(p0: Point, c: Point, p1: Point, steps = 6): number[] {
  const out: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const s = i / steps;
    const u = 1 - s;
    out.push(
      u * u * p0.x + 2 * u * s * c.x + s * s * p1.x,
      u * u * p0.y + 2 * u * s * c.y + s * s * p1.y,
    );
  }
  return out;
}

const pt = (x: number, y: number): Point => ({ x, y });

/** A shed particle in closed form: its age at t, given a period and a phase. */
function shed(t: number, life: number, phase: number): { age: number; born: number } {
  const age = (((t + phase) % life) + life) % life;
  return { age, born: t - age };
}

/** Lance: a long point with a short tail, oriented along the flight. */
export const lance: ShapeLayer = (params, seed, t) => {
  if (t < 0 || t > params.arriveMs) return [];
  const r = rng(mixSeed(seed, "lance"));
  const length = r.range(0.9, 1.12);
  const thick = r.range(0.88, 1.12);
  const flicker = r.range(0, TAU);
  const trailSide = r.range(3, 6);
  const s = (params.scale ?? 1) * 0.9;
  const a = params.alpha ?? 1;
  const p = params.palette;
  const pose = params.track(t);
  const sketch = new Sketch();

  const past = history(params.track, t, 5, 16);
  if (past.length >= 2 && pathLength(past) > 4) {
    for (const side of [-1, 1]) {
      const line = past.flatMap((q) => [
        q.x - Math.sin(q.angle) * side * trailSide * s,
        q.y + Math.cos(q.angle) * side * trailSide * s,
      ]);
      sketch.polyline(line, stroke(p.main, 0.5 * a, 2.2 * s), RANK.form);
    }
  }
  const local = (pts: number[]) =>
    place(
      pose,
      s,
      pts.map((v, i) => (i % 2 === 0 ? v * length : v * thick * 1.25)),
    );
  const glow = 1 + 0.15 * Math.sin(t * 0.05 + flicker);
  sketch.polygon(local([-184, 0, -42, -8, -24, 0, -42, 8]), { fill: outer(p, a) });
  sketch.polygon(local([-72, -10, 0, 0, -72, 10, -58, 0]), { fill: body(p, a) });
  sketch.polygon(local([-54, -4 * glow, -8, 0, -54, 4 * glow, -44, 0]), { fill: core(p, a) });
  const head = place(pose, s, [-30 * length, 0]);
  sketch.light(head[0] ?? pose.x, head[1] ?? pose.y, 70 * s, p.main, 0.7 * a);
  return sketch.pieces;
};

/** Sphere: a round core with a comet's tail and a few embers shed behind. */
export const sphere: ShapeLayer = (params, seed, t) => {
  if (t < 0 || t > params.arriveMs) return [];
  const r = rng(mixSeed(seed, "sphere"));
  const size = r.range(0.92, 1.1);
  const tail = r.range(0.8, 1.2);
  const beat = r.range(0, TAU);
  const embers = Array.from({ length: r.int(3, 5) }, () => ({
    phase: r.range(0, 260),
    side: r.range(-1, 1),
  }));
  const s = (params.scale ?? 1) * 1.1;
  const a = params.alpha ?? 1;
  const p = params.palette;
  const pose = params.track(t);
  const radius = 21 * s * size * (1 + 0.05 * Math.sin(t * 0.03 + beat));
  const sketch = new Sketch();

  const past = history(params.track, t, 7, 14 * tail);
  if (past.length >= 3 && pathLength(past) > 6) {
    const n = past.length - 1;
    sketch.polygon(
      ribbon(past, (i) => radius * 0.95 * (1 - i / n)),
      { fill: outer(p, a) },
      RANK.form,
    );
  }
  for (const ember of embers) {
    const { age, born } = shed(t, 260, ember.phase);
    if (born < 0 || born > params.arriveMs) continue;
    const at = params.track(born);
    const drift = age * 0.05 * ember.side;
    sketch.circle(
      at.x - Math.sin(at.angle) * drift,
      at.y + Math.cos(at.angle) * drift - age * 0.02,
      2.4 * s,
      { fill: fill(p.main, (1 - age / 260) * a) },
      RANK.particle,
    );
  }
  sketch.circle(pose.x, pose.y, radius, { fill: body(p, a) });
  sketch.circle(
    pose.x + Math.cos(pose.angle) * radius * 0.15,
    pose.y + Math.sin(pose.angle) * radius * 0.15,
    radius * 0.5,
    { fill: core(p, a) },
  );
  sketch.light(pose.x, pose.y, radius * 3.6, p.main, 0.75 * a);
  return sketch.pieces;
};

/** Wave: a crescent front across the flight, with speed lines and spray at its tips. */
export const wave: ShapeLayer = (params, seed, t) => {
  if (t < 0 || t > params.arriveMs) return [];
  const r = rng(mixSeed(seed, "wave"));
  const tall = r.range(1, 1.2);
  const lines = [34, 55, 76].map((y) => ({ y, start: r.range(4, 18), end: r.range(74, 86) }));
  const sprays = Array.from({ length: 3 }, (_, i) => ({
    phase: r.range(0, 220),
    tip: i % 2 === 0 ? -1 : 1,
  }));
  const s = (params.scale ?? 1) * 1.3;
  const a = params.alpha ?? 1;
  const p = params.palette;
  const pose = params.track(t);
  // The explorations' 200 × 110 tile, centred on the front of the crescent.
  const ox = 130;
  const oy = 55;
  const local = (pts: number[]) =>
    place(
      pose,
      s,
      pts.map((v, i) => (i % 2 === 0 ? v - ox : (v - oy) * tall)),
    );
  const sketch = new Sketch();
  for (const line of lines) {
    sketch.polyline(
      local([line.start, line.y, line.end, line.y]),
      stroke(p.deep, 0.8 * a, 3 * s),
      RANK.form,
    );
  }
  for (const spray of sprays) {
    const { age, born } = shed(t, 220, spray.phase);
    if (born < 0 || born > params.arriveMs) continue;
    const at = params.track(born);
    const tip = place(at, s, [
      70 - ox - age * 0.12,
      (spray.tip * 49 - spray.tip * age * 0.05) * tall,
    ]);
    sketch.circle(
      tip[0] ?? at.x,
      tip[1] ?? at.y,
      2.6 * s,
      { fill: fill(p.main, (1 - age / 220) * a) },
      RANK.particle,
    );
  }
  sketch.polygon(
    local([
      ...quad(pt(70, 6), pt(150, 55), pt(70, 104)),
      ...quad(pt(88, 104), pt(170, 55), pt(88, 6)),
    ]),
    { fill: outer(p, a) },
  );
  sketch.polygon(
    local([
      ...quad(pt(94, 14), pt(164, 55), pt(94, 96)),
      ...quad(pt(102, 96), pt(174, 55), pt(102, 14)),
    ]),
    { fill: body(p, a) },
  );
  sketch.polyline(
    local(quad(pt(108, 22), pt(168, 55), pt(108, 88))),
    stroke(p.core, a, 3 * s, "add"),
  );
  const front = place(pose, s, [-12, 0]);
  sketch.light(front[0] ?? pose.x, front[1] ?? pose.y, 90 * s, p.main, 0.55 * a);
  return sketch.pieces;
};

/** Shard stream: a line of small shards following the same path, one after another. */
export const shardStream: ShapeLayer = (params, seed, t) => {
  if (t < 0) return [];
  const r = rng(mixSeed(seed, "shardStream"));
  const count = r.int(7, 10);
  const lag = r.range(20, 30);
  const shards = Array.from({ length: count }, (_, j) => ({
    offset: j === 0 ? 0 : r.range(-16, 16),
    size: j === 0 ? 9 : r.range(5, 8.5),
    phase: r.range(0, TAU),
    spin: r.range(-0.25, 0.25),
  }));
  const s = (params.scale ?? 1) * 1.05;
  const a = params.alpha ?? 1;
  const p = params.palette;
  const tones = [outer(p, a), body(p, a), core(p, a)];
  const sketch = new Sketch();
  // Back to front: the lead shard is drawn last.
  for (let j = count - 1; j >= 0; j--) {
    const shard = shards[j];
    const tj = t - j * lag;
    if (!shard || tj < 0 || tj > params.arriveMs) continue;
    const q = params.track(tj);
    const off = (shard.offset + 3 * Math.sin(tj * 0.02 + shard.phase)) * s;
    const pose = {
      x: q.x - Math.sin(q.angle) * off,
      y: q.y + Math.cos(q.angle) * off,
      angle: q.angle + (j === 0 ? 0 : shard.spin),
    };
    const k = shard.size;
    const points = place(pose, s, [-k * 2.4, -k * 0.7, k * 1.7, 0, -k * 2.4, k * 0.7]);
    const paint = j === 0 ? core(p, a) : (tones[j % 3] ?? tones[1]);
    sketch.polygon(points, { fill: paint }, j === 0 ? RANK.core : j < 5 ? RANK.form : RANK.detail);
    if (j === 0) sketch.light(pose.x, pose.y, 60 * s, p.main, 0.7 * a);
  }
  return sketch.pieces;
};

/** A ring of orbs around a centre: the orbital ring in flight and Orbită's ring on the caster. */
export function ringPieces(
  palette: Palette,
  center: Point,
  rx: number,
  seed: Seed,
  t: number,
  alpha = 1,
): Piece[] {
  const r = rng(mixSeed(seed, "ring"));
  const count = r.int(4, 6);
  const spin = r.range(0.006, 0.011) * r.sign();
  const phase = r.range(0, TAU);
  const ry = rx * r.range(0.28, 0.36);
  const orbs = Array.from({ length: count }, (_, i) => {
    const angle = phase + (TAU * i) / count + spin * t;
    return {
      x: center.x + Math.cos(angle) * rx,
      y: center.y + Math.sin(angle) * ry,
      front: Math.sin(angle) >= 0,
    };
  });
  const orb = Math.max(3, rx * 0.11);
  const sketch = new Sketch();
  for (const o of orbs) {
    if (!o.front) sketch.circle(o.x, o.y, orb * 0.85, { fill: body(palette, alpha) }, RANK.form);
  }
  const ellipse = ellipsePoints(center.x, center.y, rx, ry, 24);
  sketch.polygon(ellipse, { stroke: stroke(palette.deep, 0.55 * alpha, rx * 0.2) });
  sketch.polygon(ellipse, { stroke: stroke(palette.main, alpha, Math.max(1.5, rx * 0.055)) });
  for (const o of orbs) {
    if (o.front) sketch.circle(o.x, o.y, orb, { fill: core(palette, alpha) }, RANK.form);
  }
  return sketch.pieces;
}

/** Orbital ring: a ring of orbs that travels, turning, with a small core at its centre. */
export const orbitalRing: ShapeLayer = (params, seed, t) => {
  if (t < 0 || t > params.arriveMs) return [];
  const r = rng(mixSeed(seed, "orbitalRing"));
  const size = r.range(0.9, 1.1);
  const s = (params.scale ?? 1) * size;
  const a = params.alpha ?? 1;
  const p = params.palette;
  const pose = params.track(t);
  const sketch = new Sketch();
  sketch.add(ringPieces(p, pose, 56 * s, seed, t, a));
  sketch.circle(pose.x, pose.y, 6 * s, { fill: core(p, a) });
  sketch.light(pose.x, pose.y, 70 * s, p.main, 0.5 * a);
  return sketch.pieces;
};

/** Column: a pillar of light from above the stage down to the shape's point. */
export const column: ShapeLayer = (params, seed, t) => {
  if (t < 0 || t > params.arriveMs) return [];
  const r = rng(mixSeed(seed, "column"));
  const width = r.range(0.85, 1.15);
  const beat = r.range(0, TAU);
  const s = (params.scale ?? 1) * width;
  const a = params.alpha ?? 1;
  const p = params.palette;
  const { x, y } = params.track(t);
  const top = Math.min(-40, y - 60);
  const glow = 1 + 0.25 * Math.sin(t * 0.04 + beat);
  const beam = (topHalf: number, bottomHalf: number) => [
    x - topHalf * s,
    top,
    x + topHalf * s,
    top,
    x + bottomHalf * s,
    y,
    x - bottomHalf * s,
    y,
  ];
  const sketch = new Sketch();
  sketch.polygon(beam(20, 16), { fill: outer(p, a) });
  sketch.polygon(beam(10, 7), { fill: body(p, a) });
  sketch.polygon(beam(3 * glow, 2 * glow), { fill: core(p, a) });
  sketch.polygon(ellipsePoints(x, y, 30 * s, 7 * s, 16), { fill: body(p, 0.7 * a) }, RANK.form);
  sketch.light(x, y, 80 * s, p.main, 0.7 * a);
  return sketch.pieces;
};

export const SHAPE_LAYERS: Readonly<Record<VisualShape, ShapeLayer>> = {
  lance,
  sphere,
  wave,
  shardStream,
  orbitalRing,
  column,
};
