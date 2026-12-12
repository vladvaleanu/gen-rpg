import type { Motion } from "@arena/runes";
import type { Point } from "./display-list";
import {
  clamp,
  direction,
  easeIn,
  easeOutCubic,
  flightEase,
  lerp,
  type Pose,
  progress,
  TAU,
} from "./draw";
import { mixSeed, rng, type Seed } from "./random";

/**
 * The motion layer (docs/DESIGN.md, "VFX procedural"): where a spell is during its flight. Each
 * motion is a pure function `(params, seed, t) → Pose`; the seed fixes its small variations
 * (the lift of a straight shot, the height of an arc, the turns of a spiral).
 */

/** The points the scene gives: launch point, landing point and the ground under the fighters. */
export interface SpellPath {
  /** Where the spell leaves the caster: the weapon's tip. */
  readonly from: Point;
  /** Where it lands: the target's chest. */
  readonly to: Point;
  /** The ground line (y) under both fighters: pools, eruptions and the ground light sit on it. */
  readonly groundY: number;
  /** The caster's chest, for the caster's own marks (shield, dodge). Default: `from`. */
  readonly caster?: Point;
}

export interface MotionParams {
  readonly path: SpellPath;
  /** The flight, from leaving the hand to the contact. */
  readonly durationMs: number;
}

/** A shape's whereabouts at flight time `t` (ms since it left the hand). */
export type Track = (t: number) => Pose;

/** Puls: the share of the flight spent rising, then hanging over the caster, then falling. */
export const DELAYED_PHASES = { rise: 0.3, hold: 0.55 } as const;

type Position = (k: number) => Point;

function straight(path: SpellPath, k: number): Point {
  return { x: lerp(path.from.x, path.to.x, k), y: lerp(path.from.y, path.to.y, k) };
}

const distance = (path: SpellPath) =>
  Math.hypot(path.to.x - path.from.x, path.to.y - path.from.y) || 1;

/** Fast and nearly straight, with a slight seeded lift (the angle of the shot). */
function fastStraight(path: SpellPath, seed: Seed): Position {
  const r = rng(mixSeed(seed, "fastStraight"));
  const lift = r.range(-6, 16);
  return (k) => {
    const e = flightEase(k);
    const p = straight(path, e);
    return { x: p.x, y: p.y - lift * Math.sin(Math.PI * e) };
  };
}

/** A lob: a parabola over the straight line, seeded height. */
function arc(path: SpellPath, seed: Seed): Position {
  const r = rng(mixSeed(seed, "arc"));
  const height = distance(path) * r.range(0.16, 0.26);
  return (k) => {
    const e = flightEase(k);
    const p = straight(path, e);
    return { x: p.x, y: p.y - height * 4 * e * (1 - e) };
  };
}

/** Coils around the straight line, wide in the middle and closed at both ends. */
function spiral(path: SpellPath, seed: Seed): Position {
  const r = rng(mixSeed(seed, "spiral"));
  const radius = r.range(22, 38);
  const turns = r.range(1.6, 2.6);
  const phase = r.range(0, TAU);
  const { dx, dy, nx, ny } = direction(path.from, path.to);
  return (k) => {
    const e = flightEase(k);
    const p = straight(path, e);
    const rad = radius * Math.sin(Math.PI * e) ** 0.7;
    const a = phase + turns * TAU * e;
    // A helix seen from the side: full sway across the line, a little along it.
    const side = rad * Math.sin(a);
    const along = rad * 0.35 * Math.cos(a);
    return { x: p.x + nx * side + dx * along, y: p.y + ny * side + dy * along };
  };
}

/** Starts slow and gathers speed, with a seeded sway that dies out. */
function slowAccelerating(path: SpellPath, seed: Seed): Position {
  const r = rng(mixSeed(seed, "slowAccelerating"));
  const sway = r.range(3, 9);
  const cycles = r.range(1.5, 2.5);
  const { nx, ny } = direction(path.from, path.to);
  return (k) => {
    const e = clamp(k) ** 2.2;
    const p = straight(path, e);
    const s = sway * Math.sin(TAU * cycles * k) * (1 - k);
    return { x: p.x + nx * s, y: p.y + ny * s };
  };
}

/** Where a Puls hangs while it waits: high over its caster, a little towards the target. */
export function delayedApex(path: SpellPath, seed: Seed): Point {
  const r = rng(mixSeed(seed, "delayed"));
  const toward = Math.sign(path.to.x - path.from.x) || 1;
  const top = Math.min(path.from.y, path.to.y) - r.range(190, 250);
  return { x: path.from.x + toward * r.range(10, 40), y: Math.max(60, top) };
}

/**
 * Puls: rises over the caster, hangs there (the target sees it coming), then crosses over and
 * comes down on the target, steeper and faster at the end.
 */
function delayed(path: SpellPath, seed: Seed): Position {
  const apex = delayedApex(path, seed);
  const r = rng(mixSeed(seed, "delayed-bob"));
  const bob = r.range(4, 9);
  const { rise, hold } = DELAYED_PHASES;
  // The fall: a quadratic curve from the apex, flat at first, vertical onto the target.
  const control = { x: path.to.x, y: apex.y };
  return (k) => {
    if (k <= rise) {
      const e = easeOutCubic(k / rise);
      return { x: lerp(path.from.x, apex.x, e), y: lerp(path.from.y, apex.y, e) };
    }
    if (k <= hold) {
      const h = (k - rise) / (hold - rise);
      return { x: apex.x, y: apex.y - bob * Math.sin(Math.PI * h) };
    }
    const s = easeIn((k - hold) / (1 - hold));
    const u = 1 - s;
    return {
      x: u * u * apex.x + 2 * u * s * control.x + s * s * path.to.x,
      y: u * u * apex.y + 2 * u * s * control.y + s * s * path.to.y,
    };
  };
}

const MOTIONS: Readonly<Record<Motion, (path: SpellPath, seed: Seed) => Position>> = {
  fastStraight,
  arc,
  spiral,
  slowAccelerating,
  delayed,
};

/** The heading at k, from the positions just before and after it. */
function heading(position: Position, k: number, fallback: number): number {
  const a = position(clamp(k - 0.004));
  const b = position(clamp(k + 0.004));
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return Math.hypot(dx, dy) < 1e-6 ? fallback : Math.atan2(dy, dx);
}

/** The pose of a motion at flight time `t` (clamped to the flight). */
export function motionPose(motion: Motion, params: MotionParams, seed: Seed, t: number): Pose {
  return motionTrack(motion, params, seed)(t);
}

/** A motion as a reusable track (the seeded parameters are drawn once). */
export function motionTrack(motion: Motion, params: MotionParams, seed: Seed): Track {
  const position = MOTIONS[motion](params.path, seed);
  const { from, to } = params.path;
  const straightAngle = Math.atan2(to.y - from.y, to.x - from.x);
  const { rise, hold } = DELAYED_PHASES;
  return (t) => {
    const k = progress(t, 0, params.durationMs);
    const p = position(k);
    // While a Puls hangs, it points down at what it will fall on.
    const hanging = motion === "delayed" && k > rise && k <= hold;
    const angle = hanging ? Math.PI / 2 : heading(position, k, straightAngle);
    return { x: p.x, y: p.y, angle };
  };
}

/**
 * The track past its end: the shape keeps its last heading and speed (a dodged spell crosses
 * the empty spot), without going below `floorY` (a falling Puls meets the ground).
 */
export function extendTrack(
  track: Track,
  durationMs: number,
  floorY = Number.POSITIVE_INFINITY,
): Track {
  const end = track(durationMs);
  const before = track(Math.max(0, durationMs - 16));
  const speed = Math.max(0.6, Math.hypot(end.x - before.x, end.y - before.y) / 16);
  return (t) => {
    if (t <= durationMs) return track(t);
    const d = (t - durationMs) * speed;
    return {
      x: end.x + Math.cos(end.angle) * d,
      y: Math.min(floorY, end.y + Math.sin(end.angle) * d),
      angle: end.angle,
    };
  };
}

/** A track that stays put: a Puls hanging between turns. */
export function stillTrack(pose: Pose): Track {
  return () => pose;
}
