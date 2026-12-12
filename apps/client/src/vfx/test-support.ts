import type { Shape } from "./display-list";
import type { Piece } from "./draw";
import type { SpellPath } from "./motions";

/** Shared by the VFX tests: fixed fighters' points and a check that a drawing is sane. */

/** Caster on the left, target on the right, chest to ground 95 px. */
export const PATH: SpellPath = {
  from: { x: 385, y: 395 },
  to: { x: 920, y: 420 },
  groundY: 515,
  caster: { x: 340, y: 420 },
};

/** The same duel seen from the other side. */
export const MIRRORED: SpellPath = {
  from: { x: 895, y: 395 },
  to: { x: 360, y: 420 },
  groundY: 515,
  caster: { x: 940, y: 420 },
};

/** Generous: effects may leave the stage (a pillar from the sky, a streak past the target). */
const BOX = { minX: -600, maxX: 1880, minY: -400, maxY: 1120 };

function numbers(shape: Shape): number[] {
  switch (shape.kind) {
    case "circle":
      return [shape.x, shape.y, shape.radius];
    case "light":
      return [shape.x, shape.y, shape.radius, shape.alpha];
    default:
      return [...shape.points];
  }
}

function paints(shape: Shape): { color: number; alpha: number; width?: number }[] {
  switch (shape.kind) {
    case "light":
      return [{ color: shape.color, alpha: shape.alpha }];
    case "polyline":
      return [shape.stroke];
    default:
      return [shape.fill, shape.stroke].filter((paint) => paint !== undefined);
  }
}

/** What is wrong with a list of shapes: non-finite numbers, bad alphas, foreign colours… */
export function shapeProblems(shapes: readonly Shape[], colors: readonly number[]): string[] {
  const problems: string[] = [];
  shapes.forEach((shape, i) => {
    const where = `${shape.kind} #${i}`;
    const values = numbers(shape);
    if (values.some((v) => !Number.isFinite(v))) problems.push(`${where}: non-finite number`);
    if (shape.kind === "polygon" && (shape.points.length < 6 || shape.points.length % 2 !== 0)) {
      problems.push(`${where}: bad point list`);
    }
    if (shape.kind === "polyline" && (shape.points.length < 4 || shape.points.length % 2 !== 0)) {
      problems.push(`${where}: bad point list`);
    }
    if ((shape.kind === "circle" || shape.kind === "light") && !(shape.radius > 0)) {
      problems.push(`${where}: radius ${shape.radius}`);
    }
    for (let j = 0; j + 1 < values.length; j += 2) {
      if (shape.kind === "circle" || shape.kind === "light") break;
      const x = values[j] ?? 0;
      const y = values[j + 1] ?? 0;
      if (x < BOX.minX || x > BOX.maxX || y < BOX.minY || y > BOX.maxY) {
        problems.push(`${where}: point ${x}, ${y} far off the stage`);
        break;
      }
    }
    if (shape.kind === "circle" || shape.kind === "light") {
      if (shape.x < BOX.minX || shape.x > BOX.maxX || shape.y < BOX.minY || shape.y > BOX.maxY) {
        problems.push(`${where}: centre far off the stage`);
      }
    }
    if (paints(shape).length === 0) problems.push(`${where}: nothing to draw`);
    for (const paint of paints(shape)) {
      if (!(paint.alpha > 0 && paint.alpha <= 1)) problems.push(`${where}: alpha ${paint.alpha}`);
      if (!colors.includes(paint.color))
        problems.push(`${where}: colour ${paint.color.toString(16)}`);
      if (paint.width !== undefined && !(paint.width > 0))
        problems.push(`${where}: width ${paint.width}`);
    }
  });
  return problems;
}

export const shapesOf = (pieces: readonly Piece[]) => pieces.map((piece) => piece.shape);

/** The centre of a shape's points. */
export function centre(shape: Shape): { x: number; y: number } {
  if (shape.kind === "circle" || shape.kind === "light") return { x: shape.x, y: shape.y };
  let x = 0;
  let y = 0;
  const n = shape.points.length / 2;
  for (let i = 0; i + 1 < shape.points.length; i += 2) {
    x += shape.points[i] ?? 0;
    y += shape.points[i + 1] ?? 0;
  }
  return { x: x / n, y: y / n };
}

export function within(
  shapes: readonly Shape[],
  box: { minX: number; maxX: number; minY: number; maxY: number },
): Shape[] {
  return shapes.filter((shape) => {
    const c = centre(shape);
    return c.x >= box.minX && c.x <= box.maxX && c.y >= box.minY && c.y <= box.maxY;
  });
}

export function colorsOf(shapes: readonly Shape[]): Set<number> {
  const out = new Set<number>();
  for (const shape of shapes) for (const paint of paints(shape)) out.add(paint.color);
  return out;
}
