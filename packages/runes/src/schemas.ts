import { z } from "zod";
import {
  BOT_IDS,
  CLASS_IDS,
  catalog,
  EFFECT_IDS,
  ELEMENT_IDS,
  FORM_IDS,
  RUNE_IDS,
} from "./catalog";
import { type NameOptions, validateName } from "./names";
import { MAX_INCANTATION_LENGTH } from "./normalize";
import { validateSpell } from "./spell";
import { IMPACTS, isAllowedVisual, MOTIONS, SHAPES } from "./visuals";

export const runeIdSchema = z.enum(RUNE_IDS);
export const formIdSchema = z.enum(FORM_IDS);
export const elementIdSchema = z.enum(ELEMENT_IDS);
export const effectIdSchema = z.enum(EFFECT_IDS);
export const classIdSchema = z.enum(CLASS_IDS);
export const botIdSchema = z.enum(BOT_IDS);

/** Fixed list of rejection reasons. The interpreter picks one; the text is hand-written. */
export const REJECTION_CATEGORIES = [
  "healing",
  "foreign_element",
  "control",
  "summon",
  "no_spell",
  "moderation",
] as const;
export const rejectionCategorySchema = z.enum(REJECTION_CATEGORIES);
export type RejectionCategory = z.infer<typeof rejectionCategorySchema>;

/** Words copied from the incantation. Checked against the text before use. */
const quoteSchema = z.string().trim().min(1).max(MAX_INCANTATION_LENGTH);

export const visualLayersSchema = z.object({
  shape: z.enum(SHAPES),
  motion: z.enum(MOTIONS),
  impact: z.enum(IMPACTS),
});

export const runePickSchema = z.object({
  id: runeIdSchema,
  /** Higher is more important. Runes without a valid quote count as lowest priority. */
  priority: z.number().int().min(1).max(10),
  quote: quoteSchema.optional(),
});
export type RunePick = z.infer<typeof runePickSchema>;

/**
 * What the interpreter returns (pipeline step 4): a verdict, chosen runes with priority and
 * the words that called them, visual layers and a proposed name. Never a number.
 */
export const interpreterChoiceSchema = z.object({
  pertinent: z.boolean(),
  rejection: z
    .object({
      category: rejectionCategorySchema,
      quote: quoteSchema.optional(),
    })
    .optional(),
  runes: z.array(runePickSchema).max(8),
  visual: visualLayersSchema.partial().optional(),
  proposedName: z.string().max(60).optional(),
});
export type InterpreterChoice = z.infer<typeof interpreterChoiceSchema>;

/**
 * A validated spell (pipeline steps 5–7). Choices only: numbers come from the catalog.
 * The name is checked with the props' names passed here (see NameOptions).
 */
export const finalSpellSchemaFor = (nameOptions: NameOptions = {}) =>
  z
    .object({
      classId: classIdSchema,
      form: formIdSchema,
      element: elementIdSchema,
      effects: z.array(effectIdSchema).max(catalog.rules.maxEffects),
      /** Runes asked for but removed, with the words that asked for them. */
      dropped: z.array(z.object({ id: runeIdSchema, quote: quoteSchema.optional() })),
      adjusted: z.boolean(),
      /** Words that called each kept rune. Shown to the author only. */
      quotes: z.array(z.object({ id: runeIdSchema, quote: quoteSchema })),
      visual: visualLayersSchema,
      name: z.string().min(1),
      nameSource: z.enum(["proposed", "fallback"]),
      description: z.string().min(1),
      seed: z.string().min(1),
    })
    .superRefine((spell, ctx) => {
      const check = validateSpell(spell.classId, [spell.form, spell.element, ...spell.effects]);
      if (!check.ok) {
        ctx.addIssue({
          code: "custom",
          message: `invalid runes: ${check.issues.map((issue) => issue.code).join(", ")}`,
        });
      }
      if (!isAllowedVisual(spell, spell.visual)) {
        ctx.addIssue({ code: "custom", message: "visual layers not allowed by the runes" });
      }
      if (!validateName(spell.name, nameOptions).ok) {
        ctx.addIssue({ code: "custom", message: "name breaks the name rules" });
      }
    });

/** A validated spell whose name starts with a noun of the world, not of the props. */
export const finalSpellSchema = finalSpellSchemaFor();
export type FinalSpell = z.infer<typeof finalSpellSchema>;
