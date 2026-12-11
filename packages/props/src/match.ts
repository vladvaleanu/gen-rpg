import { MAX_INCANTATION_LENGTH, stripToComparable } from "@arena/runes";
import { PROP_IDS, type PropId, propTerms } from "./catalog";

/**
 * Finds the object an incantation names, if it is in the props catalog. Words are compared
 * the way the pipeline compares them (packages/runes, normalize.ts: lower case, no
 * diacritics), against every written form of the object's name and synonyms.
 * Objects missing from the catalog are not detected here.
 */

export interface PropMatch {
  readonly id: PropId;
  /** The player's words that named the object, as written; anchored in the incantation. */
  readonly quote: string;
}

interface Pattern {
  readonly id: PropId;
  /** Normalized words, in order: ["vas", "de", "lut"]. */
  readonly words: readonly string[];
  readonly first: string;
}

interface Token {
  readonly start: number;
  readonly end: number;
  readonly comparable: string;
  /** Only whitespace separates it from the previous token, so a phrase may continue here. */
  readonly joined: boolean;
}

/** Patterns by their first word; longest phrases first, then catalog order. */
const PATTERNS_BY_FIRST_WORD: ReadonlyMap<string, readonly Pattern[]> = (() => {
  const toPattern = (id: PropId, form: string): Pattern => {
    const comparable = stripToComparable(form);
    return { id, words: comparable.split(" "), first: comparable.replace(/ .*$/, "") };
  };
  const patterns = PROP_IDS.flatMap((id) =>
    propTerms(id).flatMap((term) => [term.word, ...term.forms].map((form) => toPattern(id, form))),
  ).sort((a, b) => b.words.length - a.words.length);
  const byFirst = new Map<string, Pattern[]>();
  for (const pattern of patterns) {
    byFirst.set(pattern.first, [...(byFirst.get(pattern.first) ?? []), pattern]);
  }
  return byFirst;
})();

const WORD = /[\p{L}\p{M}]+/gu;

/**
 * The words of the incantation, up to the length the pipeline keeps (normalizeIncantation),
 * so a quote is always inside the text that is anchored and cached.
 */
function tokensOf(text: string): Token[] {
  const tokens: Token[] = [];
  let previousEnd: number | undefined;
  for (const match of text.matchAll(WORD)) {
    const start = match.index;
    const end = start + match[0].length;
    if (stripToComparable(text.slice(0, end)).length > MAX_INCANTATION_LENGTH) break;
    const joined = previousEnd !== undefined && /^\s+$/.test(text.slice(previousEnd, start));
    tokens.push({ start, end, comparable: stripToComparable(match[0]), joined });
    previousEnd = end;
  }
  return tokens;
}

/** End offset in the text when the pattern starts at token `at`, otherwise undefined. */
function matchAt(words: readonly string[], tokens: readonly Token[], at: number) {
  let end: number | undefined;
  for (const [k, word] of words.entries()) {
    const token = tokens[at + k];
    if (token === undefined || token.comparable !== word || (k > 0 && !token.joined)) {
      return undefined;
    }
    end = token.end;
  }
  return end;
}

/**
 * The first object the incantation names, with the words that named it, or undefined.
 * Whole words only: „pizzeria” is not a pizza. At one position the longest phrase wins.
 */
export function matchProp(text: string): PropMatch | undefined {
  const tokens = tokensOf(text);
  for (const [at, token] of tokens.entries()) {
    for (const pattern of PATTERNS_BY_FIRST_WORD.get(token.comparable) ?? []) {
      const end = matchAt(pattern.words, tokens, at);
      if (end !== undefined) return { id: pattern.id, quote: text.slice(token.start, end) };
    }
  }
  return undefined;
}
