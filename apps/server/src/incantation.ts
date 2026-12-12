import { createHash } from "node:crypto";
import { castIncantation, type SpellInterpreter } from "@arena/interpreter";
import { type BuildResult, type ClassId, catalog, normalizeIncantation } from "@arena/runes";

/**
 * Pipeline steps 1–2 and 8 on the server (docs/DESIGN.md, "Pipeline"): the incantation's hash,
 * its seed, the cache of raw interpretations, and the 10 s the interpreter has before the
 * incantation dissipates. Moderation comes with PR 4.4.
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
  /** The answer came from the cache. */
  readonly cached: boolean;
  /** Time spent, in ms. */
  readonly ms: number;
  /** Over the player's hourly limit: the interpreter was not asked. */
  readonly limited: boolean;
}

/** Raw interpretations by incantation hash (the `interpretations` table). */
export interface IncantationCache {
  get(key: string): Promise<unknown>;
  put(key: string, classId: ClassId, interpreter: string, choice: unknown): Promise<void>;
}

/**
 * Interprets an incantation. A cached answer is used at once, and steps 5–7 run again with the
 * current catalog; a new answer is cached unless it dissipated. An interpreter that does not
 * answer in time dissipates the incantation.
 */
export async function incant(
  interpreter: SpellInterpreter,
  classId: ClassId,
  text: string,
  timeoutMs = INCANTATION_TIMEOUT_MS,
  cache?: IncantationCache,
  /** Called before asking the interpreter (not for cached answers); false stops it. */
  allow?: () => boolean,
): Promise<Incantation> {
  const started = Date.now();
  const hash = incantationHash(classId, text);
  const saved = cache ? await cache.get(hash) : undefined;
  if (saved === undefined && allow && !allow()) {
    return { hash, result: { status: "dissipated" }, cached: false, ms: 0, limited: true };
  }
  let raw: unknown;
  const source: SpellInterpreter =
    saved !== undefined
      ? { id: "cache", interpret: () => Promise.resolve(saved) }
      : {
          id: interpreter.id,
          interpret: async (request) => {
            raw = await withTimeout(interpreter.interpret(request), timeoutMs);
            return raw;
          },
        };
  const result = await castIncantation({
    interpreter: source,
    classId,
    text,
    seed: spellSeed(hash),
  });
  if (cache && saved === undefined && result.status !== "dissipated") {
    await cache.put(hash, classId, interpreter.id, raw);
  }
  return { hash, result, cached: saved !== undefined, ms: Date.now() - started, limited: false };
}
