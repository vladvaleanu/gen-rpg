import { catalog } from "@arena/runes";
import type { Point } from "./display-list";
import {
  body,
  clamp,
  core,
  crystalPoints,
  direction,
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
  smooth,
  stroke,
  TAU,
  times,
} from "./draw";
import type { Palette } from "./palette";
import { mixSeed, rng, type Seed } from "./random";
import { ringPieces } from "./shapes";

/**
 * The marks the runes impose besides the three chosen layers (docs/DESIGN.md, the rune → visual
 * table): the caster's shield (Scut, Orbită), the dodge (Eschivă), the states on the target
 * (Arsură, Încetinire), the hit through a shield (Străpungere), and the launch. The pool (Bazin)
 * is in impacts.ts, next to the impact it grows from. Each is a pure `(params, seed, t) → pieces`.
 */

/** A fighter as the marks see it: the chest and the ground under the feet. */
export interface Fighter {
  readonly x: number;
  readonly y: number;
  readonly groundY: number;
}

/**
 * The fighter's size unit: chest to ground. The silhouette is about two units tall (head top at
 * y − 1.0, shoulders at y − 0.4, feet at the ground), as in the visual explorations.
 */
export function bodyUnit(fighter: Fighter): number {
  return Math.max(40, fighter.groundY - fighter.y);
}

// ---------- the launch ----------

export interface LaunchParams {
  readonly palette: Palette;
  /** The weapon's tip. */
  readonly at: Point;
  /** The launch length (150–300 ms, seeded by the composer). */
  readonly durationMs: number;
  readonly scale?: number;
}

/** The weapon pulses and the spell comes loose: a ring closes in, the core grows. */
export function launchPieces(params: LaunchParams, seed: Seed, t: number): Piece[] {
  if (t < 0 || t > params.durationMs) return [];
  const r = rng(mixSeed(seed, "launch"));
  const motes = times(r.int(4, 6), (i, n) => ({
    angle: (TAU * i) / n + r.range(-0.3, 0.3),
  }));
  const k = t / params.durationMs;
  const s = params.scale ?? 1;
  const p = params.palette;
  const { x, y } = params.at;
  const sketch = new Sketch();
  sketch.light(x, y, lerp(30, 70, k) * s, p.main, lerp(0.3, 0.8, k));
  sketch.circle(
    x,
    y,
    lerp(40, 10, easeIn(k)) * s,
    { stroke: stroke(p.main, 0.8 * k, 2 * s) },
    RANK.form,
  );
  for (const m of motes) {
    const d = lerp(50, 4, easeIn(k)) * s;
    sketch.circle(
      x + Math.cos(m.angle) * d,
      y + Math.sin(m.angle) * d,
      2.2 * s,
      { fill: fill(p.main, k) },
      RANK.particle,
    );
  }
  sketch.circle(x, y, lerp(3, 10, easeOut(k)) * s, { fill: core(p) });
  return sketch.pieces;
}

// ---------- Scut and Orbită: the shield on the caster ----------

export const SHIELD_FORM_MS = 220;

export interface ShieldParams {
  readonly palette: Palette;
  readonly fighter: Fighter;
  /** full = Scut; light = the smaller shield of Orbită alone. */
  readonly strength: "full" | "light";
  /** Orbită: the orbital ring turns around the caster. */
  readonly ring: boolean;
}

/**
 * The shield's outline, from the ground on one side over the head to the ground on the other:
 * a rounded dome, or a faceted one for an ice shield. `sc` scales it towards the chest.
 */
function domePoints(f: Fighter, ice: boolean, sc = 1): number[] {
  const h = bodyUnit(f);
  const X = (dx: number) => f.x + dx * h * sc;
  const Y = (dy: number) => f.y + dy * h * sc;
  const ground = f.groundY;
  if (ice) {
    return [
      X(-0.98),
      ground,
      X(-0.98),
      Y(-0.27),
      X(-0.58),
      Y(-1.07),
      X(0.58),
      Y(-1.07),
      X(0.98),
      Y(-0.27),
      X(0.98),
      ground,
    ];
  }
  const dome: number[] = [];
  const curve = (a: Point, c: Point, b: Point, from: number) => {
    for (let i = from; i <= 8; i++) {
      const s = i / 8;
      const u = 1 - s;
      dome.push(
        u * u * a.x + 2 * u * s * c.x + s * s * b.x,
        u * u * a.y + 2 * u * s * c.y + s * s * b.y,
      );
    }
  };
  const top = { x: X(0), y: Y(-1.23) };
  curve({ x: X(-0.95), y: ground }, { x: X(-0.95), y: Y(-1.1) }, top, 0);
  curve(top, { x: X(0.95), y: Y(-1.1) }, { x: X(0.95), y: ground }, 1);
  return dome;
}

/** The point at a share `u` of a polyline's length. */
function pointAlong(points: readonly number[], u: number): Point {
  const lengths: number[] = [];
  let total = 0;
  for (let i = 2; i + 1 < points.length; i += 2) {
    const d = Math.hypot(
      (points[i] ?? 0) - (points[i - 2] ?? 0),
      (points[i + 1] ?? 0) - (points[i - 1] ?? 0),
    );
    lengths.push(d);
    total += d;
  }
  let left = clamp(u) * total;
  for (const [j, d] of lengths.entries()) {
    if (left <= d || j === lengths.length - 1) {
      const k = d > 0 ? clamp(left / d) : 0;
      const i = j * 2;
      return {
        x: lerp(points[i] ?? 0, points[i + 2] ?? 0, k),
        y: lerp(points[i + 1] ?? 0, points[i + 3] ?? 0, k),
      };
    }
    left -= d;
  }
  return { x: points[0] ?? 0, y: points[1] ?? 0 };
}

/**
 * The shield in the element's palette: a dome with embers for fire, a faceted ice dome for an
 * element whose shields are ice (catalog: `iceShields`). Forms in 220 ms, then idles; every
 * movement after that is periodic.
 */
export function shieldPieces(params: ShieldParams, seed: Seed, t: number): Piece[] {
  if (t < 0) return [];
  const r = rng(mixSeed(seed, "shield"));
  const embers = Array.from({ length: 3 }, (_, i) => ({
    phase: (TAU * i) / 3 + r.range(-0.4, 0.4),
  }));
  const spin = r.range(0.0012, 0.002) * r.sign();
  const shimmer = r.range(0, TAU);
  const glintEvery = r.range(1400, 2000);
  const p = params.palette;
  const f = params.fighter;
  const h = bodyUnit(f);
  const grow = easeOutCubic(clamp(t / SHIELD_FORM_MS));
  const a = (params.strength === "full" ? 1 : 0.6) * grow;
  const width = params.strength === "full" ? 2.2 : 1.6;
  // Grows from the chest: scale the outline towards it.
  const sc = 0.85 + 0.15 * grow;
  const X = (dx: number) => f.x + dx * h * sc;
  const Y = (dy: number) => f.y + dy * h * sc;
  const ground = f.groundY;
  const ice = catalog.elements[p.element].iceShields;
  const breathe = 0.85 + 0.15 * Math.sin(t * 0.004 + shimmer);
  const sketch = new Sketch();

  if (ice) {
    const W = 0.98;
    sketch.polygon(domePoints(f, true, sc), {
      fill: fill(p.deep, 0.4 * a),
      stroke: stroke(p.main, a * breathe, width),
    });
    const facet = stroke(p.core, 0.6 * a, 1, "add");
    sketch.polyline([X(-W), Y(-0.27), X(W), Y(-0.27)], facet, RANK.detail);
    sketch.polyline([X(-0.58), Y(-1.07), X(0), Y(-0.27), X(0.58), Y(-1.07)], facet, RANK.detail);
    sketch.polyline([X(0), Y(-0.27), X(0), ground], facet, RANK.detail);
    sketch.polyline([X(-W), Y(0.37), X(W), Y(0.37)], facet, RANK.detail);
    // A glint runs along the top edge now and then.
    const g = (t % glintEvery) / 500;
    if (g < 1) {
      const gx = lerp(-0.58, 0.58, g);
      sketch.polyline(
        [X(gx - 0.08), Y(-1.07), X(gx + 0.08), Y(-1.07)],
        stroke(p.core, a * Math.sin(Math.PI * g), 2.4, "add"),
        RANK.detail,
      );
    }
  } else {
    sketch.polygon(domePoints(f, false, sc), {
      fill: fill(p.deep, 0.14 * a),
      stroke: stroke(p.main, a * breathe, width),
    });
    const cx = f.x;
    const cy = Y(0.2);
    const rx = 1.07 * h * sc;
    const ry = 0.23 * h * sc;
    sketch.polygon(
      ellipsePoints(cx, cy, rx, ry, 24),
      { stroke: stroke(p.main, 0.8 * a, 2) },
      RANK.form,
    );
    for (const e of embers) {
      const angle = e.phase + spin * t;
      sketch.circle(
        cx + Math.cos(angle) * rx,
        cy + Math.sin(angle) * ry,
        4.5,
        { fill: core(p, a) },
        RANK.detail,
      );
    }
  }
  if (params.ring) {
    sketch.add(ringPieces(p, { x: f.x, y: Y(0.05) }, 1.0 * h * sc, seed, t, grow));
  }
  return sketch.pieces;
}

export const SHIELD_BREAK_MS = 320;

export interface ShieldBreakParams {
  readonly palette: Palette;
  readonly fighter: Fighter;
}

/** A shield that breaks (an explosion on an ice shield): the dome flies apart in shards. */
export function shieldBreakPieces(params: ShieldBreakParams, seed: Seed, t: number): Piece[] {
  if (t < 0 || t > SHIELD_BREAK_MS) return [];
  const r = rng(mixSeed(seed, "shieldBreak"));
  const shards = times(r.int(9, 12), (i, n) => ({
    at: lerp(0.06, 0.94, i / (n - 1)) + r.range(-0.03, 0.03),
    speed: r.range(0.25, 0.45),
    size: r.range(6, 12),
    spin: r.range(-5, 5),
  }));
  const p = params.palette;
  const f = params.fighter;
  const k = t / SHIELD_BREAK_MS;
  const ice = catalog.elements[p.element].iceShields;
  const outline = domePoints(f, ice);
  const sketch = new Sketch();
  sketch.polyline(outline, stroke(p.core, 1 - clamp(t / 100), 2.5, "add"), RANK.form);
  for (const sh of shards) {
    // Each shard leaves its place on the outline, away from the chest, and falls.
    const start = pointAlong(outline, sh.at);
    const away = Math.atan2(start.y - f.y, start.x - f.x);
    const dist = sh.speed * t;
    const pose = {
      x: start.x + Math.cos(away) * dist,
      y: start.y + Math.sin(away) * dist + 0.0012 * t * t,
      angle: away + sh.spin * k,
    };
    sketch.polygon(
      place(pose, 1, [-sh.size, -sh.size * 0.4, sh.size, 0, -sh.size * 0.6, sh.size * 0.5]),
      { fill: ice ? body(p, 1 - k) : outer(p, 1.6 * (1 - k)) },
      RANK.form,
    );
  }
  return sketch.pieces;
}

// ---------- Eschivă: the fighter comes apart and comes back ----------

export const DODGE_MS = 600;
const DODGE_OUT = 0.45;
const DODGE_BACK = 0.55;

export interface DodgeParams {
  readonly palette: Palette;
  readonly fighter: Fighter;
  /** −1 or 1: the side the motes drift to (away from the attack). */
  readonly away: number;
}

/** How opaque the fighter is during the dodge: the scene fades the cut-out with it. */
export function dodgeFighterAlpha(t: number): number {
  if (t <= 0 || t >= DODGE_MS) return 1;
  const k = t / DODGE_MS;
  if (k < DODGE_OUT) return 1 - 0.9 * easeOut(k / DODGE_OUT);
  if (k < DODGE_BACK) return 0.1;
  return 0.1 + 0.9 * smooth((k - DODGE_BACK) / (1 - DODGE_BACK));
}

/**
 * Eschivă (docs/DESIGN.md: "personajul se destramă și reapare"): motes leave the silhouette's
 * outline, drift away from the attack, and come back to it as the fighter reappears.
 */
export function dodgePieces(params: DodgeParams, seed: Seed, t: number): Piece[] {
  if (t < 0 || t > DODGE_MS) return [];
  const r = rng(mixSeed(seed, "dodge"));
  const f = params.fighter;
  const h = bodyUnit(f);
  const motes = Array.from({ length: r.int(18, 24) }, () => {
    let hx: number;
    let hy: number;
    if (r.next() < 0.3) {
      const angle = r.range(0, TAU);
      hx = f.x + Math.cos(angle) * 0.25 * h;
      hy = f.y - 0.77 * h + Math.sin(angle) * 0.25 * h;
    } else {
      const v = r.next();
      hx = f.x + r.sign() * lerp(0.25, 0.48, v) * h;
      hy = lerp(f.y - 0.4 * h, f.groundY, v);
    }
    return {
      hx,
      hy,
      drift: r.range(0.4, 1),
      rise: r.range(-0.3, 1),
      size: r.range(3.5, 6),
      turn: r.range(0, TAU),
    };
  });
  const p = params.palette;
  const k = t / DODGE_MS;
  const side = params.away < 0 ? -1 : 1;
  const sketch = new Sketch();
  for (const [i, m] of motes.entries()) {
    const out = easeOut(clamp(k / DODGE_OUT));
    const back = easeOutCubic(clamp((k - DODGE_BACK) / (1 - DODGE_BACK)));
    const far = { x: m.hx + side * m.drift * 60, y: m.hy - m.rise * 30 };
    const x = lerp(lerp(m.hx, far.x, out), m.hx, back);
    const y = lerp(lerp(m.hy, far.y, out), m.hy, back);
    let alpha = k < DODGE_BACK ? 1 - 0.8 * out : 0.2 + 0.8 * back;
    alpha *= 1 - smooth(clamp((k - 0.85) / 0.15));
    const paint =
      i % 4 === 0 ? core(p, alpha) : i % 2 === 0 ? body(p, alpha) : outer(p, alpha * 1.6);
    sketch.polygon(
      place({ x, y, angle: m.turn + k * 3 }, m.size, [-1, 0, 0, -1, 1, 0, 0, 1]),
      { fill: paint },
      i < 10 ? RANK.form : RANK.particle,
    );
  }
  return sketch.pieces;
}

// ---------- Arsură and Încetinire: states on the target ----------

export interface MarkParams {
  readonly palette: Palette;
  readonly fighter: Fighter;
}

/** Arsură: small flames on the shoulders and the head, with embers going up. */
export function burnPieces(params: MarkParams, seed: Seed, t: number): Piece[] {
  if (t < 0) return [];
  const r = rng(mixSeed(seed, "burn"));
  const spots = [
    { dx: -0.22, dy: -0.33, h: 0.42 },
    { dx: 0.2, dy: -0.33, h: 0.38 },
    { dx: 0.02, dy: -1.0, h: 0.5 },
  ].map((spot) => ({
    dx: spot.dx + r.range(-0.04, 0.04),
    dy: spot.dy + r.range(-0.03, 0.03),
    h: spot.h * r.range(0.9, 1.1),
    speed: r.range(0.008, 0.014),
    phase: r.range(0, TAU),
  }));
  const embers = Array.from({ length: 3 }, (_, i) => ({
    spot: i,
    phase: r.range(0, 700),
    sway: r.range(0, TAU),
  }));
  const p = params.palette;
  const f = params.fighter;
  const h = bodyUnit(f);
  const ignite = easeOut(clamp(t / 180));
  const sketch = new Sketch();
  for (const spot of spots) {
    const x = f.x + spot.dx * h;
    const y = f.y + spot.dy * h;
    const height = spot.h * h * ignite * (0.85 + 0.15 * Math.sin(t * spot.speed + spot.phase));
    const lean = 0.08 * h * Math.sin(t * spot.speed * 0.6 + spot.phase);
    sketch.polygon(flamePoints(x, y, height, lean), { fill: body(p, ignite) });
    sketch.polygon(
      flamePoints(x, y, height * 0.5, lean * 0.5),
      { fill: core(p, ignite) },
      RANK.form,
    );
  }
  for (const e of embers) {
    const spot = spots[e.spot];
    if (!spot) continue;
    const age = (t + e.phase) % 700;
    sketch.circle(
      f.x + spot.dx * h + 4 * Math.sin(age * 0.01 + e.sway),
      f.y + spot.dy * h - spot.h * h - age * 0.05,
      2,
      { fill: core(p, 0.8 * Math.sin((Math.PI * age) / 700) * ignite) },
      RANK.particle,
    );
  }
  return sketch.pieces;
}

/** Încetinire: rime on the hands and at the feet, and cold motes falling slowly. */
export function slowPieces(params: MarkParams, seed: Seed, t: number): Piece[] {
  if (t < 0) return [];
  const r = rng(mixSeed(seed, "slow"));
  const crystals = [
    { dx: -0.1, angle: -0.6, h: 0.23 },
    { dx: 0, angle: 0, h: 0.3 },
    { dx: 0.1, angle: 0.6, h: 0.22 },
  ];
  const hands = [-1, 1].map((side) => ({
    x: side * 0.38 + r.range(-0.03, 0.03),
    y: 0.3 + r.range(-0.03, 0.03),
    sizes: crystals.map(() => r.range(0.85, 1.15)),
  }));
  const motes = Array.from({ length: 3 }, () => ({
    dx: r.range(-0.45, 0.45),
    phase: r.range(0, 1400),
  }));
  const breatheAt = r.range(0, TAU);
  const p = params.palette;
  const f = params.fighter;
  const h = bodyUnit(f);
  const grow = easeOutCubic(clamp(t / 200));
  const breathe = 0.85 + 0.15 * Math.sin(t * 0.003 + breatheAt);
  const sketch = new Sketch();
  for (const hand of hands) {
    const hx = f.x + hand.x * h;
    const hy = f.y + hand.y * h;
    crystals.forEach((c, i) => {
      const size = hand.sizes[i] ?? 1;
      sketch.polygon(
        crystalPoints(hx + c.dx * h, hy, c.h * 1.4 * h * size * grow, 0.13 * h, c.angle),
        {
          fill: body(p, breathe * grow),
        },
      );
    });
  }
  const rime = stroke(p.core, 0.8 * grow, 1.6, "add");
  for (const side of [-1, 1]) {
    sketch.polyline(
      [
        f.x + side * 0.45 * h,
        f.groundY,
        f.x + side * 0.32 * h,
        f.groundY - 0.4 * h * grow,
        f.x + side * 0.18 * h,
        f.groundY,
      ],
      rime,
      RANK.form,
    );
  }
  for (const m of motes) {
    const age = (t + m.phase) % 1400;
    sketch.circle(
      f.x + m.dx * h,
      f.y - 0.6 * h + age * 0.03,
      2,
      { fill: core(p, 0.7 * Math.sin((Math.PI * age) / 1400) * grow) },
      RANK.particle,
    );
  }
  return sketch.pieces;
}

// ---------- Străpungere: the hit goes through ----------

export const PIERCE_MS = 260;

export interface PierceParams {
  readonly palette: Palette;
  readonly from: Point;
  /** The target's chest. */
  readonly to: Point;
  readonly groundY: number;
  /** The target's shield, when it has one: the hit breaks through it, in the shield's tones. */
  readonly shield?: Palette;
  readonly scale?: number;
}

/**
 * Străpungere (docs/DESIGN.md: "lovitura trece vizibil prin scut"): the hit comes out behind the
 * target as a streak, a ring marks the exit, and a shield in the way shows the breach.
 */
export function piercePieces(params: PierceParams, seed: Seed, t: number): Piece[] {
  if (t < 0 || t > PIERCE_MS) return [];
  const r = rng(mixSeed(seed, "pierce"));
  const reach = r.range(170, 230);
  const cracks = Array.from({ length: 4 }, (_, i) => ({
    angle: [0.6, -0.6, 2.5, -2.5][i] ?? 0,
    length: r.range(14, 24),
  }));
  const bits = Array.from({ length: 3 }, () => ({
    speed: r.range(0.3, 0.6),
    side: r.range(-12, 12),
  }));
  const s = params.scale ?? 1;
  const p = params.palette;
  const k = t / PIERCE_MS;
  const fade = 1 - k;
  const { dx, dy, nx, ny } = direction(params.from, params.to);
  const heading = Math.atan2(dy, dx);
  const h = Math.max(40, params.groundY - params.to.y);
  const breach = { x: params.to.x - dx * 0.95 * h, y: params.to.y - dy * 0.95 * h };
  const start = params.shield ? breach : params.to;
  const far = reach * s * easeOut(k);
  const head = { x: params.to.x + dx * far, y: params.to.y + dy * far };
  const tail = { x: lerp(start.x, head.x, 0.55 * k), y: lerp(start.y, head.y, 0.55 * k) };
  const streak = (w: number) => [
    tail.x + nx * w,
    tail.y + ny * w,
    head.x,
    head.y,
    tail.x - nx * w,
    tail.y - ny * w,
  ];
  const sketch = new Sketch();
  sketch.polygon(streak(12 * s), { fill: body(p, fade) });
  sketch.polygon(streak(5 * s), { fill: core(p, fade) });
  sketch.circle(head.x, head.y, 6 * s, { fill: core(p, fade) });
  sketch.light(head.x, head.y, 55 * s, p.main, 0.7 * fade);
  const ring = (at: Point, ry: number) =>
    place({ x: at.x, y: at.y, angle: heading }, 1, ellipsePoints(0, 0, 5 * s, ry, 16));
  const exit = { x: params.to.x + dx * 0.35 * h, y: params.to.y + dy * 0.35 * h };
  sketch.polygon(
    ring(exit, lerp(18, 34, easeOut(k)) * s),
    { stroke: stroke(p.main, fade, 2.5 * s) },
    RANK.form,
  );
  if (params.shield) {
    const sp = params.shield;
    sketch.polygon(ring(breach, lerp(20, 30, easeOut(k)) * s), {
      stroke: stroke(sp.main, fade, 3 * s),
    });
    for (const c of cracks) {
      const a = heading + Math.PI / 2 + c.angle;
      sketch.polyline(
        [
          breach.x,
          breach.y,
          breach.x + Math.cos(a) * c.length * s,
          breach.y + Math.sin(a) * c.length * s,
        ],
        stroke(sp.core, fade, 1.4 * s, "add"),
        RANK.detail,
      );
    }
    for (const b of bits) {
      const d = b.speed * t;
      sketch.polygon(
        place(
          {
            x: breach.x + dx * d + nx * b.side,
            y: breach.y + dy * d + ny * b.side,
            angle: heading + k * 4,
          },
          s,
          [-5, -2, 5, 0, -5, 2],
        ),
        { fill: body(sp, fade) },
        RANK.particle,
      );
    }
  }
  return sketch.pieces;
}
