import type { Impact } from "@arena/runes";
import { motion } from "../theme/tokens";
import type { Point } from "./display-list";
import {
  body,
  clamp,
  core,
  crystalPoints,
  easeIn,
  easeOut,
  easeOutCubic,
  ellipsePoints,
  fill,
  flamePoints,
  lerp,
  outer,
  type Piece,
  place,
  RANK,
  Sketch,
  stroke,
  TAU,
  times,
} from "./draw";
import type { Palette } from "./palette";
import { mixSeed, rng, type Seed } from "./random";

/**
 * The impact layer (docs/DESIGN.md, "VFX procedural"): what happens at the contact, in
 * `motion.impactMs` (300 ms). Each impact is a pure function `(params, seed, t) → pieces`, `t` in
 * ms from the contact; outside [0, IMPACT_MS] it draws nothing. The pool of "bazin persistent"
 * forms here and lingers in `poolPieces` (derived.ts).
 */

export const IMPACT_MS = motion.impactMs;

export interface ImpactParams {
  readonly palette: Palette;
  /** The contact point. */
  readonly at: Point;
  /** The ground under the target: eruptions, rings and crystals rise from it. */
  readonly groundY: number;
  /** The spell's heading at the contact (radians). */
  readonly angle: number;
  /** 1 = full size; Rafală's second hit is smaller. */
  readonly scale?: number;
}

export type ImpactLayer = (params: ImpactParams, seed: Seed, t: number) => readonly Piece[];

const active = (t: number) => t >= 0 && t <= IMPACT_MS;

/** Impacts are drawn a size up from the explorations: they must read at the scene's scale. */
const IMPACT_SIZE = 1.35;

/** Explosion: a flash, a scalloped burst, a shock ring and debris thrown out. */
export const explosion: ImpactLayer = (params, seed, t) => {
  if (!active(t)) return [];
  const r = rng(mixSeed(seed, "explosion"));
  const lobes = r.int(8, 11);
  const turn = r.range(0, TAU);
  const lobeSize = Array.from({ length: lobes }, () => r.range(1, 1.16));
  const debris = Array.from({ length: r.int(8, 12) }, (_, i) => ({
    angle: (TAU * i) / 12 + r.range(-0.3, 0.3) + turn,
    speed: r.range(0.35, 0.6),
    size: r.range(2.5, 4.5),
  }));
  const k = t / IMPACT_MS;
  const s = (params.scale ?? 1) * IMPACT_SIZE;
  const p = params.palette;
  const { x, y } = params.at;
  const fade = 1 - k;
  const sketch = new Sketch();
  sketch.light(x, y, 150 * s * (0.6 + 0.4 * easeOut(k)), p.main, 0.9 * fade ** 1.5);
  sketch.circle(x, y, 70 * s * easeOutCubic(clamp(0.2 + k * 2.4)), { fill: outer(p, fade) });
  const burst = 50 * s * easeOutCubic(clamp(0.3 + k * 3));
  const points: number[] = [];
  for (let i = 0; i < lobes * 2; i++) {
    const a = turn + (Math.PI * i) / lobes;
    const rad = i % 2 === 0 ? burst * (lobeSize[i / 2] ?? 1) : burst * 0.78;
    points.push(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  sketch.polygon(points, { fill: body(p, 1 - k * k) });
  sketch.circle(
    x,
    y,
    24 * s + 80 * s * easeOut(k),
    { stroke: stroke(p.main, 0.8 * fade, 3 * s * fade + 0.5) },
    RANK.form,
  );
  sketch.circle(x, y, 16 * s * (1 - 0.6 * k), { fill: core(p, fade) });
  for (const [i, d] of debris.entries()) {
    const dist = d.speed * IMPACT_MS * 0.5 * easeOut(k) * s;
    sketch.circle(
      x + Math.cos(d.angle) * dist,
      y + Math.sin(d.angle) * dist + 0.0006 * t * t * s,
      d.size * s,
      { fill: i % 3 === 0 ? core(p, fade) : body(p, fade) },
      RANK.particle,
    );
  }
  return sketch.pieces;
};

/** Ground eruption: jets burst up from the ground under the target and throw chunks up. */
export const groundEruption: ImpactLayer = (params, seed, t) => {
  if (!active(t)) return [];
  const r = rng(mixSeed(seed, "groundEruption"));
  const jets = times(r.int(3, 5), (i, n) => ({
    dx: lerp(-50, 50, n === 1 ? 0.5 : i / (n - 1)) + r.range(-8, 8),
    height: r.range(50, 95),
    width: r.range(12, 22),
    lean: r.range(-8, 8),
  }));
  const chunks = Array.from({ length: r.int(5, 8) }, () => ({
    vx: r.range(-0.25, 0.25),
    vy: r.range(-0.75, -0.45),
    size: r.range(2.5, 4.5),
  }));
  const k = t / IMPACT_MS;
  const s = (params.scale ?? 1) * IMPACT_SIZE;
  const p = params.palette;
  const x = params.at.x;
  const g = params.groundY;
  const fade = 1 - k;
  // Up fast, hold, then back into the ground.
  const rise = k < 0.3 ? easeOut(k / 0.3) : 1 - easeIn((k - 0.3) / 0.7);
  const sketch = new Sketch();
  sketch.light(x, g - 40 * s, 140 * s, p.main, 0.8 * fade);
  sketch.polygon(ellipsePoints(x, g, 80 * s * easeOut(clamp(k * 2)), 12 * s, 18), {
    fill: outer(p, 1 - k * k),
  });
  const tallest = jets.reduce((best, jet) => (jet.height > best.height ? jet : best));
  for (const jet of jets) {
    const h = jet.height * s * rise;
    const w = jet.width * s;
    const jx = x + jet.dx * s;
    const spike = [
      jx - w / 2,
      g,
      jx - w * 0.25,
      g - h * 0.55,
      jx + jet.lean * s,
      g - h,
      jx + w * 0.25,
      g - h * 0.55,
      jx + w / 2,
      g,
    ];
    sketch.polygon(spike, { fill: body(p) });
    if (jet === tallest) {
      sketch.polygon([jx - w * 0.2, g, jx + jet.lean * s * 0.6, g - h * 0.7, jx + w * 0.2, g], {
        fill: core(p, fade),
      });
    }
  }
  for (const [i, c] of chunks.entries()) {
    const cy = g + (c.vy * t + 0.0025 * t * t) * s;
    if (cy > g) continue;
    sketch.circle(
      x + c.vx * t * s,
      cy,
      c.size * s,
      { fill: i % 2 === 0 ? core(p, fade) : body(p, fade) },
      RANK.particle,
    );
  }
  return sketch.pieces;
};

/** Shatter: a short flash, then shards fly out, turning, and fall. */
export const shatter: ImpactLayer = (params, seed, t) => {
  if (!active(t)) return [];
  const r = rng(mixSeed(seed, "shatter"));
  const turn = r.range(0, TAU);
  const shards = times(r.int(8, 12), (i, n) => ({
    angle: turn + (TAU * i) / n + r.range(-0.25, 0.25),
    speed: r.range(0.3, 0.55),
    size: r.range(4, 9),
    spin: r.range(-4, 4),
  }));
  const k = t / IMPACT_MS;
  const s = (params.scale ?? 1) * IMPACT_SIZE;
  const p = params.palette;
  const { x, y } = params.at;
  const sketch = new Sketch();
  sketch.light(x, y, 110 * s, p.main, 0.85 * (1 - k) ** 2);
  sketch.circle(x, y, 14 * s * (1 - k), { fill: core(p, 1 - k) });
  for (const [i, shard] of shards.entries()) {
    const dist = shard.speed * IMPACT_MS * 0.6 * easeOut(k) * s;
    const pose = {
      x: x + Math.cos(shard.angle) * dist,
      y: y + Math.sin(shard.angle) * dist * 0.75 + 40 * s * k * k,
      angle: shard.angle + shard.spin * k,
    };
    const size = shard.size;
    sketch.polygon(
      place(pose, s, [-size * 1.6, -size * 0.6, size * 1.8, 0, -size * 1.6, size * 0.6]),
      { fill: i % 3 === 0 ? outer(p, 1 - k ** 3) : body(p, 1 - k ** 3) },
      RANK.form,
    );
  }
  return sketch.pieces;
};

/** Shock ring: rings run out along the ground, a short upright ring at the contact. */
export const shockwave: ImpactLayer = (params, seed, t) => {
  if (!active(t)) return [];
  const r = rng(mixSeed(seed, "shockwave"));
  const flat = r.range(0.16, 0.22);
  const reach = r.range(0.9, 1.1);
  const dust = Array.from({ length: r.int(4, 6) }, () => ({
    side: r.sign(),
    speed: r.range(0.2, 0.4),
    size: r.range(2, 3.5),
  }));
  const k = t / IMPACT_MS;
  const s = (params.scale ?? 1) * IMPACT_SIZE;
  const p = params.palette;
  const { x, y } = params.at;
  const g = params.groundY - 4 * s;
  const sketch = new Sketch();
  sketch.light(x, y, 100 * s, p.main, 0.7 * (1 - k) ** 2);
  const tones = [p.deep, p.main, p.core];
  for (let j = 0; j < 3; j++) {
    const q = clamp((k - j * 0.15) / (1 - j * 0.15));
    if (q <= 0) continue;
    const rx = lerp(20, 95 - 15 * j, easeOut(q)) * s * reach;
    const color = tones[j] ?? p.main;
    sketch.polygon(
      ellipsePoints(x, g, rx, rx * flat, 24),
      {
        stroke: stroke(
          color,
          (j === 0 ? 0.6 : 1) * (1 - q),
          (6 - 1.5 * j) * s,
          j === 2 ? "add" : "normal",
        ),
      },
      j === 0 ? RANK.core : RANK.form,
    );
  }
  sketch.polygon(
    ellipsePoints(x, y, lerp(12, 22, easeOut(k)) * s, lerp(22, 36, easeOut(k)) * s, 16),
    { fill: body(p, 0.6 * (1 - k)) },
  );
  sketch.circle(x, y, 10 * s * (1 - k) ** 2, { fill: core(p, 1 - k) });
  for (const d of dust) {
    sketch.circle(
      x + d.side * d.speed * t * s,
      g - 2 * s,
      d.size * s,
      { fill: fill(p.main, 0.7 * (1 - k)) },
      RANK.particle,
    );
  }
  return sketch.pieces;
};

/** Freeze: crystals grow from the ground and from the contact, hold, and fade. */
export const freeze: ImpactLayer = (params, seed, t) => {
  if (!active(t)) return [];
  const r = rng(mixSeed(seed, "freeze"));
  const ground = times(r.int(5, 7), (i, n) => {
    const side = lerp(-1, 1, i / (n - 1));
    return {
      dx: side * r.range(40, 52),
      height: lerp(90, 42, Math.abs(side)) * r.range(0.85, 1.1),
      width: r.range(8, 13),
      tilt: side * r.range(0.35, 0.6),
    };
  });
  const burst = times(r.int(4, 6), (i, n) => ({
    angle: (TAU * i) / n + r.range(-0.3, 0.3),
    length: r.range(16, 26),
  }));
  const k = t / IMPACT_MS;
  const s = (params.scale ?? 1) * IMPACT_SIZE;
  const p = params.palette;
  const { x, y } = params.at;
  const g = params.groundY;
  const grow = easeOutCubic(clamp(k / 0.4));
  const fade = k < 0.75 ? 1 : 1 - (k - 0.75) / 0.25;
  const sketch = new Sketch();
  sketch.light(x, y, 120 * s, p.main, 0.6 * fade * (1 - k * 0.5));
  sketch.polygon(ellipsePoints(x, g, 64 * s * grow, 8 * s, 18), { fill: outer(p, fade) });
  for (const c of ground) {
    const h = c.height * s * grow;
    const cx = x + c.dx * s;
    sketch.polygon(crystalPoints(cx, g, h, c.width * s, c.tilt), {
      fill: c.height > 60 ? body(p, fade) : outer(p, fade * 1.5),
    });
    const tipX = cx + Math.sin(c.tilt) * (h - 4 * s);
    const tipY = g - Math.cos(c.tilt) * (h - 4 * s);
    sketch.polyline(
      [cx + Math.sin(c.tilt) * 6 * s, g - Math.cos(c.tilt) * 6 * s, tipX, tipY],
      stroke(p.core, fade, 1.6 * s, "add"),
      RANK.detail,
    );
  }
  for (const b of burst) {
    sketch.polygon(
      crystalPoints(x, y, b.length * s * grow, 6 * s, b.angle),
      { fill: core(p, fade) },
      RANK.form,
    );
  }
  return sketch.pieces;
};

/** Lingering pool, as an impact: a splash of drops while the pool forms under the target. */
export const lingeringPool: ImpactLayer = (params, seed, t) => {
  if (!active(t)) return [];
  const r = rng(mixSeed(seed, "lingeringPool"));
  const drops = Array.from({ length: r.int(5, 8) }, () => ({
    vx: r.range(-0.3, 0.3),
    vy: r.range(-0.55, -0.3),
    size: r.range(2.5, 4),
  }));
  const k = t / IMPACT_MS;
  const s = (params.scale ?? 1) * IMPACT_SIZE;
  const p = params.palette;
  const x = params.at.x;
  const g = params.groundY;
  const sketch = new Sketch();
  sketch.light(x, g - 20 * s, 120 * s, p.main, 0.75 * (1 - k));
  sketch.add(poolPieces({ palette: p, x, groundY: g, scale: params.scale ?? 1 }, seed, t));
  sketch.circle(x, params.at.y, 12 * s * (1 - k), { fill: core(p, 1 - k) });
  sketch.polygon(
    ellipsePoints(x, g, lerp(20, 100, easeOut(k)) * s, lerp(4, 16, easeOut(k)) * s, 20),
    { stroke: stroke(p.main, 0.8 * (1 - k), 2.5 * s) },
    RANK.form,
  );
  for (const [i, d] of drops.entries()) {
    const dy = (d.vy * t + 0.003 * t * t) * s;
    if (dy > 0) continue;
    sketch.circle(
      x + d.vx * t * s,
      g + dy - 4 * s,
      d.size * s,
      { fill: i % 2 === 0 ? core(p, 1 - k) : body(p, 1 - k) },
      RANK.particle,
    );
  }
  return sketch.pieces;
};

export const IMPACT_LAYERS: Readonly<Record<Impact, ImpactLayer>> = {
  explosion,
  groundEruption,
  shatter,
  shockwave,
  freeze,
  lingeringPool,
};

/** How long the pool takes to spread to its full size. */
export const POOL_GROW_MS = 260;

export interface PoolParams {
  readonly palette: Palette;
  /** The x of the target; the pool lies on the ground under it. */
  readonly x: number;
  readonly groundY: number;
  readonly scale?: number;
}

/**
 * Bazin (docs/DESIGN.md, the rune → visual table): the pool that stays on the ground under the
 * target. `t` from the moment it starts to spread; it lasts as long as it is drawn, so every
 * movement in it is periodic.
 */
export function poolPieces(params: PoolParams, seed: Seed, t: number): Piece[] {
  if (t < 0) return [];
  const r = rng(mixSeed(seed, "pool"));
  const ripple = Array.from({ length: 4 }, () => ({ freq: r.range(1, 3), phase: r.range(0, TAU) }));
  const flames = Array.from({ length: 3 }, (_, i) => ({
    dx: lerp(-0.55, 0.55, i / 2) + r.range(-0.12, 0.12),
    height: r.range(18, 32),
    speed: r.range(0.006, 0.011),
    phase: r.range(0, TAU),
  }));
  const bubbles = Array.from({ length: 3 }, () => ({
    dx: r.range(-0.6, 0.6),
    phase: r.range(0, 900),
  }));
  const s = (params.scale ?? 1) * 1.2;
  const p = params.palette;
  const grow = easeOut(clamp(t / POOL_GROW_MS));
  const { x } = params;
  const g = params.groundY + 2 * s;
  const rx = 78 * s * grow;
  const wobble = (i: number) =>
    1 + ripple.reduce((sum, w) => sum + 0.015 * Math.sin(i * w.freq + t * 0.002 + w.phase), 0);
  const sketch = new Sketch();
  sketch.light(x, g - 6 * s, 90 * s * grow, p.main, 0.3, RANK.detail);
  sketch.polygon(ellipsePoints(x, g, rx, 13 * s * grow, 18, wobble), { fill: outer(p) });
  sketch.polygon(ellipsePoints(x, g, 50 * s * grow, 8 * s * grow, 16, wobble), {
    fill: body(p, 0.9),
  });
  sketch.polygon(
    ellipsePoints(x, g, 22 * s * grow, 3 * s * grow, 12),
    { fill: core(p, 0.5 + 0.2 * Math.sin(t * 0.004)) },
    RANK.form,
  );
  for (const f of flames) {
    const h = f.height * s * grow * (0.85 + 0.15 * Math.sin(t * f.speed + f.phase));
    const fx = x + f.dx * rx;
    const lean = 3 * s * Math.sin(t * f.speed * 0.7 + f.phase);
    sketch.polygon(flamePoints(fx, g, h, lean), { fill: body(p) }, RANK.form);
    sketch.polygon(flamePoints(fx, g, h * 0.5, lean * 0.5), { fill: core(p) }, RANK.detail);
  }
  for (const b of bubbles) {
    const age = (t + b.phase) % 900;
    sketch.circle(
      x + b.dx * rx,
      g - age * 0.04 * s,
      2.2 * s,
      { fill: core(p, 0.8 * Math.sin((Math.PI * age) / 900) * grow) },
      RANK.particle,
    );
  }
  return sketch.pieces;
}
