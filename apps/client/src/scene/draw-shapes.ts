import { BlurFilter, Container, Graphics } from "pixi.js";
import type { Shape } from "../vfx/display-list";
import { type FramePlan, type LightOp, lightRings, type PaintOp, planFrame } from "./plan";

/**
 * Draws a VFX display list (src/vfx/display-list.ts) with PixiJS, after plan.ts: the lights into one
 * layer under one shared blur, additive; the other shapes in order, one Graphics per run of the same
 * blend, reused from frame to frame.
 */

/** The shared blur's strength, in stage px: what turns a light's rings into a soft spot. */
const BLUR_STRENGTH = 14;

export class ShapeLayers {
  /** Under the shapes: every light of the frame (and the scene's own, the weapon's pulse). */
  readonly lights: Container;
  /** The frame's other shapes, in order. */
  readonly shapes: Container;
  /** The one blur of the scene, shared by every light. */
  readonly blur: BlurFilter;
  private readonly lightGraphics: Graphics;
  private readonly pool: Graphics[] = [];

  constructor() {
    this.blur = new BlurFilter({ strength: BLUR_STRENGTH, quality: 3, resolution: 0.5 });
    this.blur.blendMode = "add";
    this.lightGraphics = new Graphics();
    this.lights = new Container({ label: "vfx-lights", children: [this.lightGraphics] });
    this.lights.filters = [this.blur];
    this.lights.visible = false;
    this.shapes = new Container({ label: "vfx-shapes" });
  }

  /** The lights of a frame plus the scene's own. */
  drawLights(lights: readonly LightOp[]): void {
    const g = this.lightGraphics;
    g.clear();
    for (const light of lights) {
      for (const ring of lightRings(light)) {
        g.circle(light.x, light.y, ring.radius).fill({ color: light.color, alpha: ring.alpha });
      }
    }
    this.lights.visible = lights.length > 0;
  }

  /** The runs of a frame, each in a Graphics of its blend. */
  drawRuns(plan: FramePlan): void {
    plan.runs.forEach((run, index) => {
      let g = this.pool[index];
      if (!g) {
        g = new Graphics();
        this.pool.push(g);
        this.shapes.addChild(g);
      }
      g.clear();
      g.visible = true;
      g.blendMode = run.blend === "add" ? "add" : "normal";
      for (const op of run.ops) paint(g, op);
    });
    for (let i = plan.runs.length; i < this.pool.length; i++) {
      const g = this.pool[i];
      if (g?.visible) {
        g.clear();
        g.visible = false;
      }
    }
  }

  destroy(): void {
    this.lights.destroy({ children: true });
    this.shapes.destroy({ children: true });
    this.blur.destroy();
  }
}

function paint(g: Graphics, op: PaintOp): void {
  const geometry = op.geometry;
  if (geometry.kind === "circle") g.circle(geometry.x, geometry.y, geometry.radius);
  else g.poly(geometry.points as number[], geometry.kind === "polygon");
  if ("fill" in op) {
    g.fill({ color: op.fill.color, alpha: op.fill.alpha });
  } else {
    g.stroke({
      width: op.stroke.width,
      color: op.stroke.color,
      alpha: op.stroke.alpha,
      cap: "round",
      join: "round",
    });
  }
}

/**
 * Renders a VFX frame's shapes into the scene's layers: the lights (plus `extraLights`, the scene's
 * own) through the shared blur, the rest in order. Returns the plan, with what was drawn and what
 * went past the budget.
 */
export function drawShapes(
  layers: ShapeLayers,
  shapes: readonly Shape[],
  extraLights: readonly LightOp[] = [],
): FramePlan {
  const plan = planFrame(shapes);
  layers.drawLights([...extraLights, ...plan.lights]);
  layers.drawRuns(plan);
  return plan;
}
