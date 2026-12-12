/**
 * The name rules of the entry (docs/screens/01-intrare.md): 3–16 characters after trimming the
 * ends; letters (ă â î ș ț included), digits, space, - and _. The server checks the same rules
 * (apps/server/src/api.ts, `playerNameSchema`) and may still refuse a name.
 */
export const NAME_MIN_LENGTH = 3;
export const NAME_MAX_LENGTH = 16;
const NAME_CHARACTERS = /^[\p{L}\p{N} _-]+$/u;

export type NameProblem = "tooShort" | "tooLong" | "characters";

/** What is wrong with a name, checked after trimming; null when it may be sent. */
export function nameProblem(name: string): NameProblem | null {
  const trimmed = name.trim();
  const length = [...trimmed].length;
  if (length < NAME_MIN_LENGTH) return "tooShort";
  if (length > NAME_MAX_LENGTH) return "tooLong";
  return NAME_CHARACTERS.test(trimmed) ? null : "characters";
}
