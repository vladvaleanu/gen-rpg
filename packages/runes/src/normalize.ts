/** Longest incantation the pipeline accepts, after normalization (docs/DESIGN.md, "Pipeline"). */
export const MAX_INCANTATION_LENGTH = 200;

/**
 * Pipeline step 1: lower case, no diacritics, collapsed spaces, at most 200 characters.
 * The result feeds the cache hash and is what quoted fragments are checked against.
 */
export function normalizeIncantation(text: string): string {
  return stripToComparable(text).slice(0, MAX_INCANTATION_LENGTH).trim();
}

/** Same normalization without the length cap, for comparing words and fragments. */
export function stripToComparable(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();
}

/** Romanian ș and ț take a comma below (U+0219, U+021B), not a cedilla. */
export function fixRomanianDiacritics(text: string): string {
  return text.replaceAll("ş", "ș").replaceAll("Ş", "Ș").replaceAll("ţ", "ț").replaceAll("Ţ", "Ț");
}

/** Returns the fragment when it occurs in the normalized incantation, otherwise undefined. */
export function anchorFragment(
  fragment: string | undefined,
  normalizedText: string,
): string | undefined {
  if (fragment === undefined) return undefined;
  const comparable = stripToComparable(fragment);
  if (comparable.length === 0) return undefined;
  return normalizedText.includes(comparable) ? fragment.trim() : undefined;
}
