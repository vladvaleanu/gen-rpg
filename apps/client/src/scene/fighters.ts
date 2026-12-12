import { CLASSES, type ClassId } from "@arena/runes";

/**
 * Who stands on stage, and where: the scene's only input from the game. Kept apart from the
 * drawings, so the battle screen can name its fighters without loading the scene.
 */

export type Side = "left" | "right";
export const SIDES: readonly Side[] = ["left", "right"];

export interface FighterSpec {
  readonly classId: ClassId;
  readonly side: Side;
}

const isClassId = (id: string): id is ClassId => Object.hasOwn(CLASSES, id);

/**
 * The fighters on stage from the room's seats: yours on the left, the opponent on the right
 * (docs/screens/05-lupta.md). A seat not taken yet, or an unknown class, stays empty.
 */
export function fightersOnStage(
  me: { readonly classId: string } | undefined,
  opponent: { readonly classId: string } | undefined,
): FighterSpec[] {
  const out: FighterSpec[] = [];
  if (me && isClassId(me.classId)) out.push({ classId: me.classId, side: "left" });
  if (opponent && isClassId(opponent.classId)) {
    out.push({ classId: opponent.classId, side: "right" });
  }
  return out;
}
