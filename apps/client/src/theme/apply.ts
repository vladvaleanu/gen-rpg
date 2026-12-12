import { parseHex } from "./contrast";
import {
  borders,
  colors,
  elevation,
  fonts,
  layers,
  motion,
  opacity,
  radii,
  reducedMotion,
  sizes,
  space,
  typeScale,
} from "./tokens";

/** `controlLarge` → `control-large`, the CSS spelling of a token name. */
export function kebab(name: string): string {
  return name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

/** `hoverMs` → `hover`: durations carry their unit in the value, not in the name. */
const durationName = (name: string) => kebab(name.replace(/Ms$/, ""));

/**
 * The design tokens as CSS custom properties on the document, so the styles never repeat a value
 * from `tokens.ts`:
 *
 * - colors: `var(--gold)`; fonts: `var(--font-ui)`;
 * - type scale: `font: var(--type-title-md)` and `letter-spacing: var(--type-title-md-tracking)`;
 * - `var(--space-4)`, `var(--radius-md)`, `var(--size-control)`, `var(--border-focus)`;
 * - `var(--opacity-disabled)`, `var(--shadow-float)`, `var(--layer-tooltip)`;
 * - motion: `var(--dur-hover)`, `var(--dur-circle-turn)`, `var(--dur-reduced-fade)`,
 *   `var(--ease-standard)`.
 */
export function themeVariables(): Record<string, string> {
  const variables: Record<string, string> = {};
  for (const [token, value] of Object.entries(colors)) variables[`--${token}`] = value;
  for (const [role, font] of Object.entries(fonts)) variables[`--font-${role}`] = font.stack;
  for (const [name, style] of Object.entries(typeScale)) {
    const family = fonts[style.font].stack;
    variables[`--type-${kebab(name)}`] =
      `${style.weight} ${style.size}px/${style.lineHeight} ${family}`;
    variables[`--type-${kebab(name)}-tracking`] =
      "letterSpacing" in style ? style.letterSpacing : "normal";
  }
  for (const [step, px] of Object.entries(space)) variables[`--space-${step}`] = `${px}px`;
  for (const [name, px] of Object.entries(radii)) variables[`--radius-${kebab(name)}`] = `${px}px`;
  for (const [name, px] of Object.entries(sizes)) variables[`--size-${kebab(name)}`] = `${px}px`;
  for (const [name, px] of Object.entries(borders)) {
    variables[`--border-${kebab(name)}`] = `${px}px`;
  }
  for (const [name, value] of Object.entries(opacity)) {
    variables[`--opacity-${kebab(name)}`] = String(value);
  }
  // The only see-through surfaces: `panel` over the scene, at 90% (plates, log) and 94% (dock).
  const [r, g, b] = parseHex(colors.panel);
  variables["--panel-overlay"] = `rgba(${r}, ${g}, ${b}, ${opacity.overlayPanel})`;
  variables["--panel-dock"] = `rgba(${r}, ${g}, ${b}, ${opacity.dockPanel})`;
  variables["--shadow-float"] = elevation[3].shadow;
  for (const [name, z] of Object.entries(layers)) variables[`--layer-${kebab(name)}`] = String(z);
  for (const [name, value] of Object.entries(motion)) {
    if (typeof value === "number") variables[`--dur-${durationName(name)}`] = `${value}ms`;
  }
  for (const [name, ms] of Object.entries(motion.ui)) {
    variables[`--dur-${durationName(name)}`] = `${ms}ms`;
  }
  variables["--dur-reduced-fade"] = `${reducedMotion.fadeMs}ms`;
  for (const [name, curve] of Object.entries(motion.easing)) {
    variables[`--ease-${kebab(name)}`] = curve;
  }
  return variables;
}

export function applyTheme(root: HTMLElement): void {
  for (const [name, value] of Object.entries(themeVariables())) root.style.setProperty(name, value);
}
