import { createHash } from "node:crypto";
import { castIncantation, type SpellInterpreter } from "@arena/interpreter";
import { type BuildResult, type ClassId, catalog, normalizeIncantation } from "@arena/runes";

/**
 * Pipeline steps 1–2 on the server (docs/DESIGN.md, "Pipeline"): the incantation's hash, its
 * seed, and the 10 s the interpreter has before the incantation dissipates. Moderation and the
 * cache come with PR 4.4.
 */

/** How long the interpreter may think: the incantation time in docs/DESIGN.md, "Resurse". */
export const INCANTATION_TIMEOUT_MS = 10_000;

/** SHA-256 of the normalized text, the class and the lexicon version (not the balance one). */
export function incantationHash(classId: ClassId, text: string): string {
  return createHash("sha256")
    .update(`${normalizeIncantation(text)}\n${classId}\n${catalog.lexiconVersion}`)
    .digest("hex");
}

/** The spell's seed: the start of its hash. It fixes the fallback name and the look. */
export function spellSeed(hash: string): string {
  return hash.slice(0, 16);
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`no answer in ${ms} ms`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

export interface Incantation {
  readonly hash: string;
  readonly result: BuildResult;
}

/** Interprets an incantation; an interpreter that does not answer in time dissipates it. */
export async function incant(
  interpreter: SpellInterpreter,
  classId: ClassId,
  text: string,
  timeoutMs = INCANTATION_TIMEOUT_MS,
): Promise<Incantation> {
  const hash = incantationHash(classId, text);
  const timed: SpellInterpreter = {
    id: interpreter.id,
    interpret: (request) => withTimeout(interpreter.interpret(request), timeoutMs),
  };
  const result = await castIncantation({
    interpreter: timed,
    classId,
    text,
    seed: spellSeed(hash),
  });
  return { hash, result };
}
