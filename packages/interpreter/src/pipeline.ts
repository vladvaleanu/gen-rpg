import { PROP_NAME_NOUNS } from "@arena/props";
import { type BuildResult, buildSpell, type ClassId } from "@arena/runes";
import type { SpellInterpreter } from "./types";

/**
 * Pipeline steps 4–7 (docs/DESIGN.md, "Pipeline"): ask the interpreter, then validate, repair,
 * budget and name in code. Normalization and hashing (steps 1–2), moderation (3) and the cache
 * (8) are the server's. An interpreter that fails or answers nonsense dissipates the incantation.
 */
export interface CastInput {
  readonly interpreter: SpellInterpreter;
  readonly classId: ClassId;
  readonly text: string;
  /** From the incantation's hash: fixes the fallback name and the look. */
  readonly seed: string;
}

export async function castIncantation(input: CastInput): Promise<BuildResult> {
  let choice: unknown;
  try {
    choice = await input.interpreter.interpret({ classId: input.classId, text: input.text });
  } catch {
    return { status: "dissipated" };
  }
  return buildSpell({
    classId: input.classId,
    text: input.text,
    seed: input.seed,
    choice,
    propNouns: PROP_NAME_NOUNS,
  });
}
