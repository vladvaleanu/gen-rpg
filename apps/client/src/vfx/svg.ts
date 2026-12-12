import type { Frame, Paint, Shape, Stroke } from "./display-list";
import { STAGE } from "./display-list";

/**
 * A frame as SVG text: for the contact sheets the tests write, so the owner can look at the
 * library without the scene. Not imported by the app (kept out of the bundle). The scene's shared
 * blur is imitated with a radial gradient, and additive blending with `mix-blend-mode: screen`.
 */

export interface SvgOptions {
  /** The ground line, where the cue's ground light lies. */
  readonly groundY?: number;
  /** Background colour, 0xRRGGBB; transparent when absent. */
  readonly background?: number;
  /** SVG drawn under the effects (stand-ins for the fighters). */
  readonly under?: string;
  /** SVG drawn over the effects. */
  readonly over?: string;
  /** Placement when nested in a larger sheet. */
  readonly x?: number;
  readonly y?: number;
  readonly width?: number;
  readonly height?: number;
  /** The part of the stage to show; the whole stage by default. */
  readonly view?: {
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
  };
}

export const hexColor = (color: number) => `#${color.toString(16).padStart(6, "0")}`;

const num = (value: number) => String(Math.round(value * 100) / 100);

function paintAttrs(fill: Paint | undefined, stroke: Stroke | undefined): string {
  const parts = [
    fill ? `fill="${hexColor(fill.color)}" fill-opacity="${num(fill.alpha)}"` : 'fill="none"',
  ];
  if (stroke) {
    parts.push(
      `stroke="${hexColor(stroke.color)}" stroke-opacity="${num(stroke.alpha)}" stroke-width="${num(stroke.width)}" stroke-linejoin="round" stroke-linecap="round"`,
    );
  }
  const additive = fill?.blend === "add" || stroke?.blend === "add";
  if (additive) parts.push('style="mix-blend-mode:screen"');
  return parts.join(" ");
}

function points(list: readonly number[]): string {
  const out: string[] = [];
  for (let i = 0; i + 1 < list.length; i += 2)
    out.push(`${num(list[i] ?? 0)},${num(list[i + 1] ?? 0)}`);
  return out.join(" ");
}

export function shapeToSvg(shape: Shape): string {
  switch (shape.kind) {
    case "circle":
      return `<circle cx="${num(shape.x)}" cy="${num(shape.y)}" r="${num(shape.radius)}" ${paintAttrs(shape.fill, shape.stroke)}/>`;
    case "polygon":
      return `<polygon points="${points(shape.points)}" ${paintAttrs(shape.fill, shape.stroke)}/>`;
    case "polyline":
      return `<polyline points="${points(shape.points)}" ${paintAttrs(undefined, shape.stroke)}/>`;
    case "light":
      return `<circle cx="${num(shape.x)}" cy="${num(shape.y)}" r="${num(shape.radius)}" fill="url(#light-${hexColor(shape.color).slice(1)})" opacity="${num(shape.alpha)}" style="mix-blend-mode:screen"/>`;
  }
}

export function frameToSvg(frame: Frame, options: SvgOptions = {}): string {
  const colors = new Set<number>();
  for (const shape of frame.shapes) if (shape.kind === "light") colors.add(shape.color);
  const ground = frame.cue.groundLight;
  if (ground) colors.add(ground.color);
  const defs = [...colors]
    .map((color) => {
      const hex = hexColor(color);
      return `<radialGradient id="light-${hex.slice(1)}"><stop offset="0" stop-color="${hex}" stop-opacity="1"/><stop offset="1" stop-color="${hex}" stop-opacity="0"/></radialGradient>`;
    })
    .join("");
  const shake = frame.cue.shake;
  const body = [
    options.background === undefined
      ? ""
      : `<rect width="${STAGE.width}" height="${STAGE.height}" fill="${hexColor(options.background)}"/>`,
    ground && options.groundY !== undefined
      ? `<ellipse cx="${num(ground.x)}" cy="${num(options.groundY)}" rx="190" ry="26" fill="url(#light-${hexColor(ground.color).slice(1)})" opacity="${num(ground.alpha)}" style="mix-blend-mode:screen"/>`
      : "",
    `<g${shake ? ` transform="translate(${num(shake.x)} ${num(shake.y)})"` : ""}>`,
    options.under ?? "",
    ...frame.shapes.map(shapeToSvg),
    options.over ?? "",
    "</g>",
  ].join("");
  const place = [
    options.x === undefined ? "" : ` x="${num(options.x)}"`,
    options.y === undefined ? "" : ` y="${num(options.y)}"`,
    ` width="${num(options.width ?? STAGE.width)}" height="${num(options.height ?? STAGE.height)}"`,
  ].join("");
  const v = options.view ?? { x: 0, y: 0, width: STAGE.width, height: STAGE.height };
  const viewBox = [v.x, v.y, v.width, v.height].map(num).join(" ");
  return `<svg xmlns="http://www.w3.org/2000/svg"${place} viewBox="${viewBox}" overflow="hidden"><defs>${defs}</defs>${body}</svg>`;
}
