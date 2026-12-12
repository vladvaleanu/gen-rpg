import type { Blend, Paint, Shape, Stroke } from "../vfx/display-list";

/**
 * How a VFX display list (src/vfx/display-list.ts) becomes drawing, before any renderer: pure, so
 * the mapping is tested as data. draw-shapes.ts then hands each part to PixiJS.
 *
 * - Every `light` goes to one layer, drawn through the scene's one shared blur, additive
 *   (docs/DESIGN.md, "VFX procedural": one blur filter, shared). That layer sits under the frame's
 *   other shapes: the glow around the core of an effect, not over it.
 * - The other shapes keep their order. Fill and stroke are separate paints (each with its own
 *   blend); consecutive paints with the same blend share one run, so a run is one PixiJS Graphics.
 * - The budget: at most `MAX_SHAPES` shapes a frame (~300 active particles); what comes after is
 *   not drawn, and counted.
 */

export const MAX_SHAPES = 300;

export interface LightOp {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
  readonly color: number;
  readonly alpha: number;
}

export type Geometry =
  | { readonly kind: "circle"; readonly x: number; readonly y: number; readonly radius: number }
  | { readonly kind: "polygon"; readonly points: readonly number[] }
  | { readonly kind: "polyline"; readonly points: readonly number[] };

export type PaintOp =
  | { readonly geometry: Geometry; readonly fill: Paint }
  | { readonly geometry: Geometry; readonly stroke: Stroke };

export interface Run {
  readonly blend: Blend;
  readonly ops: readonly PaintOp[];
}

export interface FramePlan {
  readonly lights: readonly LightOp[];
  readonly runs: readonly Run[];
  /** Shapes drawn (lights included). */
  readonly drawn: number;
  /** Shapes past the budget, not drawn. */
  readonly dropped: number;
}

const geometryOf = (shape: Exclude<Shape, { kind: "light" }>): Geometry => {
  switch (shape.kind) {
    case "circle":
      return { kind: "circle", x: shape.x, y: shape.y, radius: shape.radius };
    case "polygon":
      return { kind: "polygon", points: shape.points };
    case "polyline":
      return { kind: "polyline", points: shape.points };
  }
};

const visible = (paint: Paint | undefined): paint is Paint =>
  paint !== undefined && paint.alpha > 0;

/** The plan of a frame's shapes. */
export function planFrame(shapes: readonly Shape[], max = MAX_SHAPES): FramePlan {
  const lights: LightOp[] = [];
  const runs: { blend: Blend; ops: PaintOp[] }[] = [];
  const push = (blend: Blend, op: PaintOp) => {
    const last = runs[runs.length - 1];
    if (last && last.blend === blend) last.ops.push(op);
    else runs.push({ blend, ops: [op] });
  };
  const taken = shapes.slice(0, Math.max(0, max));
  for (const shape of taken) {
    if (shape.kind === "light") {
      if (shape.alpha > 0 && shape.radius > 0) {
        lights.push({
          x: shape.x,
          y: shape.y,
          radius: shape.radius,
          color: shape.color,
          alpha: shape.alpha,
        });
      }
      continue;
    }
    const geometry = geometryOf(shape);
    if (shape.kind !== "polyline" && visible(shape.fill)) {
      push(shape.fill.blend, { geometry, fill: shape.fill });
    }
    if (visible(shape.stroke) && shape.stroke.width > 0) {
      push(shape.stroke.blend, { geometry, stroke: shape.stroke });
    }
  }
  return { lights, runs, drawn: taken.length, dropped: shapes.length - taken.length };
}

/**
 * A soft light as concentric discs: the shared blur smooths the steps into a falloff, at any
 * radius, with a single filter. The rings add up to the light's alpha at its centre.
 */
export function lightRings(light: LightOp, steps = 3): { radius: number; alpha: number }[] {
  const out: { radius: number; alpha: number }[] = [];
  for (let step = 0; step < steps; step++) {
    out.push({ radius: (light.radius * (steps - step)) / steps, alpha: light.alpha / steps });
  }
  return out;
}
