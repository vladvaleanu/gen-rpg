import type { RuneId } from "@arena/runes";

/**
 * The working icons of the design system (docs/design-system/foundations.md, "Iconițe";
 * docs/design-archive/design-system/rev3-2026-12-11): hand-drawn line icons on a 24 px grid,
 * 1.8 px stroke, round caps, no fill. The final icons, drawn in direction A, replace them as SVG
 * files at stages 6–7 (visual-direction.md, „Iconițele finale”).
 */

/** One stroke of an icon: a path, optionally dashed or rotated. */
export type IconPath =
  | string
  | { readonly d: string; readonly dash?: string; readonly transform?: string };

const circle = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

const ellipse = (cx: number, cy: number, rx: number, ry: number) =>
  `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0`;

const silhouetteBody = "M4 21c0-3.5 2.6-6 6-6s6 2.5 6 6";

const runeIcons = {
  // Forms: arrow, wave, meteor, ring.
  projectile: ["M4 12h14", "M13 7l5 5-5 5"],
  wave: ["M4 9.5c2.4-3 4.8-3 7.2 0s4.8 3 7.2 0", "M4 15.5c2.4-3 4.8-3 7.2 0s4.8 3 7.2 0"],
  pulse: [circle(9, 15, 4), "M12 12l7-7", "M13.5 16l5-5", "M8 10l5-5"],
  orbit: [circle(12, 12, 2.5), { d: ellipse(12, 12, 9, 4), transform: "rotate(-25 12 12)" }],
  // Elements: flame, snowflake.
  fire: ["M12 21c4 0 7-3 7-7 0-4-3-6-4-10-2 3-3 4-3 6-1-1-2-2-2-4-3 3-5 5-5 8 0 4 3 7 7 7z"],
  frost: [
    "M12 3v18",
    "M4.2 7.5l15.6 9",
    "M4.2 16.5l15.6-9",
    "M9.5 4.5L12 7l2.5-2.5",
    "M9.5 19.5L12 17l2.5 2.5",
  ],
  // Effects.
  explosion: [
    "M12 3l1.8 5.2L19 6l-2.6 4.8L21 13l-5.2.9L17 19l-5-3-5 3 1.2-5.1L3 13l4.6-2.2L5 6l5.2 2.2z",
  ],
  burn: [
    circle(10, 8, 3),
    silhouetteBody,
    "M19 3.5c1.6 1.8 2.2 3.3 1.3 4.8-.7 1-2.3 1-2.9 0-.6-1.1.3-2.7 1.6-4.8z",
  ],
  pool: [
    ellipse(12, 18, 9, 3),
    "M9.5 15c-.5-2.2 1.5-3.6 1.5-6.5 1.8 1.8 3 3.3 2.6 6.5",
    "M15.5 15.5c.3-1.2 1.3-1.9 1.2-3.3",
  ],
  slow: [
    "M8 21v-6.5L6 11.4a1.4 1.4 0 0 1 2.3-1.6L10 12V5.5a1.5 1.5 0 0 1 3 0V11",
    "M13 9.5a1.5 1.5 0 0 1 3 0V12",
    "M16 11a1.5 1.5 0 0 1 3 0v4c0 3.3-2.2 6-5.5 6H8",
    "M19.5 2.5v4",
    "M17.5 4.5h4",
  ],
  shield: ["M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"],
  pierce: ["M10 4v16", "M3 12h16", "M15 8l4 4-4 4"],
  volley: ["M3 8h12", "M12 5l3 3-3 3", "M7 16h12", "M16 13l3 3-3 3"],
  dodge: [
    { d: circle(13, 7, 3), dash: "2 2.4" },
    { d: "M7 21c0-3.5 2.6-6 6-6s6 2.5 6 6", dash: "2 2.4" },
    "M2.5 10h3",
    "M1.5 14h4",
  ],
} as const satisfies Record<RuneId, readonly IconPath[]>;

const crowd = [
  "M3 20c0-4 2-6 4-6s4 2 4 6",
  "M13 20c0-4 2-6 4-6s4 2 4 6",
  "M8 13c0-3 2-5 4-5s4 2 4 5",
] as const;

const interfaceIcons = {
  /** The faceted ice shield: same outline as the shield, with facets. */
  iceShield: ["M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z", "M12 3v18", "M5 9l7 3 7-3"],
  check: ["M5 12.5l4.5 4.5L19 7"],
  /** „Ajustat”: a cut. */
  cut: [circle(6, 7, 2.5), circle(6, 17, 2.5), "M8.2 8.4L20 17", "M8.2 15.6L20 7"],
  hourglass: [
    "M7 3h10",
    "M7 21h10",
    "M8 3c0 4 4 5 4 9s-4 5-4 9",
    "M16 3c0 4-4 5-4 9s4 5 4 9",
    "M10 18.5h4",
  ],
  /** The cracked rune circle of a rejection or a dissipation. */
  cracked: [circle(12, 12, 8), "M12 4l-1.2 4.6 2.2 2.1-1.8 3.6 1.2 5.7", "M8.5 12.5l2.4.1"],
  /** The empty mana stone of „Ai nevoie de 4 mană”. */
  pip: ["M12 4l6.5 8-6.5 8-6.5-8z"],
  /** The quill of an empty slot. */
  quill: ["M20 4c-7 .5-11.5 5-12.5 11.5L5 20", "M8 15.5c4.5-.2 8.4-2.6 10.2-6.5", "M12 10h5.5"],
  link: [
    "M9.5 14.5l5-5",
    "M11 7l1.3-1.3a3.8 3.8 0 0 1 5.4 5.4L16.4 12.4",
    "M13 17l-1.3 1.3a3.8 3.8 0 0 1-5.4-5.4L7.6 11.6",
  ],
  log: ["M6 3.5h12v17H6z", "M9 8h6", "M9 12h6", "M9 16h4"],
  chevron: ["M8 10l4 4 4-4"],
  /** The crowd: three heads; standing, with raised arms, at 5 / 5. */
  crowd,
  crowdUp: [...crowd, "M5 11V7", "M19 11V7", "M12 6V2.5"],
} as const satisfies Record<string, readonly IconPath[]>;

export const ICONS: Readonly<Record<IconName, readonly IconPath[]>> = {
  ...runeIcons,
  ...interfaceIcons,
};

export type IconName = RuneId | keyof typeof interfaceIcons;
