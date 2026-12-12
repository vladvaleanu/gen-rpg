import { motion } from "../theme/tokens";

/**
 * The design system's curves (docs/design-system/motion.md, "Curbe"), evaluated in code so the
 * scene moves on the same curves as the interface. Pure.
 */

export type Easing = (t: number) => number;

export const clamp01 = (t: number): number => Math.min(1, Math.max(0, t));

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** A CSS `cubic-bezier(x1, y1, x2, y2)` as a function of progress, 0 → 0 and 1 → 1. */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number): Easing {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const sampleX = (s: number) => ((ax * s + bx) * s + cx) * s;
  const sampleY = (s: number) => ((ay * s + by) * s + cy) * s;
  const slopeX = (s: number) => (3 * ax * s + 2 * bx) * s + cx;
  return (t: number) => {
    const x = clamp01(t);
    if (x === 0 || x === 1) return x;
    // Newton's method first, bisection if the slope is too flat.
    let s = x;
    for (let i = 0; i < 6; i++) {
      const error = sampleX(s) - x;
      if (Math.abs(error) < 1e-5) return sampleY(s);
      const slope = slopeX(s);
      if (Math.abs(slope) < 1e-6) break;
      s -= error / slope;
    }
    let lo = 0;
    let hi = 1;
    s = x;
    for (let i = 0; i < 30; i++) {
      const value = sampleX(s);
      if (Math.abs(value - x) < 1e-5) break;
      if (value < x) lo = s;
      else hi = s;
      s = (lo + hi) / 2;
    }
    return sampleY(s);
  };
}

/** `cubic-bezier(0.2, 0.7, 0.2, 1)` → the function. */
export function parseCubicBezier(css: string): Easing {
  const match = css.match(/cubic-bezier\(([^)]+)\)/);
  const values = (match?.[1] ?? "").split(",").map((part) => Number(part.trim()));
  if (values.length !== 4 || values.some((value) => Number.isNaN(value))) {
    throw new Error(`not a cubic-bezier: ${css}`);
  }
  const [x1 = 0, y1 = 0, x2 = 1, y2 = 1] = values;
  return cubicBezier(x1, y1, x2, y2);
}

/** The curves of `motion.easing`, as functions. */
export const ease = {
  standard: parseCubicBezier(motion.easing.standard),
  enter: parseCubicBezier(motion.easing.enter),
  exit: parseCubicBezier(motion.easing.exit),
  flight: parseCubicBezier(motion.easing.flight),
  liquid: parseCubicBezier(motion.easing.liquid),
} as const satisfies Record<keyof typeof motion.easing, Easing>;
