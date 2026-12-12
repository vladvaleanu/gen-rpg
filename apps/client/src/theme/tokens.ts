/**
 * Design tokens for Arena de Cenușă: the single source of truth for visual values in code.
 *
 * - Colors mirror the "Culori" table in docs/DESIGN.md ("Design vizual") exactly, same names
 *   and values. A color changes in both places, never only here.
 * - Everything else (type scale, spacing, radii, sizes, elevation, motion) is described in
 *   docs/design-system/ and in the artifact "Arena de Cenușă — design system".
 * - Gameplay timers (30 s choice, 10 s incantation) are server config, not tokens.
 */

/** Color tokens, named exactly as in docs/DESIGN.md. CSS custom property: `--<name>`. */
export const colors = {
  bg: "#0B0A10",
  sky: "#0E0C16",
  panel: "#15111D",
  "panel-raised": "#1E1A28",
  border: "#3A3145",
  "border-strong": "#6F5D99",
  text: "#F1ECE2",
  "text-muted": "#A69CB8",
  gold: "#E2B65C",
  hp: "#C8403F",
  mana: "#6FA8FF",
  ok: "#7BD88F",
  "fire-core": "#FFE2A8",
  fire: "#FF9A4D",
  "fire-deep": "#FF7A3D",
  "frost-core": "#E3F4FF",
  frost: "#7CC8FF",
  "frost-deep": "#2E5A7A",
} as const;

export type ColorToken = keyof typeof colors;

export const COLOR_TOKENS = Object.keys(colors) as readonly ColorToken[];

/** `var(--panel-raised)` for a token, for inline styles and Svelte bindings. */
export function cssVar(token: ColorToken): string {
  return `var(--${token})`;
}

export type ElementId = "fire" | "frost";

/**
 * Element palettes: 3 fixed tones each. They appear only on spells and states
 * (VFX, spell names, rune chips of the element, status chips), never on UI chrome.
 */
export const elementPalettes = {
  fire: { core: "fire-core", main: "fire", deep: "fire-deep" },
  frost: { core: "frost-core", main: "frost", deep: "frost-deep" },
} as const satisfies Record<ElementId, { core: ColorToken; main: ColorToken; deep: ColorToken }>;

/**
 * Filled primary actions. Gold for interface actions; the element fill for casting a spell.
 * The ink is always `bg`: every fill here holds at least 4.5:1 with it (see TEXT_PAIRS).
 * Frost uses its main tone: `frost-deep` is a shadow tone and too dark for dark ink.
 */
export const fills = {
  interface: { fill: "gold", ink: "bg" },
  fire: { fill: "fire-deep", ink: "bg" },
  frost: { fill: "frost", ink: "bg" },
} as const satisfies Record<"interface" | ElementId, { fill: ColorToken; ink: ColorToken }>;

/** Semantic roles, as aliases of the color tokens. No new colors here. */
export const roles = {
  surfaceApp: "bg",
  surfaceScene: "sky",
  surfacePanel: "panel",
  surfaceRaised: "panel-raised",
  surfaceField: "bg",
  surfaceTrack: "bg",
  line: "border",
  lineControl: "border-strong",
  textPrimary: "text",
  textSecondary: "text-muted",
  accent: "gold",
  selection: "gold",
  focusRing: "text",
  hpFill: "hp",
  mana: "mana",
  positive: "ok",
} as const satisfies Record<string, ColorToken>;

export interface ContrastPair {
  readonly fg: ColorToken;
  readonly bg: ColorToken;
  /** Where the pair is used, in the design system's words. */
  readonly use: string;
}

const TEXT_GROUNDS = ["bg", "sky", "panel", "panel-raised"] as const;

const TEXT_INKS = [
  ["text", "text principal, cifre"],
  ["text-muted", "text secundar, etichete"],
  ["gold", "titluri de secțiune, selecție, focus pe link"],
  ["mana", "costuri și valori de mană"],
  ["ok", "„Pertinentă”, confirmări"],
  ["fire-core", "nume de vrăji de foc, cifre de damage"],
  ["fire", "rune și stări de foc"],
  ["fire-deep", "rune și stări de foc, accent"],
  ["frost-core", "nume de vrăji de ger, cifre de damage"],
  ["frost", "rune și stări de ger"],
] as const satisfies readonly (readonly [ColorToken, string])[];

/**
 * Every text/background pair the interface may use. Each holds at least 4.5:1 (WCAG 2, AA).
 * A pair not in this list is not allowed for text; tokens.test.ts checks them all.
 */
export const TEXT_PAIRS: readonly ContrastPair[] = [
  ...TEXT_INKS.flatMap(([fg, use]) => TEXT_GROUNDS.map((bg) => ({ fg, bg, use }))),
  { fg: "bg", bg: "gold", use: "butonul principal de interfață" },
  { fg: "bg", bg: "fire-deep", use: "butonul de aruncare, Mag de Cenușă" },
  { fg: "bg", bg: "frost", use: "butonul de aruncare, Cavaler de Ger" },
  { fg: "text", bg: "frost-deep", use: "text pe scutul de gheață, în tooltip" },
  { fg: "text", bg: "border", use: "tasta de pe slot (1–7), pe fundalul ei" },
];

/**
 * Marks that carry meaning without being text: bar fills, pips, focus rings, selected borders,
 * status icons. Each holds at least 3:1 (WCAG 2, 1.4.11) against the ground it sits on.
 */
export const NON_TEXT_PAIRS: readonly ContrastPair[] = [
  { fg: "hp", bg: "bg", use: "umplerea barei de viață, pe pista ei" },
  { fg: "hp", bg: "panel", use: "bara de viață în placa de nume" },
  { fg: "mana", bg: "panel", use: "pietrele de mană, pline și goale (contur)" },
  { fg: "gold", bg: "bg", use: "umplerea barei de echilibru" },
  { fg: "gold", bg: "panel-raised", use: "conturul slotului selectat" },
  { fg: "text", bg: "bg", use: "inelul de focus de tastatură" },
  { fg: "text", bg: "panel", use: "inelul de focus de tastatură" },
  { fg: "text", bg: "panel-raised", use: "inelul de focus de tastatură" },
  { fg: "text-muted", bg: "panel-raised", use: "iconițe neutre, contur de hover" },
  { fg: "fire", bg: "panel-raised", use: "iconițe de stare de foc" },
  { fg: "frost", bg: "panel-raised", use: "iconițe de stare de ger" },
  { fg: "ok", bg: "panel", use: "bifa de la „Pertinentă”" },
  { fg: "border-strong", bg: "bg", use: "conturul câmpului de text" },
  { fg: "border-strong", bg: "panel", use: "conturul butonului secundar" },
  { fg: "border-strong", bg: "panel-raised", use: "conturul slotului și al tooltip-ului" },
];

/**
 * Lines that are never text and never the only sign of a state. (`border-strong` left this list
 * on 11 Dec 2026: at `#6F5D99` it holds 3:1 as a control outline, see NON_TEXT_PAIRS.)
 */
export const DECORATIVE_ONLY: Readonly<Partial<Record<ColorToken, string>>> = {
  border: "contururi de panou, separatoare",
};

export const fonts = {
  display: {
    family: "Cinzel",
    weights: [600, 700],
    stack: '"Cinzel", Georgia, "Times New Roman", serif',
    use: "titluri, nume de vrăji, cifre mari de damage; niciodată text lung",
  },
  ui: {
    family: "Inter",
    weights: [400, 500, 600],
    stack: '"Inter", system-ui, "Segoe UI", sans-serif',
    use: "tot textul de interfață",
  },
  mono: {
    family: "JetBrains Mono",
    weights: [500],
    stack: '"JetBrains Mono", ui-monospace, Consolas, monospace',
    use: "valori numerice mici: HP, mană, costuri, timp, codul camerei",
  },
} as const;

export type FontRole = keyof typeof fonts;

export interface TextStyle {
  readonly font: FontRole;
  readonly size: number;
  /** Unitless multiplier. */
  readonly lineHeight: number;
  readonly weight: number;
  readonly letterSpacing?: string;
}

/** The type scale, in px. Nothing below 12 px. */
export const typeScale = {
  damage: { font: "display", size: 44, lineHeight: 1, weight: 700 },
  titleXl: { font: "display", size: 32, lineHeight: 1.1, weight: 700 },
  titleLg: { font: "display", size: 26, lineHeight: 1.15, weight: 700, letterSpacing: "0.04em" },
  titleMd: { font: "display", size: 20, lineHeight: 1.2, weight: 700 },
  titleSm: { font: "display", size: 18, lineHeight: 1.25, weight: 700 },
  spellName: { font: "display", size: 16, lineHeight: 1.25, weight: 600 },
  section: { font: "display", size: 15, lineHeight: 1.3, weight: 700, letterSpacing: "0.02em" },
  body: { font: "ui", size: 16, lineHeight: 1.5, weight: 400 },
  ui: { font: "ui", size: 14, lineHeight: 1.43, weight: 500 },
  uiStrong: { font: "ui", size: 14, lineHeight: 1.43, weight: 600 },
  label: { font: "ui", size: 13, lineHeight: 1.38, weight: 500 },
  caption: { font: "ui", size: 12, lineHeight: 1.33, weight: 400 },
  code: { font: "mono", size: 28, lineHeight: 1.1, weight: 500, letterSpacing: "0.12em" },
  numMd: { font: "mono", size: 15, lineHeight: 1.33, weight: 500 },
  numSm: { font: "mono", size: 12, lineHeight: 1.33, weight: 500 },
} as const satisfies Record<string, TextStyle>;

/** Spacing scale, in px, on a 4 px grid. */
export const space = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  12: 48,
} as const;

/** Corner radii, in px. Chips 6, controls 10, panels 14–16 (docs/DESIGN.md: 6–10 and 10–16). */
export const radii = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 16,
  round: 999,
} as const;

/** Fixed component sizes, in px. */
export const sizes = {
  control: 44,
  controlLarge: 52,
  slot: 56,
  portrait: 64,
  pip: 12,
  icon: 24,
  iconSmall: 16,
  minViewportWidth: 1280,
} as const;

/** Border widths, in px. */
export const borders = {
  hairline: 1,
  focus: 2,
  focusOffset: 2,
} as const;

/**
 * HUD panels over the scene let the arena show through slightly: the name plates and the log at
 * 90%, the bottom dock at 94% (docs/design-system/components.md, "Panel").
 */
export const opacity = {
  overlayPanel: 0.9,
  dockPanel: 0.94,
  disabled: 0.45,
} as const;

/** Elevation: surfaces step up in lightness; only floating layers get a shadow. */
export const elevation = {
  0: { surface: "bg", line: null, shadow: "none" },
  1: { surface: "panel", line: "border", shadow: "none" },
  2: { surface: "panel-raised", line: "border", shadow: "none" },
  3: { surface: "panel-raised", line: "border-strong", shadow: "0 8px 24px rgba(0, 0, 0, 0.5)" },
} as const satisfies Record<
  number,
  { surface: ColorToken; line: ColorToken | null; shadow: string }
>;

/** Stacking order of the client's layers. */
export const layers = {
  scene: 0,
  hud: 10,
  dock: 20,
  tooltip: 30,
  overlay: 40,
} as const;

export interface Range {
  readonly min: number;
  readonly max: number;
}

/**
 * Motion. The game timings come from docs/DESIGN.md ("Incantația" and "VFX procedural");
 * the interface timings are the design system's. Milliseconds unless the name says px.
 */
export const motion = {
  /** Runes drop into the circle one by one. */
  runePlacementStaggerMs: 150,
  /** "Cerneala": the written words light up and flow toward the circle. */
  inkMs: 800,
  /** The whole ritual: never shorter (feels like magic, not a lookup), never longer. */
  ritual: { min: 1200, max: 10000 } satisfies Range,
  launchMs: { min: 150, max: 300 } satisfies Range,
  flightMs: { min: 400, max: 700 } satisfies Range,
  impactMs: 300,
  hitStopMs: 60,
  screenShakePx: { min: 2, max: 4 } satisfies Range,
  recoilPx: { min: 6, max: 8 } satisfies Range,
  /** The client animates a resolved turn in this window. */
  presentationMs: { min: 2000, max: 3000 } satisfies Range,
  /** One full turn of the rune circle while channeling: slow, seamless. */
  circleTurnMs: 12000,
  /** The circle cracks and fades in sparks ("Incantația s-a risipit."). */
  dissipateMs: 400,
  /** On a rejection the ink flows back from the circle to the page. */
  inkRetractMs: 600,
  /** Interface feedback. */
  ui: {
    hoverMs: 120,
    pressMs: 80,
    panelMs: 180,
    tooltipDelayMs: 300,
    damageNumberMs: 900,
    hpDrainMs: 400,
    balanceFillMs: 450,
    nameLetterMs: 30,
  },
  easing: {
    standard: "cubic-bezier(0.2, 0.7, 0.2, 1)",
    enter: "cubic-bezier(0, 0, 0.2, 1)",
    exit: "cubic-bezier(0.4, 0, 1, 1)",
    flight: "cubic-bezier(0.3, 0.7, 0.4, 1)",
    liquid: "cubic-bezier(0.45, 0, 0.2, 1)",
  },
} as const;

/**
 * Overrides under `prefers-reduced-motion: reduce`. Movement goes; meaning stays: impacts
 * become a short flash, runes appear together, numbers appear in place. The ritual keeps its
 * minimum duration, but its circle stands still.
 */
export const reducedMotion = {
  runePlacementStaggerMs: 0,
  inkMs: 0,
  screenShakePx: { min: 0, max: 0 } satisfies Range,
  recoilPx: { min: 0, max: 0 } satisfies Range,
  hitStopMs: 0,
  flightMs: { min: 0, max: 0 } satisfies Range,
  /** Every remaining transition is a fade of this length. */
  fadeMs: 150,
  ritualRotation: false,
} as const;
