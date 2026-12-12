import type { Shape } from "./display-list";
import type { Piece } from "./draw";

/**
 * The particle budget (docs/DESIGN.md, "VFX procedural": at most ~300 particles active at once).
 * Every shape counts. Over the budget, the least important pieces go first (lowest rank; within a
 * rank, the ones drawn last), and the rest keep their drawing order.
 */
export const MAX_SHAPES = 300;

export function capPieces(pieces: readonly Piece[], budget: number = MAX_SHAPES): Shape[] {
  const limit = Math.max(0, Math.floor(budget));
  if (pieces.length <= limit) return pieces.map((piece) => piece.shape);
  const ranked = pieces
    .map((piece, index) => ({ rank: piece.rank, index }))
    .sort((a, b) => b.rank - a.rank || a.index - b.index);
  const keep = new Set(ranked.slice(0, limit).map((entry) => entry.index));
  return pieces.filter((_, index) => keep.has(index)).map((piece) => piece.shape);
}
