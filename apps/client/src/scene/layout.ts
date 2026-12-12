import type { ClassId } from "@arena/runes";
import { motion } from "../theme/tokens";
import { type Point, STAGE } from "../vfx/display-list";
import type { Side } from "./fighters";
import { worldPoint } from "./pose";
import { type PiecePoint, POSES, type PoseName, RIGS } from "./rigs";

export { type FighterSpec, SIDES, type Side } from "./fighters";

/**
 * Where things stand on the stage (1280 × 720, y down), for the scene and for the VFX library
 * (PR 7.2), which receives its `from` and `to` points from here.
 *
 * The places come from the battle mockup (docs/design-archive/mockups/rev3-2026-12-11/
 * Lupta-alegere, 1440 × 900; docs/screens/05-lupta.md, "Regiuni": the fighters at about y 570),
 * brought to the stage the way the scene shows it: the whole stage fits the screen (contain, scale
 * 1.125 at 1440 × 900) and the backdrop runs on past its edges, so no screen shape shows a border.
 */

export { STAGE };

/** The line the fighters stand on. */
export const GROUND_Y = 470;
/** The horizon: the mountains end, the ground begins (the ground line). */
export const HORIZON_Y = 422;
/** The stone floor of the arena, an ellipse around the duel. */
export const FLOOR = { x: 640, y: 476, rx: 534, ry: 70 } as const;
/** The inner ring of the floor, dotted. */
export const FLOOR_RING = { rx: 418, ry: 50 } as const;
/** The two stone pillars at the ends of the floor: their left edge, top and bottom. */
export const PILLARS = [
  { x: 107, top: 351, bottom: 478 },
  { x: 1152, top: 351, bottom: 478 },
] as const;
export const PILLAR_WIDTH = 21;
/**
 * The moon: a matte disc, high in the middle, between the two name plates of the battle screen and
 * under the turn, so the HUD never covers it (at 1440 × 900 and at 1280 × 720).
 */
export const MOON = { x: 640, y: 178, radius: 38, halo: 100 } as const;

/** The middle of each fighter's feet. Your fighter stands on the left (05-lupta.md). */
export const FIGHTER_X: Readonly<Record<Side, number>> = { left: 320, right: 960 };

/** Stage pixels per unit of the cut-out drawings (rigs.ts): the Mage stands ~200 px tall. */
export const FIGURE_SCALE = 0.88;

/** How far a hit fighter recoils, away from the spell (docs/design-system/motion.md: 6–8 px). */
export const RECOIL_PX = (motion.recoilPx.min + motion.recoilPx.max) / 2;

/** The light spot on the ground: an ellipse this wide, this flat (rig.mjs, `pool`). */
export const GROUND_LIGHT = { rx: 120, ry: 20 } as const;

/** The damage number stands this far above the head, then rises 16 px (motion.md). */
export const DAMAGE_NUMBER = { above: 18, rise: 16 } as const;

export const opposite = (side: Side): Side => (side === "left" ? "right" : "left");

/** +1 when a fighter on this side looks right, toward the opponent; −1 on the right. */
export const facing = (side: Side): 1 | -1 => (side === "left" ? 1 : -1);

/** The middle of the feet of the fighter on `side`, on the ground line. */
export function anchor(side: Side): Point {
  return { x: FIGHTER_X[side], y: GROUND_Y };
}

/** −1 when the drawing must be mirrored to face the opponent (the Knight on the left). */
export function mirror(classId: ClassId, side: Side): 1 | -1 {
  return facing(side) === RIGS[classId].faces ? 1 : -1;
}

/** A point of a fighter's drawing, in a pose, on the stage. */
export function figurePoint(
  classId: ClassId,
  side: Side,
  point: PiecePoint,
  pose: PoseName = "idle",
): Point {
  return drawingToStage(classId, side, worldPoint(RIGS[classId], POSES[classId][pose], point));
}

/**
 * A point in a fighter's drawing units (already posed) on the stage, with the fighter `recoil` px
 * thrown back, away from its opponent.
 */
export function drawingToStage(
  classId: ClassId,
  side: Side,
  local: { readonly x: number; readonly y: number },
  recoil = 0,
): Point {
  const foot = RIGS[classId].foot;
  return {
    x:
      FIGHTER_X[side] -
      facing(side) * recoil +
      mirror(classId, side) * (local.x - foot.x) * FIGURE_SCALE,
    y: GROUND_Y + (local.y - foot.y) * FIGURE_SCALE,
  };
}

/** Where a spell leaves a fighter on `side`: its weapon, raised in the cast pose. */
export function spellFrom(classId: ClassId, side: Side): Point {
  return figurePoint(classId, side, RIGS[classId].weapon, "cast");
}

/** Where a spell reaches a fighter on `side`: the chest. */
export function spellTo(classId: ClassId, side: Side): Point {
  return figurePoint(classId, side, RIGS[classId].chest);
}

/** Where the damage number appears over a fighter on `side` (its bottom middle). */
export function damageNumberAt(classId: ClassId, side: Side): Point {
  const head = figurePoint(classId, side, RIGS[classId].head);
  return { x: head.x, y: head.y - DAMAGE_NUMBER.above };
}
