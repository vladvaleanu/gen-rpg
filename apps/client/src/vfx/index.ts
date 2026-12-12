/**
 * The VFX library (docs/DESIGN.md, "VFX procedural"; PR 7.2): pure functions from a spell, the
 * fighters' points, a seed and a time to a display list (display-list.ts). No renderer here: the
 * scene (src/scene) draws the frames. No Math.random, no clock.
 */

export { capPieces, MAX_SHAPES } from "./budget";
export { type SpellCombination, spellCombinations } from "./combinations";
export {
  type CastContext,
  composeFrame,
  type Drawn,
  mergeCues,
  pulseWaitPieces,
  type SpellLike,
  type SpellTimeline,
  spellFrame,
  spellPieces,
  spellTimeline,
  type VfxEffect,
} from "./compose";
export {
  bodyUnit,
  burnPieces,
  DODGE_MS,
  dodgeFighterAlpha,
  dodgePieces,
  type Fighter,
  launchPieces,
  PIERCE_MS,
  piercePieces,
  SHIELD_BREAK_MS,
  SHIELD_FORM_MS,
  shieldBreakPieces,
  shieldPieces,
  slowPieces,
} from "./derived";
export * from "./display-list";
export { type Piece, type Pose, RANK, type Rank } from "./draw";
export {
  IMPACT_LAYERS,
  IMPACT_MS,
  type ImpactLayer,
  type ImpactParams,
  POOL_GROW_MS,
  poolPieces,
} from "./impacts";
export {
  DELAYED_PHASES,
  delayedApex,
  extendTrack,
  type MotionParams,
  motionPose,
  motionTrack,
  type SpellPath,
  stillTrack,
  type Track,
} from "./motions";
export { PALETTES, type Palette, palette } from "./palette";
export { mixSeed, rng, type Seed, spellSeed } from "./random";
export { SHAPE_LAYERS, type ShapeLayer, type ShapeParams } from "./shapes";
