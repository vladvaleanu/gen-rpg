import type { ElementId } from "@arena/runes";
import { Container, FillGradient, Graphics, Sprite, type Texture } from "pixi.js";
import type { FighterLook } from "./animation";
import { drawShadow } from "./backdrop";
import { bounds, clipAtX } from "./geometry";
import {
  anchor,
  FIGURE_SCALE,
  type FighterSpec,
  facing,
  GROUND_LIGHT,
  GROUND_Y,
  mirror,
} from "./layout";
import { elementTone, mixColor, tone } from "./palette";
import { type PieceDef, type PieceShape, RIGS, type RigDef } from "./rigs";

/**
 * One fighter on stage, drawn from its rig (rigs.ts): a tree of PixiJS containers, one per piece,
 * each turning around its own pivot. The tree exists twice: the body, in the three tones of
 * direction A, and the lit outline of C, the same pieces drawn only as an outline, white, tinted with
 * the element and faded toward the back, shown only in magic moments
 * (docs/design-system/visual-direction.md, "Lumina din C").
 */

/** The outline of the plates, in drawing units: the lit edge of direction A. */
const EDGE_WIDTH = 1.8;
/** The lit outline of C: 2–3 px on stage. */
const RIM_WIDTH = 2.8;
const RIM_LINE_WIDTH = 1.6;

const PLATE_TONES = {
  base: { fill: tone("panel-raised"), shade: tone("panel"), edge: tone("border") },
  steel: { fill: tone("border"), shade: tone("panel-raised"), edge: tone("border-strong") },
} as const;

/**
 * The lit outline's fade: opaque on the edge facing the spell, gone past the middle of each shape
 * (as the exploration's `xRim` gradients). White, so a tint gives it the element's colour.
 */
export function rimGradient(front: 1 | -1): FillGradient {
  return new FillGradient({
    type: "linear",
    start: { x: front === 1 ? 1 : 0, y: 0 },
    end: { x: front === 1 ? 0 : 1, y: 0.25 },
    colorStops: [
      { offset: 0, color: "rgba(255, 255, 255, 1)" },
      { offset: 0.55, color: "rgba(255, 255, 255, 0)" },
      { offset: 1, color: "rgba(255, 255, 255, 0)" },
    ],
    textureSpace: "local",
  });
}

function drawBody(g: Graphics, shape: PieceShape): void {
  switch (shape.kind) {
    case "plate": {
      const tones = PLATE_TONES[shape.tone];
      const points = shape.points as number[];
      g.poly(points).fill(tones.fill);
      const box = bounds(points);
      const shade = clipAtX(points, (box.minX + box.maxX) / 2, "right");
      if (shade.length >= 6) g.poly(shade).fill(tones.shade);
      g.poly(points).stroke({ width: EDGE_WIDTH, color: tones.edge, join: "round" });
      return;
    }
    case "hollow":
      g.poly(shape.points as number[]).fill(tone("bg"));
      return;
    case "line":
      g.poly(shape.points as number[], false).stroke({
        width: shape.width,
        color: tone(shape.color),
        alpha: shape.alpha ?? 1,
        cap: "round",
        join: "round",
      });
      return;
    case "magic":
      if (shape.line === undefined) g.poly(shape.points as number[]).fill(tone(shape.color));
      else
        g.poly(shape.points as number[], false).stroke({
          width: shape.line,
          color: tone(shape.color),
          cap: "round",
          join: "round",
        });
      return;
  }
}

function drawRim(g: Graphics, shape: PieceShape, gradient: FillGradient): void {
  if (shape.kind === "plate") {
    g.poly(shape.points as number[]).stroke({
      width: RIM_WIDTH,
      fill: gradient,
      join: "round",
    });
  } else if (shape.kind === "line" && shape.rim) {
    g.poly(shape.points as number[], false).stroke({
      width: RIM_LINE_WIDTH,
      fill: gradient,
      cap: "round",
    });
  }
}

function buildTree(
  rig: RigDef,
  piece: PieceDef,
  own: (piece: PieceDef) => Graphics,
  nodes: Map<string, Container>,
): Container {
  const node = new Container({ label: piece.id });
  node.pivot.set(piece.pivot[0], piece.pivot[1]);
  node.position.set(piece.pivot[0], piece.pivot[1]);
  const kids = rig.pieces.filter((kid) => kid.parent === piece.id);
  for (const kid of kids.filter((k) => k.behind)) node.addChild(buildTree(rig, kid, own, nodes));
  node.addChild(own(piece));
  for (const kid of kids.filter((k) => !k.behind)) node.addChild(buildTree(rig, kid, own, nodes));
  nodes.set(piece.id, node);
  return node;
}

export interface FighterLayers {
  readonly shadows: Container;
  readonly groundLights: Container;
  readonly fighters: Container;
}

export class FighterView {
  readonly spec: FighterSpec;
  private readonly rig: RigDef;
  private readonly root: Container;
  private readonly rim: Container;
  private readonly shadow: Graphics;
  private readonly pool: Sprite;
  private readonly bodyNodes = new Map<string, Container>();
  private readonly rimNodes = new Map<string, Container>();

  constructor(spec: FighterSpec, layers: FighterLayers, gradient: FillGradient, light: Texture) {
    this.spec = spec;
    this.rig = RIGS[spec.classId];
    const rootPiece = this.rig.pieces.find((piece) => piece.parent === null);
    if (!rootPiece) throw new Error(`rig ${spec.classId} has no root`);

    const body = buildTree(
      this.rig,
      rootPiece,
      (piece) => {
        const g = new Graphics();
        for (const shape of piece.shapes) drawBody(g, shape);
        return g;
      },
      this.bodyNodes,
    );
    this.rim = buildTree(
      this.rig,
      rootPiece,
      (piece) => {
        const g = new Graphics();
        for (const shape of piece.shapes) drawRim(g, shape, gradient);
        return g;
      },
      this.rimNodes,
    );
    this.rim.visible = false;

    this.root = new Container({ label: `fighter-${spec.side}` });
    this.root.addChild(body, this.rim);
    this.root.pivot.set(this.rig.foot.x, this.rig.foot.y);
    this.root.scale.set(mirror(spec.classId, spec.side) * FIGURE_SCALE, FIGURE_SCALE);
    const at = anchor(spec.side);
    this.root.position.set(at.x, at.y);
    layers.fighters.addChild(this.root);

    this.shadow = drawShadow(at.x, at.y, spec.side);
    layers.shadows.addChild(this.shadow);

    this.pool = new Sprite({ texture: light, anchor: 0.5, blendMode: "add", visible: false });
    this.pool.width = GROUND_LIGHT.rx * 2 * 0.8;
    this.pool.height = GROUND_LIGHT.ry * 2 * 0.9;
    this.pool.position.set(at.x, GROUND_Y);
    layers.groundLights.addChild(this.pool);
  }

  /**
   * Puts the pieces in the look's pose and lights what the look lights. `flash` is a VFX frame's
   * flash on this fighter (src/vfx/display-list.ts, `SceneCue`): when brighter, it lights the outline.
   */
  apply(look: FighterLook, flash?: { readonly color: number; readonly alpha: number }): void {
    for (const piece of this.rig.pieces) {
      const t = look.pose[piece.id];
      const rotation = ((t?.r ?? 0) * Math.PI) / 180;
      const x = piece.pivot[0] + (t?.x ?? 0);
      const y = piece.pivot[1] + (t?.y ?? 0);
      for (const nodes of [this.bodyNodes, this.rimNodes]) {
        const node = nodes.get(piece.id);
        if (!node) continue;
        node.rotation = rotation;
        node.position.set(x, y);
      }
    }
    const at = anchor(this.spec.side);
    this.root.position.set(at.x - facing(this.spec.side) * look.recoil, at.y);
    if (flash && flash.alpha > look.rim) this.setRim(flash.alpha, flash.color);
    else if (look.rimElement)
      this.setRim(
        look.rim,
        mixColor(
          elementTone(look.rimElement, "main"),
          elementTone(look.rimElement, "core"),
          look.rimHot,
        ),
      );
    else this.setRim(0, 0);
    this.setPool(look.pool, look.poolElement);
  }

  /** The lit outline at this strength, in this colour; 0 hides it. */
  private setRim(alpha: number, color: number): void {
    if (alpha <= 0.005) {
      this.rim.visible = false;
      return;
    }
    this.rim.visible = true;
    this.rim.alpha = Math.min(1, alpha);
    this.rim.tint = color;
  }

  private setPool(alpha: number, element: ElementId | null): void {
    if (alpha <= 0.005 || element === null) {
      this.pool.visible = false;
      return;
    }
    this.pool.visible = true;
    this.pool.tint = elementTone(element, "deep");
    this.pool.alpha = Math.min(1, alpha) * 0.7;
  }

  destroy(): void {
    this.root.destroy({ children: true });
    this.shadow.destroy();
    this.pool.destroy();
  }
}
