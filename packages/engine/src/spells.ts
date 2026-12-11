import {
  catalog,
  defaultVisuals,
  effectIdSchema,
  elementIdSchema,
  formIdSchema,
  isAllowedVisual,
  validateSpell,
  visualLayersSchema,
} from "@arena/runes";
import { z } from "zod";
import { type FighterClass, fighterKit, isBot } from "./fighters";

/**
 * A spell as the engine knows it: identity, name, runes and look. Its numbers are not here:
 * the engine reads them from the catalog at resolution (`resolveStats`), so a rebalance applies
 * to every spell, saved or not.
 */
export const matchSpellSchema = z.object({
  /** Stable within a match: the crowd counts casts per id (first cast, third cast). */
  id: z.string().min(1).max(64),
  /** Shown as a proper noun by the HUD and the announcer. */
  name: z.string().min(1).max(60),
  form: formIdSchema,
  element: elementIdSchema,
  effects: z.array(effectIdSchema).max(catalog.rules.maxEffects),
  /** Passed through to the clients for the animation; the engine never reads them. */
  visual: visualLayersSchema,
  seed: z.string().min(1).max(64),
});
export type MatchSpell = z.infer<typeof matchSpellSchema>;

/**
 * True when the class may cast the spell: valid runes for the class and a look the runes allow.
 * A bot casts only its fixed abilities.
 */
export function isSpellAllowed(classId: FighterClass, spell: MatchSpell): boolean {
  if (isBot(classId)) return false;
  const runes = validateSpell(classId, [spell.form, spell.element, ...spell.effects]);
  return runes.ok && isAllowedVisual(spell, spell.visual);
}

/** The three base abilities of a class, as match spells. Their look is the default of their runes. */
export function abilitySpells(classId: FighterClass): [MatchSpell, MatchSpell, MatchSpell] {
  const { element, baseAbilities } = fighterKit(classId);
  const [first, second, third] = baseAbilities;
  const toSpell = (ability: typeof first): MatchSpell => {
    const runes = { form: ability.form, element, effects: ability.effects };
    return {
      id: ability.id,
      name: ability.name,
      form: runes.form,
      element: runes.element,
      effects: [...runes.effects],
      visual: defaultVisuals(runes),
      seed: `${classId}:${ability.id}`,
    };
  };
  return [toSpell(first), toSpell(second), toSpell(third)];
}
