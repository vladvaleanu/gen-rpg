import {
  allowedVisuals,
  CLASS_IDS,
  CLASSES,
  type ClassId,
  type EffectId,
  validateSpell,
} from "@arena/runes";
import type { SpellLike } from "./compose";

/**
 * Every look a valid spell can have: each class's valid rune sets (form, the class element, up to
 * two effects) times every shape, motion and impact its runes allow. The tests run the whole
 * list; the lab page (PR 7.3) shows it one by one.
 */

export interface SpellCombination extends SpellLike {
  readonly classId: ClassId;
}

function effectSets(effects: readonly EffectId[]): EffectId[][] {
  const sets: EffectId[][] = [[]];
  effects.forEach((first, i) => {
    sets.push([first]);
    for (const second of effects.slice(i + 1)) sets.push([first, second]);
  });
  return sets;
}

export function spellCombinations(classes: readonly ClassId[] = CLASS_IDS): SpellCombination[] {
  const out: SpellCombination[] = [];
  for (const classId of classes) {
    const cls = CLASSES[classId];
    for (const form of cls.forms) {
      for (const effects of effectSets(cls.effects)) {
        if (!validateSpell(classId, [form, cls.element, ...effects]).ok) continue;
        const options = allowedVisuals({ form, element: cls.element, effects });
        for (const shape of options.shapes) {
          for (const motion of options.motions) {
            for (const impact of options.impacts) {
              out.push({
                classId,
                form,
                element: cls.element,
                effects,
                visual: { shape, motion, impact },
                seed: [classId, form, ...effects, shape, motion, impact].join(":"),
              });
            }
          }
        }
      }
    }
  }
  return out;
}
