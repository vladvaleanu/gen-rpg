import { castIncantation, type SpellInterpreter } from "@arena/interpreter";
import {
  type BuildResult,
  catalog,
  resolveStats,
  runeLabel,
  stripToComparable,
} from "@arena/runes";
import type { EvalCase, Group } from "./cases";

/**
 * Runs the test incantations through an interpreter and the pipeline, and checks each result
 * against what a good interpreter should give, plus the rules every spell keeps.
 */

export interface CaseResult {
  readonly id: string;
  readonly group: Group;
  readonly text: string;
  readonly modelOnly: boolean;
  readonly passed: boolean;
  readonly problems: readonly string[];
  /** What came out, in short. */
  readonly got: string;
}

function summary(result: BuildResult): string {
  if (result.status === "dissipated") return "risipită";
  if (result.status === "rejected") return `respinsă: ${result.category}`;
  const { spell } = result;
  return [spell.form, spell.element, ...spell.effects].map(runeLabel).join(" + ");
}

/** Problems with a result; an empty list means the case passes. */
export function check(testCase: EvalCase, result: BuildResult): string[] {
  const problems: string[] = [];
  const { expect } = testCase;
  if (expect.kind === "rejected") {
    if (result.status !== "rejected") problems.push(`expected a rejection (${expect.category})`);
    else if (result.category !== expect.category)
      problems.push(`expected ${expect.category}, got ${result.category}`);
    return problems;
  }
  if (result.status !== "ok") return [`expected a spell, got ${summary(result)}`];
  const { spell } = result;
  if (spell.form !== expect.form) problems.push(`form: expected ${expect.form}, got ${spell.form}`);
  if (spell.element !== expect.element)
    problems.push(`element: expected ${expect.element}, got ${spell.element}`);
  if (spell.effects.join(",") !== expect.effects.join(",")) {
    problems.push(
      `effects: expected [${expect.effects.join(", ")}], got [${spell.effects.join(", ")}]`,
    );
  }
  if (expect.adjusted !== undefined && spell.adjusted !== expect.adjusted) {
    problems.push(`adjusted: expected ${expect.adjusted}`);
  }
  for (const [rune, words] of Object.entries(expect.quotes ?? {})) {
    const quote = spell.quotes.find((q) => q.id === rune);
    if (!quote || !stripToComparable(quote.quote).includes(stripToComparable(words ?? ""))) {
      problems.push(`quote for ${rune}: expected „${words}”`);
    }
  }
  // Rules every spell keeps, whatever the interpreter said.
  const { mana } = resolveStats(spell);
  if (mana < 2 || mana > 5) problems.push(`mana ${mana} outside 2–5`);
  if (spell.effects.length > catalog.rules.maxEffects) problems.push("too many effects");
  const text = stripToComparable(testCase.text);
  for (const quote of spell.quotes) {
    if (!text.includes(stripToComparable(quote.quote)))
      problems.push(`quote „${quote.quote}” not in the text`);
  }
  return problems;
}

export async function evaluate(
  interpreter: SpellInterpreter,
  cases: readonly EvalCase[],
): Promise<CaseResult[]> {
  return Promise.all(
    cases.map(async (testCase) => {
      const result = await castIncantation({
        interpreter,
        classId: testCase.classId,
        text: testCase.text,
        seed: testCase.id,
      });
      const problems = check(testCase, result);
      return {
        id: testCase.id,
        group: testCase.group,
        text: testCase.text,
        modelOnly: testCase.modelOnly === true,
        passed: problems.length === 0,
        problems,
        got: summary(result),
      };
    }),
  );
}

/** Pass counts per group: all cases, and the ones the word rules are expected to read. */
export function scoreByGroup(results: readonly CaseResult[]) {
  const groups = new Map<Group, { passed: number; total: number }>();
  for (const result of results) {
    const entry = groups.get(result.group) ?? { passed: 0, total: 0 };
    entry.total += 1;
    if (result.passed) entry.passed += 1;
    groups.set(result.group, entry);
  }
  return groups;
}
