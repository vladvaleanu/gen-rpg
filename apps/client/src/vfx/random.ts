import { hashSeed } from "@arena/runes";

/**
 * Seeded randomness for the effects. No Math.random and no clock: a layer draws the same thing for
 * the same `(params, seed, t)`. Particles take their traits from `(seed, index)` and are evaluated
 * in closed form at `t`, so any frame can be drawn on its own, in any order.
 */

/** A 32-bit seed. */
export type Seed = number;

/** The visual seed of a spell: its stored seed (the spell hash, or `class:ability`), hashed. */
export function spellSeed(spell: { readonly seed: string }): Seed {
  return hashSeed(`vfx:${spell.seed}`);
}

/** A seed for a named part of an effect, independent of its siblings. */
export function mixSeed(seed: Seed, salt: number | string): Seed {
  const text = typeof salt === "number" ? `#${salt}` : salt;
  let hash = seed >>> 0;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  // A final avalanche, so neighbouring salts give unrelated seeds.
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x85ebca6b);
  hash ^= hash >>> 13;
  hash = Math.imul(hash, 0xc2b2ae35);
  hash ^= hash >>> 16;
  return hash >>> 0;
}

export interface Rng {
  /** In [0, 1). */
  next(): number;
  /** In [min, max). */
  range(min: number, max: number): number;
  /** An integer in [min, max]. */
  int(min: number, max: number): number;
  /** −1 or 1. */
  sign(): number;
}

/** mulberry32. */
export function rng(seed: Seed): Rng {
  let state = seed >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    range: (min, max) => min + (max - min) * next(),
    int: (min, max) => min + Math.floor(next() * (max - min + 1)),
    sign: () => (next() < 0.5 ? -1 : 1),
  };
}
