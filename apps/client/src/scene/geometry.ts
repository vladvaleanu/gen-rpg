/**
 * Plane geometry for the cut-out pieces, pure: the approved drawings are SVG paths
 * (docs/design-archive/explorations/rev2-2026-12-11/generator/rig.mjs), so they are read as such and
 * turned into flat point lists, the form PixiJS draws.
 */

/** A flat list of coordinates: x0, y0, x1, y1, … */
export type Points = readonly number[];

const CURVE_STEPS = 10;

/**
 * The points of an SVG path with absolute M, L, Q and Z commands (the only ones the drawings use).
 * Quadratic curves are flattened into short segments. A path that starts again with M is not
 * supported: one path, one outline.
 */
export function pathPoints(d: string): number[] {
  const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+(?:e-?\d+)?/g) ?? [];
  const out: number[] = [];
  let i = 0;
  let command = "";
  const next = () => {
    const token = tokens[i++];
    if (token === undefined || /[A-Za-z]/.test(token)) {
      throw new Error(`path ends too early: ${d}`);
    }
    return Number(token);
  };
  while (i < tokens.length) {
    const token = tokens[i] ?? "";
    if (/^[A-Za-z]$/.test(token)) {
      if (!/^[MLQZ]$/.test(token)) throw new Error(`unsupported command ${token}: ${d}`);
      command = token;
      i++;
      if (command === "Z") continue;
    }
    if (command === "M" || command === "L") {
      if (command === "M" && out.length > 0) throw new Error(`one outline per path: ${d}`);
      out.push(next(), next());
      if (command === "M") command = "L";
    } else if (command === "Q") {
      const x0 = out[out.length - 2] ?? 0;
      const y0 = out[out.length - 1] ?? 0;
      const cx = next();
      const cy = next();
      const x = next();
      const y = next();
      for (let step = 1; step <= CURVE_STEPS; step++) {
        const t = step / CURVE_STEPS;
        const u = 1 - t;
        out.push(u * u * x0 + 2 * u * t * cx + t * t * x, u * u * y0 + 2 * u * t * cy + t * t * y);
      }
    } else {
      throw new Error(`unsupported path: ${d}`);
    }
  }
  // A path that comes back to its start (…Q100 298 52 288Z) does not repeat the first point.
  const last = out.length - 2;
  if (last > 0 && out[last] === out[0] && out[last + 1] === out[1]) out.length = last;
  return out;
}

/** The points of an SVG `points` attribute: "39,196 53,196 52,272". */
export function pointList(text: string): number[] {
  return text
    .trim()
    .split(/[\s,]+/)
    .map(Number);
}

/** A polygon of width `w1` at `from` and `w2` at `to`: a limb or a stick (rig.mjs, `limb`). */
export function limb(
  from: readonly [number, number],
  to: readonly [number, number],
  w1: number,
  w2 = w1,
): number[] {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const length = Math.hypot(x2 - x1, y2 - y1) || 1;
  const nx = -(y2 - y1) / length;
  const ny = (x2 - x1) / length;
  return [
    x1 + (nx * w1) / 2,
    y1 + (ny * w1) / 2,
    x2 + (nx * w2) / 2,
    y2 + (ny * w2) / 2,
    x2 - (nx * w2) / 2,
    y2 - (ny * w2) / 2,
    x1 - (nx * w1) / 2,
    y1 - (ny * w1) / 2,
  ];
}

/** An ellipse as a polygon, for the outlines of round pieces. */
export function ellipsePoints(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  steps = 24,
): number[] {
  const out: number[] = [];
  for (let step = 0; step < steps; step++) {
    const angle = (step / steps) * Math.PI * 2;
    out.push(cx + Math.cos(angle) * rx, cy + Math.sin(angle) * ry);
  }
  return out;
}

export interface Box {
  readonly minX: number;
  readonly minY: number;
  readonly maxX: number;
  readonly maxY: number;
}

export function bounds(points: Points): Box {
  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  for (let i = 0; i + 1 < points.length; i += 2) {
    const x = points[i] ?? 0;
    const y = points[i + 1] ?? 0;
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }
  return { minX, minY, maxX, maxY };
}

/**
 * The part of a polygon on one side of the vertical line `x = at` (Sutherland–Hodgman against a
 * single edge). The shadow plane of a piece is its half away from the light.
 */
export function clipAtX(points: Points, at: number, keep: "left" | "right"): number[] {
  const inside = (x: number) => (keep === "right" ? x >= at : x <= at);
  const out: number[] = [];
  const count = Math.floor(points.length / 2);
  for (let i = 0; i < count; i++) {
    const ax = points[i * 2] ?? 0;
    const ay = points[i * 2 + 1] ?? 0;
    const j = (i + 1) % count;
    const bx = points[j * 2] ?? 0;
    const by = points[j * 2 + 1] ?? 0;
    const aIn = inside(ax);
    const bIn = inside(bx);
    if (aIn) out.push(ax, ay);
    if (aIn !== bIn) {
      const t = (at - ax) / (bx - ax);
      out.push(at, ay + (by - ay) * t);
    }
  }
  return out;
}

/** The signed area of a polygon (positive when its points turn clockwise, y down). */
export function area(points: Points): number {
  let sum = 0;
  const count = Math.floor(points.length / 2);
  for (let i = 0; i < count; i++) {
    const j = (i + 1) % count;
    sum += (points[i * 2] ?? 0) * (points[j * 2 + 1] ?? 0);
    sum -= (points[j * 2] ?? 0) * (points[i * 2 + 1] ?? 0);
  }
  return sum / 2;
}
