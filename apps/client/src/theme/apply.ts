import { colors, fonts } from "./tokens";

/**
 * The design tokens as CSS custom properties on the document (`var(--gold)`, `var(--font-ui)`),
 * so the styles never repeat a value from `tokens.ts`.
 */
export function themeVariables(): Record<string, string> {
  const variables: Record<string, string> = {};
  for (const [token, value] of Object.entries(colors)) variables[`--${token}`] = value;
  for (const [role, font] of Object.entries(fonts)) variables[`--font-${role}`] = font.stack;
  return variables;
}

export function applyTheme(root: HTMLElement): void {
  for (const [name, value] of Object.entries(themeVariables())) root.style.setProperty(name, value);
}
