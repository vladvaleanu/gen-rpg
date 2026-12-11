import {
  type ClassId,
  catalog,
  catalogIndex,
  type EffectId,
  type FormId,
  isEffectId,
  isFormId,
  type RuneId,
} from "./catalog";
import { CLASSES } from "./classes";
import { describeSpell } from "./descriptions";
import { generateFallbackName, type NameOptions, validateName } from "./names";
import { anchorFragment, fixRomanianDiacritics, normalizeIncantation } from "./normalize";
import {
  type FinalSpell,
  finalSpellSchemaFor,
  interpreterChoiceSchema,
  type RejectionCategory,
} from "./schemas";
import { applyBudget, isPertinent } from "./spell";
import { repairVisuals } from "./visuals";

/**
 * Pipeline steps 5–7 (docs/DESIGN.md, "Pipeline" and "Validare: ce se repară și ce se
 * respinge"): turns a raw interpreter answer into a final spell, a rejection, or nothing.
 * Pure and deterministic. Moderation, the model call, hashing and the cache live on the server.
 */

export interface BuildInput {
  readonly classId: ClassId;
  /** The incantation as the player wrote it. */
  readonly text: string;
  /** Seed derived from the spell hash; fixes the fallback name. */
  readonly seed: string;
  /** Raw interpreter output, validated here. */
  readonly choice: unknown;
  /** Props' names a proposed name may start with (packages/props); see NameOptions. */
  readonly propNouns?: NameOptions["propNouns"];
}

export type BuildResult =
  | { readonly status: "dissipated" }
  | {
      readonly status: "rejected";
      readonly category: RejectionCategory;
      readonly quote?: string;
    }
  | { readonly status: "ok"; readonly spell: FinalSpell };

/** Priority of a rune whose words are not in the incantation: below any real priority. */
export const IMPLICIT_PRIORITY = 0;

interface AnchoredPick<Id extends RuneId = RuneId> {
  readonly id: Id;
  readonly priority: number;
  readonly quote: string | undefined;
}

const byImportance = (a: AnchoredPick, b: AnchoredPick) =>
  b.priority - a.priority || catalogIndex(a.id) - catalogIndex(b.id);

const isFormPick = (pick: AnchoredPick): pick is AnchoredPick<FormId> => isFormId(pick.id);
const isEffectPick = (pick: AnchoredPick): pick is AnchoredPick<EffectId> => isEffectId(pick.id);

const asDropped = (pick: AnchoredPick) =>
  pick.quote === undefined ? { id: pick.id } : { id: pick.id, quote: pick.quote };

export function buildSpell(input: BuildInput): BuildResult {
  const parsed = interpreterChoiceSchema.safeParse(input.choice);
  if (!parsed.success) return { status: "dissipated" };
  const choice = parsed.data;
  const text = normalizeIncantation(input.text);
  const cls = CLASSES[input.classId];

  // Quotes must be the player's words; a rune without them counts as implicit.
  const picks: AnchoredPick[] = choice.runes.map((pick) => {
    const quote = anchorFragment(pick.quote, text);
    return {
      id: pick.id,
      priority: quote === undefined ? IMPLICIT_PRIORITY : pick.priority,
      quote,
    };
  });

  const rejectionQuote = anchorFragment(choice.rejection?.quote, text);
  const pertinence = isPertinent(
    {
      pertinent: choice.pertinent,
      rejection: choice.rejection && {
        category: choice.rejection.category,
        quote: rejectionQuote,
      },
      runes: picks,
    },
    input.classId,
  );
  if (!pertinence.pertinent) {
    return pertinence.quote === undefined
      ? { status: "rejected", category: pertinence.category }
      : { status: "rejected", category: pertinence.category, quote: pertinence.quote };
  }

  const dropped: { id: RuneId; quote?: string }[] = [];
  let adjusted = false;

  // Form: the most important form the class has. A form the class lacks is replaced by the
  // class's first form; extra forms are dropped.
  const forms = picks.filter(isFormPick).sort(byImportance);
  const formPick = forms.find((pick) => cls.forms.includes(pick.id));
  const form: FormId = formPick?.id ?? cls.forms[0] ?? "projectile";
  for (const pick of forms) {
    if (pick !== formPick) {
      dropped.push(asDropped(pick));
      adjusted = true;
    }
  }

  // Element: always the class element (a foreign one was rejected above).
  const element = cls.element;
  const elementPick = picks.find((pick) => pick.id === element);

  // Effects: repeated ones are kept once, silently; ones the class lacks are dropped.
  const seen = new Set<EffectId>();
  const allowed: AnchoredPick<EffectId>[] = [];
  for (const pick of picks.filter(isEffectPick).sort(byImportance)) {
    if (seen.has(pick.id)) continue;
    seen.add(pick.id);
    const required = catalog.effects[pick.id].requiresElement;
    if (!cls.effects.includes(pick.id) || (required !== null && required !== element)) {
      dropped.push(asDropped(pick));
      adjusted = true;
      continue;
    }
    allowed.push(pick);
  }

  // Budget: at most two effects and 100 points; the least important go first.
  const budget = applyBudget(form, element, allowed);
  for (const id of budget.dropped) {
    const pick = allowed.find((p) => p.id === id);
    if (pick) dropped.push(asDropped(pick));
  }
  adjusted ||= budget.adjusted;

  const runes = { form, element, effects: budget.effects };
  const { visual } = repairVisuals(runes, choice.visual);

  const proposed =
    choice.proposedName === undefined
      ? undefined
      : fixRomanianDiacritics(choice.proposedName.trim().replace(/\s+/g, " "));
  const nameOptions: NameOptions = { propNouns: input.propNouns };
  const useProposed = proposed !== undefined && validateName(proposed, nameOptions).ok;

  const quotes: { id: RuneId; quote: string }[] = [];
  const keptPicks = [
    formPick,
    elementPick,
    ...budget.effects.map((id) => allowed.find((p) => p.id === id)),
  ];
  for (const pick of keptPicks) {
    if (pick?.quote !== undefined) quotes.push({ id: pick.id, quote: pick.quote });
  }

  const spell = finalSpellSchemaFor(nameOptions).parse({
    classId: input.classId,
    form,
    element,
    effects: budget.effects,
    dropped,
    adjusted,
    quotes,
    visual,
    name: useProposed && proposed ? proposed : generateFallbackName(runes, input.seed),
    nameSource: useProposed ? "proposed" : "fallback",
    description: describeSpell(runes),
    seed: input.seed,
  });
  return { status: "ok", spell };
}
