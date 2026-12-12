import type { ClassId } from "@arena/runes";
import type { ColorToken } from "../theme/tokens";
import { ellipsePoints, limb, type Points, pathPoints, pointList } from "./geometry";

/**
 * The two fighters as cut-out rigs (docs/DESIGN.md, "Direcția vizuală"; docs/design-system/
 * visual-direction.md, "Personajele"): hierarchical vector pieces, each with its pivot, posed by
 * rotating and moving pieces, never by drawing frames. The Mage has 4 pieces, the Knight 10, with the
 * shapes, pivots, hierarchy and poses of the approved exploration
 * (docs/design-archive/explorations/rev2-2026-12-11/, Cutout-cavaler and Cutout-miscare;
 * generator/rig.mjs). Coordinates are the drawing's own units, y down; layout.ts scales them.
 *
 * Colours are tokens only, in direction A's three tones: every plate has its base (`panel-raised`),
 * its shadow plane (`panel`) and its lit edge (`border`); light sits only at the magic points (eyes
 * and crystal, visor and blade edge), in the element's palette. Pure data.
 */

/** A plate: one polygon in the three tones of direction A. It takes the lit outline. */
export interface PlateShape {
  readonly kind: "plate";
  readonly points: Points;
  /** `steel`: the blade, a step lighter than armour and cloth. */
  readonly tone: "base" | "steel";
}

/** The dark inside the hood or behind the visor: `bg`, no edge, no light. */
export interface HollowShape {
  readonly kind: "hollow";
  readonly points: Points;
}

/** A stroke: the robe's trim, the staff, the grip. */
export interface LineShape {
  readonly kind: "line";
  readonly points: Points;
  readonly width: number;
  readonly color: ColorToken;
  readonly alpha?: number;
  /** The staff takes the lit outline too, thinner. */
  readonly rim?: boolean;
}

/** A magic point (eyes, crystal, visor, blade edge): the only light on a fighter at rest. */
export interface MagicShape {
  readonly kind: "magic";
  readonly points: Points;
  readonly color: ColorToken;
  /** A stroke of this width instead of a filled polygon. */
  readonly line?: number;
}

export type PieceShape = PlateShape | HollowShape | LineShape | MagicShape;

export interface PieceDef {
  readonly id: string;
  /** The pivot, in the drawing's units: the neck, the shoulder, the hand. */
  readonly pivot: readonly [number, number];
  readonly parent: string | null;
  /** Drawn before its parent (the staff behind the arm, the back leg behind the hip). */
  readonly behind: boolean;
  readonly shapes: readonly PieceShape[];
}

/** A point on a piece, in the drawing's units (it follows the piece when the piece moves). */
export interface PiecePoint {
  readonly piece: string;
  readonly x: number;
  readonly y: number;
}

export interface RigDef {
  readonly classId: ClassId;
  /** Pieces in hierarchy order: every parent comes before its children. */
  readonly pieces: readonly PieceDef[];
  /** The way the drawing faces: the Mage looks right (+1), the Knight left (−1). */
  readonly faces: 1 | -1;
  /** Where the fighter stands: the middle of the feet, on the ground. */
  readonly foot: PiecePoint;
  /** Where a spell leaves the weapon: the crystal, the tip of the sword. */
  readonly weapon: PiecePoint;
  /** Where a spell lands: the chest. */
  readonly chest: PiecePoint;
  /** The top of the head (the hood, the helmet's crest). */
  readonly head: PiecePoint;
}

/** One piece's offset from its drawing: degrees around its pivot, and a move in drawing units. */
export interface PieceTransform {
  readonly r?: number;
  readonly x?: number;
  readonly y?: number;
}

export type Pose = Readonly<Record<string, PieceTransform>>;

export type PoseName = "idle" | "cast" | "hit";

const plate = (points: Points, tone: PlateShape["tone"] = "base"): PlateShape => ({
  kind: "plate",
  points,
  tone,
});
const hollow = (points: Points): HollowShape => ({ kind: "hollow", points });
const trim = (d: string): LineShape => ({
  kind: "line",
  points: pathPoints(d),
  width: 2,
  color: "border-strong",
  alpha: 0.8,
});
const magic = (points: Points, color: ColorToken, line?: number): MagicShape =>
  line === undefined ? { kind: "magic", points, color } : { kind: "magic", points, color, line };
const rect = (x: number, y: number, w: number, h: number): number[] => [
  x,
  y,
  x + w,
  y,
  x + w,
  y + h,
  x,
  y + h,
];

/** The crystal at the top of the staff: a diamond 16 units past its end (rig.mjs, `crystal`). */
function crystal(
  bottom: readonly [number, number],
  top: readonly [number, number],
): readonly [PieceShape, PieceShape] {
  const dx = top[0] - bottom[0];
  const dy = top[1] - bottom[1];
  const length = Math.hypot(dx, dy);
  const ux = dx / length;
  const uy = dy / length;
  const nx = -uy;
  const ny = ux;
  const cx = top[0] + ux * 16;
  const cy = top[1] + uy * 16;
  const at = (a: number, b: number) => [cx + ux * a + nx * b, cy + uy * a + ny * b];
  const diamond = (half: number, width: number) => [
    ...at(-half, 0),
    ...at(0, width),
    ...at(half, 0),
    ...at(0, -width),
  ];
  return [magic(diamond(17, 10), "fire-deep"), magic(diamond(8, 4.5), "fire-core")];
}

const STAFF_BOTTOM = [150, 290] as const;
const STAFF_TOP = [152, 98] as const;
const STAFF_LENGTH = Math.hypot(STAFF_TOP[0] - STAFF_BOTTOM[0], STAFF_TOP[1] - STAFF_BOTTOM[1]);
const CRYSTAL_CENTER = {
  x: STAFF_TOP[0] + ((STAFF_TOP[0] - STAFF_BOTTOM[0]) / STAFF_LENGTH) * 16,
  y: STAFF_TOP[1] + ((STAFF_TOP[1] - STAFF_BOTTOM[1]) / STAFF_LENGTH) * 16,
};

/** Magul de Cenușă: robe, hood and head, arm, staff. */
export const MAGE_RIG: RigDef = {
  classId: "ashMage",
  faces: 1,
  pieces: [
    {
      id: "robe",
      pivot: [100, 290],
      parent: null,
      behind: false,
      shapes: [
        plate(pathPoints("M52 288 L76 142 Q100 120 124 142 L150 288 Q100 298 52 288Z")),
        trim("M74 288 L88 162"),
        trim("M128 288 L114 162"),
      ],
    },
    {
      id: "arm",
      pivot: [118, 152],
      parent: "robe",
      behind: false,
      shapes: [plate(limb([118, 152], [148, 196], 18, 13))],
    },
    {
      id: "staff",
      pivot: [148, 196],
      parent: "arm",
      behind: true,
      shapes: [
        {
          kind: "line",
          points: [...STAFF_BOTTOM, ...STAFF_TOP],
          width: 5,
          color: "border-strong",
          rim: true,
        },
        ...crystal(STAFF_BOTTOM, STAFF_TOP),
      ],
    },
    {
      id: "hood",
      pivot: [100, 142],
      parent: "robe",
      behind: false,
      shapes: [
        plate(pathPoints("M70 146 Q72 80 100 64 Q130 80 132 146 Q100 130 70 146Z")),
        hollow(ellipsePoints(104, 114, 16, 19)),
        magic(ellipsePoints(98, 112, 2.4, 2.4, 10), "fire"),
        magic(ellipsePoints(110, 112, 2.4, 2.4, 10), "fire"),
      ],
    },
  ],
  foot: { piece: "robe", x: 101, y: 290 },
  weapon: { piece: "staff", x: CRYSTAL_CENTER.x, y: CRYSTAL_CENTER.y },
  chest: { piece: "robe", x: 101, y: 196 },
  head: { piece: "hood", x: 100, y: 64 },
};

/** Cavalerul de Ger: hip, two legs with knees, torso, two arms, helmet, sword. */
export const KNIGHT_RIG: RigDef = {
  classId: "frostKnight",
  faces: -1,
  pieces: [
    {
      id: "hip",
      pivot: [110, 224],
      parent: null,
      behind: false,
      shapes: [plate(pointList("70,232 78,206 142,206 150,232 110,246"))],
    },
    {
      id: "backThigh",
      pivot: [127, 224],
      parent: "hip",
      behind: true,
      shapes: [plate(pointList("116,260 116,222 138,222 140,260"))],
    },
    {
      id: "backShin",
      pivot: [128, 258],
      parent: "backThigh",
      behind: true,
      shapes: [
        plate(pointList("116,288 116,256 140,256 142,288")),
        plate(pointList("114,291 114,274 144,274 146,291")),
      ],
    },
    {
      id: "frontThigh",
      pivot: [92, 224],
      parent: "hip",
      behind: true,
      shapes: [plate(pointList("80,260 82,222 104,222 104,260"))],
    },
    {
      id: "frontShin",
      pivot: [91, 258],
      parent: "frontThigh",
      behind: true,
      shapes: [
        plate(pointList("78,288 79,256 104,256 104,288")),
        plate(pointList("72,291 74,274 106,274 106,291")),
      ],
    },
    {
      id: "torso",
      pivot: [110, 210],
      parent: "hip",
      behind: false,
      shapes: [
        plate(pointList("66,214 60,156 76,116 144,116 160,156 154,214")),
        trim("M110 122 L110 206"),
        trim("M66 172 Q110 186 158 172"),
      ],
    },
    {
      id: "backArm",
      pivot: [152, 140],
      parent: "torso",
      behind: true,
      shapes: [
        plate(pointList("142,116 172,124 178,154 154,160")),
        plate(limb([152, 140], [162, 200], 16, 14)),
      ],
    },
    {
      id: "helmet",
      pivot: [110, 118],
      parent: "torso",
      behind: false,
      shapes: [
        plate(pointList("86,118 84,74 96,54 124,54 136,74 134,118")),
        plate(pointList("100,55 110,36 120,55")),
        hollow(pointList("86,84 122,82 122,91 86,93")),
        magic(rect(90, 85.5, 8, 3), "frost"),
        magic(rect(104, 85, 8, 3), "frost"),
      ],
    },
    {
      id: "frontArm",
      pivot: [62, 140],
      parent: "torso",
      behind: false,
      shapes: [
        plate(pointList("78,116 46,124 38,158 66,166")),
        plate(limb([62, 140], [46, 194], 17, 13)),
        plate(ellipsePoints(46, 194, 8, 8, 16)),
      ],
    },
    {
      id: "sword",
      pivot: [46, 194],
      parent: "frontArm",
      behind: true,
      shapes: [
        plate(ellipsePoints(46, 168, 5, 5, 12)),
        { kind: "line", points: [46, 173, 46, 189], width: 5, color: "border-strong" },
        plate(rect(24, 189, 44, 6)),
        plate(pointList("39,196 53,196 52,272 46,286 40,272"), "steel"),
        trim("M46 202 L46 264"),
        magic(pathPoints("M39 196 L40 272 L46 286"), "frost", 2.6),
        magic([39.5, 234, 40, 270], "frost-core", 1.2),
      ],
    },
  ],
  foot: { piece: "hip", x: 110, y: 291 },
  weapon: { piece: "sword", x: 46, y: 286 },
  chest: { piece: "torso", x: 110, y: 160 },
  head: { piece: "helmet", x: 110, y: 36 },
};

export const RIGS: Readonly<Record<ClassId, RigDef>> = {
  ashMage: MAGE_RIG,
  frostKnight: KNIGHT_RIG,
};

/**
 * The poses of the exploration (rig.mjs, `POSES`): degrees around each pivot, moves in drawing
 * units. The recoil of a hit is not here: the scene moves the whole fighter back (layout.ts).
 */
export const POSES: Readonly<Record<ClassId, Readonly<Record<PoseName, Pose>>>> = {
  ashMage: {
    idle: {},
    cast: { arm: { r: -93 }, staff: { r: 110 }, hood: { r: -4 } },
    hit: { robe: { r: -8 }, arm: { r: 28 }, staff: { r: -14 }, hood: { r: -8 } },
  },
  frostKnight: {
    idle: {},
    cast: { frontArm: { r: 105 }, sword: { r: 30 }, helmet: { r: -4 } },
    hit: { hip: { r: 8 }, frontArm: { r: -25 }, sword: { r: 20 }, helmet: { r: 6 } },
  },
};

/**
 * Breathing at rest: a few pieces sway by these degrees, on one slow sine. Small enough that the
 * silhouette never changes, large enough that the fighter is alive.
 */
export const BREATH: Readonly<Record<ClassId, Pose>> = {
  ashMage: { hood: { r: 1.6, y: -0.8 }, arm: { r: -2.2 }, staff: { r: 1.2 } },
  frostKnight: {
    torso: { r: -0.8 },
    helmet: { r: 1.4 },
    frontArm: { r: 2 },
    backArm: { r: -1.6 },
  },
};
