/**
 * What a VFX layer draws: plain shapes in stage coordinates, with no renderer behind them.
 * The scene (src/scene, PR 7.1) turns a frame into PixiJS drawing; the VFX library (src/vfx, PR 7.2)
 * produces frames as pure functions `(params, seed, t) → Frame`, so tests compare them as data.
 */

/** The stage: 1280 × 720, y grows downwards. The scene scales it to fit. */
export const STAGE = { width: 1280, height: 720 } as const;

export interface Point {
  readonly x: number;
  readonly y: number;
}

export type Blend = "normal" | "add";

export interface Paint {
  /** 0xRRGGBB, from the element's palette. */
  readonly color: number;
  readonly alpha: number;
  readonly blend: Blend;
}

export interface Stroke extends Paint {
  readonly width: number;
}

export type Shape =
  | {
      readonly kind: "circle";
      readonly x: number;
      readonly y: number;
      readonly radius: number;
      readonly fill?: Paint;
      readonly stroke?: Stroke;
    }
  | {
      readonly kind: "polygon";
      /** Flat list x0, y0, x1, y1, … */
      readonly points: readonly number[];
      readonly fill?: Paint;
      readonly stroke?: Stroke;
    }
  | {
      readonly kind: "polyline";
      readonly points: readonly number[];
      readonly stroke: Stroke;
    }
  | {
      /** A soft spot of light: drawn through the scene's one shared blur, additive. */
      readonly kind: "light";
      readonly x: number;
      readonly y: number;
      readonly radius: number;
      readonly color: number;
      readonly alpha: number;
    };

/** What a frame asks of the whole scene. */
export interface SceneCue {
  /** Screen shake offset in px (2–4 px at an impact). */
  readonly shake?: Point;
  /** The 60 ms hit-stop: the scene holds still. */
  readonly hitStop?: boolean;
  /** The target's short flash, in the element's colour. */
  readonly flash?: {
    readonly side: "caster" | "target";
    readonly color: number;
    readonly alpha: number;
  };
  /** A light on the fighters' ground, warm or cold, that goes with the spell. */
  readonly groundLight?: { readonly x: number; readonly color: number; readonly alpha: number };
}

export interface Frame {
  /** Drawn in order, back to front. */
  readonly shapes: readonly Shape[];
  readonly cue: SceneCue;
}
