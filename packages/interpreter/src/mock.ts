import {
  type EffectId,
  type InterpreterChoice,
  isEffectId,
  isFormId,
  MAX_INCANTATION_LENGTH,
  type RejectionCategory,
  RUNE_IDS,
  type RuneId,
  runeLexicon,
  stripToComparable,
} from "@arena/runes";
import type { InterpretRequest, SpellInterpreter } from "./types";

/**
 * MockInterpreter: word rules built from the catalog's lexicon (docs/DESIGN.md, "Lexiconul
 * runelor"). It reads the same trigger words the language model gets in its instructions, so it
 * stands in for it in tests, in development without an API key and in the playground.
 * Deterministic and pure. It only picks; the pipeline (`buildSpell`) validates and repairs.
 */

/** Words that make a spell impossible for every class (docs/DESIGN.md, "Categorii de respingere"). */
export const REJECTION_TRIGGERS: Readonly<
  Record<Extract<RejectionCategory, "healing" | "control" | "summon">, readonly string[]>
> = {
  healing: ["vindec", "vindecare", "mă refac", "regenerez", "readuc la viață", "înviez", "leac"],
  control: [
    "paralizează",
    "îl paralizez",
    "oprește timpul",
    "îl oprește de tot",
    "îl îngheață complet",
    "îl împietrește",
    "îi controlez mintea",
    "îl hipnotizez",
    "îl imobilizează",
  ],
  summon: ["invoc", "chem un", "cheamă un", "armată de", "servitor", "slujitor", "aliat"],
};

type Meaning =
  | { readonly kind: "rune"; readonly id: RuneId }
  | { readonly kind: "reject"; readonly category: RejectionCategory };

interface Trigger {
  readonly meaning: Meaning;
  readonly words: readonly string[];
}

interface Word {
  /** Lower case, no diacritics, no punctuation at the edges: what triggers compare against. */
  readonly comparable: string;
  /** The player's word, with diacritics, for the quote shown on the card. */
  readonly display: string;
}

interface Match {
  readonly meaning: Meaning;
  readonly start: number;
  readonly quote: string;
}

const EDGE_PUNCTUATION = /^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu;

/** A trigger word matches a word that starts with it ("foc" → "focul"), short words exactly. */
const MIN_PREFIX = 3;

function comparable(word: string): string {
  return stripToComparable(word).replace(EDGE_PUNCTUATION, "");
}

function phraseWords(phrase: string): string[] {
  return phrase.split(" ").map(comparable).filter(Boolean);
}

/** Every trigger, the longest first, so "trece prin armură" wins over "armură". */
export const TRIGGERS: readonly Trigger[] = [
  ...RUNE_IDS.flatMap((id) =>
    runeLexicon(id).triggers.map((phrase) => ({
      meaning: { kind: "rune" as const, id },
      words: phraseWords(phrase),
    })),
  ),
  ...Object.entries(REJECTION_TRIGGERS).flatMap(([category, phrases]) =>
    phrases.map((phrase) => ({
      meaning: { kind: "reject" as const, category: category as RejectionCategory },
      words: phraseWords(phrase),
    })),
  ),
].sort(
  (a, b) => b.words.length - a.words.length || b.words.join(" ").length - a.words.join(" ").length,
);

function textWords(text: string): Word[] {
  const words: Word[] = [];
  let length = 0;
  for (const token of text.split(/\s+/)) {
    const value = comparable(token);
    if (!value) continue;
    length += value.length + 1;
    if (length > MAX_INCANTATION_LENGTH + 1) break;
    words.push({ comparable: value, display: token.replace(EDGE_PUNCTUATION, "") });
  }
  return words;
}

function wordMatches(word: string, trigger: string): boolean {
  return word === trigger || (trigger.length >= MIN_PREFIX && word.startsWith(trigger));
}

/** Finds every trigger in the text; a word belongs to at most one trigger. */
export function findTriggers(text: string): Match[] {
  const words = textWords(text);
  const claimed = new Array<boolean>(words.length).fill(false);
  const matches: Match[] = [];
  for (const trigger of TRIGGERS) {
    const size = trigger.words.length;
    for (let start = 0; start + size <= words.length; start++) {
      const span = words.slice(start, start + size);
      const free = claimed.slice(start, start + size).every((taken) => !taken);
      const fits = span.every((word, i) => wordMatches(word.comparable, trigger.words[i] ?? ""));
      if (!free || !fits) continue;
      for (let i = start; i < start + size; i++) claimed[i] = true;
      matches.push({
        meaning: trigger.meaning,
        start,
        quote: span.map((word) => word.display).join(" "),
      });
    }
  }
  return matches.sort((a, b) => a.start - b.start);
}

/** Priority of the first rune of a kind; each later one is worth one less. */
const FIRST_PRIORITY = { form: 9, element: 9, effect: 8 } as const;

/** The rune choice for an incantation, from the lexicon's words alone. */
export function mockChoice(text: string): InterpreterChoice {
  const matches = findTriggers(text);
  const rejection = matches.find((match) => match.meaning.kind === "reject");
  if (rejection?.meaning.kind === "reject") {
    return {
      pertinent: false,
      rejection: { category: rejection.meaning.category, quote: rejection.quote },
      runes: [],
    };
  }

  // The first occurrence of each rune, in the order of the text.
  const seen = new Set<RuneId>();
  const runes = matches.flatMap((match) => {
    if (match.meaning.kind !== "rune" || seen.has(match.meaning.id)) return [];
    seen.add(match.meaning.id);
    return [{ id: match.meaning.id, quote: match.quote }];
  });
  const count = { form: 0, element: 0, effect: 0 };
  const picks = runes.map(({ id, quote }) => {
    const kind = isFormId(id) ? "form" : isEffectId(id) ? "effect" : "element";
    const priority = Math.max(1, FIRST_PRIORITY[kind] - count[kind]);
    count[kind] += 1;
    return { id, priority, quote };
  });

  const effects = picks.map((pick) => pick.id).filter(isEffectId);
  if (count.form === 0 && effects.length === 0) {
    return { pertinent: false, rejection: { category: "no_spell" }, runes: [] };
  }
  if (count.form === 0) {
    // No words for the form: around you if it protects, otherwise thrown at the opponent.
    const guards: readonly EffectId[] = ["shield", "dodge"];
    const form = effects.some((effect) => guards.includes(effect)) ? "orbit" : "projectile";
    return { pertinent: true, runes: [...picks, { id: form, priority: 1 }] };
  }
  return { pertinent: true, runes: picks };
}

export class MockInterpreter implements SpellInterpreter {
  readonly id = "mock";

  interpret(request: InterpretRequest): Promise<unknown> {
    return Promise.resolve(mockChoice(request.text));
  }
}
