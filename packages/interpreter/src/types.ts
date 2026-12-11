import type { ClassId } from "@arena/runes";

/**
 * Pipeline step 4 (docs/DESIGN.md, "Pipeline"): an interpreter reads an incantation and picks
 * runes, priorities, the words that called them, visual layers and a name. Never a number.
 * Two implementations: MockInterpreter (word rules from the catalog's lexicon, for tests,
 * development and the playground) and AnthropicInterpreter (the language model, on the server).
 */
export interface InterpretRequest {
  readonly classId: ClassId;
  /** The incantation as the player wrote it. */
  readonly text: string;
}

export interface SpellInterpreter {
  /** Shown in logs and telemetry, never to the player. */
  readonly id: string;
  /**
   * The raw answer: whatever the interpreter returns. It is validated by the pipeline
   * (`buildSpell`), never trusted.
   */
  interpret(request: InterpretRequest): Promise<unknown>;
}
