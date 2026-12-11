import type { EffectId, ElementId, FormId } from "./catalog";

/**
 * The fixed visual library (docs/DESIGN.md, "VFX procedural") and the limits runes put on it.
 * The interpreter picks one shape, one motion and one impact among the options its runes allow.
 * Everything else a spell shows is derived from its runes by the client, never chosen:
 * the palette (element), the lingering pool (Bazin), the second hit (Rafală), the caster's
 * shield (Scut, Orbită), the vanish animation (Eschivă) and the status marks on the target.
 */

export const SHAPES = ["lance", "sphere", "wave", "shardStream", "orbitalRing", "column"] as const;
export const MOTIONS = ["fastStraight", "arc", "spiral", "slowAccelerating", "delayed"] as const;
export const IMPACTS = [
  "explosion",
  "groundEruption",
  "shatter",
  "shockwave",
  "freeze",
  "lingeringPool",
] as const;

export type Shape = (typeof SHAPES)[number];
export type Motion = (typeof MOTIONS)[number];
export type Impact = (typeof IMPACTS)[number];

export interface VisualLayers {
  readonly shape: Shape;
  readonly motion: Motion;
  readonly impact: Impact;
}

export const SHAPE_LABELS: Record<Shape, string> = {
  lance: "lance",
  sphere: "sferă",
  wave: "val",
  shardStream: "șuvoi de cioburi",
  orbitalRing: "inel orbital",
  column: "coloană",
};

export const MOTION_LABELS: Record<Motion, string> = {
  fastStraight: "dreaptă rapidă",
  arc: "arc",
  spiral: "spirală",
  slowAccelerating: "lentă cu accelerare",
  delayed: "întârziată",
};

export const IMPACT_LABELS: Record<Impact, string> = {
  explosion: "explozie",
  groundEruption: "erupție din pământ",
  shatter: "spargere în cioburi",
  shockwave: "inel de șoc",
  freeze: "îngheț",
  lingeringPool: "bazin persistent",
};

const FORM_VISUALS: Record<FormId, { shapes: readonly Shape[]; motions: readonly Motion[] }> = {
  projectile: {
    shapes: ["lance", "sphere", "shardStream"],
    motions: ["fastStraight", "arc", "spiral"],
  },
  wave: { shapes: ["wave"], motions: ["fastStraight", "slowAccelerating"] },
  pulse: { shapes: ["sphere", "column"], motions: ["delayed"] },
  orbit: { shapes: ["orbitalRing"], motions: ["spiral", "slowAccelerating"] },
};

export interface VisualOptions {
  readonly shapes: readonly Shape[];
  readonly motions: readonly Motion[];
  readonly impacts: readonly Impact[];
}

interface SpellShape {
  readonly form: FormId;
  readonly element: ElementId;
  readonly effects: readonly EffectId[];
}

/** The options a spell's runes allow. The first option of each list is the default. */
export function allowedVisuals(spell: SpellShape): VisualOptions {
  const { shapes, motions } = FORM_VISUALS[spell.form];
  let impacts: Impact[];
  if (spell.effects.includes("explosion")) {
    impacts = ["explosion", "groundEruption"];
  } else {
    impacts = ["shockwave", "shatter"];
    if (spell.element === "frost") impacts.push("freeze");
    if (spell.effects.includes("pool")) impacts.push("lingeringPool");
  }
  return { shapes, motions, impacts };
}

export function defaultVisuals(spell: SpellShape): VisualLayers {
  const options = allowedVisuals(spell);
  return {
    shape: options.shapes[0] ?? "sphere",
    motion: options.motions[0] ?? "fastStraight",
    impact: options.impacts[0] ?? "shockwave",
  };
}

/** Keeps each chosen layer the runes allow and replaces the others with the default. */
export function repairVisuals(
  spell: SpellShape,
  chosen: Partial<VisualLayers> | undefined,
): { visual: VisualLayers; repaired: boolean } {
  const options = allowedVisuals(spell);
  const fallback = defaultVisuals(spell);
  const shape = chosen?.shape && options.shapes.includes(chosen.shape) ? chosen.shape : undefined;
  const motion =
    chosen?.motion && options.motions.includes(chosen.motion) ? chosen.motion : undefined;
  const impact =
    chosen?.impact && options.impacts.includes(chosen.impact) ? chosen.impact : undefined;
  return {
    visual: {
      shape: shape ?? fallback.shape,
      motion: motion ?? fallback.motion,
      impact: impact ?? fallback.impact,
    },
    repaired: shape === undefined || motion === undefined || impact === undefined,
  };
}

export function isAllowedVisual(spell: SpellShape, visual: VisualLayers): boolean {
  const options = allowedVisuals(spell);
  return (
    options.shapes.includes(visual.shape) &&
    options.motions.includes(visual.motion) &&
    options.impacts.includes(visual.impact)
  );
}
