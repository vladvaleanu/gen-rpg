import type { PieceDef, PiecePoint, PieceTransform, Pose, RigDef } from "./rigs";

/**
 * Pose math for the cut-out rigs, pure: blending poses, and where a point of a piece lands once
 * every piece above it has turned. The renderer does the same with PixiJS containers (pivot,
 * position, rotation); here it is plain arithmetic, so it can be tested and used for the layout.
 */

const keysOf = (a: Pose, b: Pose): Set<string> => new Set([...Object.keys(a), ...Object.keys(b)]);

/** From `a` to `b` by `t` (0 → `a`, 1 → `b`), linear on angles and moves, piece by piece. */
export function mixPose(a: Pose, b: Pose, t: number): Pose {
  const out: Record<string, PieceTransform> = {};
  for (const id of keysOf(a, b)) {
    const from = a[id] ?? {};
    const to = b[id] ?? {};
    out[id] = {
      r: (from.r ?? 0) + ((to.r ?? 0) - (from.r ?? 0)) * t,
      x: (from.x ?? 0) + ((to.x ?? 0) - (from.x ?? 0)) * t,
      y: (from.y ?? 0) + ((to.y ?? 0) - (from.y ?? 0)) * t,
    };
  }
  return out;
}

/** `pose` scaled by `k`: half a breath, a quarter of a recoil. */
export function scalePose(pose: Pose, k: number): Pose {
  return mixPose({}, pose, k);
}

/** Two poses on top of each other: the breath added to the cast. */
export function addPoses(a: Pose, b: Pose): Pose {
  const out: Record<string, PieceTransform> = {};
  for (const id of keysOf(a, b)) {
    const one = a[id] ?? {};
    const two = b[id] ?? {};
    out[id] = {
      r: (one.r ?? 0) + (two.r ?? 0),
      x: (one.x ?? 0) + (two.x ?? 0),
      y: (one.y ?? 0) + (two.y ?? 0),
    };
  }
  return out;
}

/** A 2D affine map: x' = a·x + c·y + tx, y' = b·x + d·y + ty. */
export interface Affine {
  readonly a: number;
  readonly b: number;
  readonly c: number;
  readonly d: number;
  readonly tx: number;
  readonly ty: number;
}

export const IDENTITY: Affine = { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 };

/** `outer` after `inner`: a point goes through `inner` first. */
export function compose(outer: Affine, inner: Affine): Affine {
  return {
    a: outer.a * inner.a + outer.c * inner.b,
    b: outer.b * inner.a + outer.d * inner.b,
    c: outer.a * inner.c + outer.c * inner.d,
    d: outer.b * inner.c + outer.d * inner.d,
    tx: outer.a * inner.tx + outer.c * inner.ty + outer.tx,
    ty: outer.b * inner.tx + outer.d * inner.ty + outer.ty,
  };
}

export function applyAffine(m: Affine, x: number, y: number): { x: number; y: number } {
  return { x: m.a * x + m.c * y + m.tx, y: m.b * x + m.d * y + m.ty };
}

/**
 * One piece's own transform, as SVG writes it in rig.mjs: `translate(x y) rotate(r px py)`. The
 * same as a PixiJS container with `pivot` (px, py), `position` (px + x, py + y) and `rotation` r.
 */
export function pieceAffine(piece: PieceDef, transform: PieceTransform | undefined): Affine {
  const radians = ((transform?.r ?? 0) * Math.PI) / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  const [px, py] = piece.pivot;
  return {
    a: cos,
    b: sin,
    c: -sin,
    d: cos,
    tx: px - cos * px + sin * py + (transform?.x ?? 0),
    ty: py - sin * px - cos * py + (transform?.y ?? 0),
  };
}

/** Where a point of a piece lands in the drawing, once the pose has moved every piece above it. */
export function worldPoint(rig: RigDef, pose: Pose, point: PiecePoint): { x: number; y: number } {
  const byId = new Map(rig.pieces.map((piece) => [piece.id, piece]));
  let m = IDENTITY;
  let piece = byId.get(point.piece);
  if (!piece) throw new Error(`no piece ${point.piece} in ${rig.classId}`);
  while (piece) {
    m = compose(pieceAffine(piece, pose[piece.id]), m);
    piece = piece.parent === null ? undefined : byId.get(piece.parent);
  }
  return applyAffine(m, point.x, point.y);
}

/** The pieces in drawing order, back to front: children marked `behind` before their parent. */
export function drawOrder(rig: RigDef): string[] {
  const children = (id: string | null) => rig.pieces.filter((piece) => piece.parent === id);
  const out: string[] = [];
  const visit = (piece: PieceDef) => {
    const kids = children(piece.id);
    for (const kid of kids.filter((k) => k.behind)) visit(kid);
    out.push(piece.id);
    for (const kid of kids.filter((k) => !k.behind)) visit(kid);
  };
  for (const root of children(null)) visit(root);
  return out;
}
