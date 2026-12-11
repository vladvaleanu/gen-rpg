import { CLASSES, type ClassId, type EffectId, type SpellRunes, validateSpell } from "@arena/runes";

function combinations<T>(items: readonly T[], size: number): T[][] {
  if (size === 0) return [[]];
  return items.flatMap((item, i) =>
    combinations(items.slice(i + 1), size - 1).map((rest) => [item, ...rest]),
  );
}

/** Every valid spell of a class: each allowed form with 0, 1 or 2 allowed effects. */
export function enumerateSpells(classId: ClassId): SpellRunes[] {
  const cls = CLASSES[classId];
  const spells: SpellRunes[] = [];
  for (const form of cls.forms) {
    for (const size of [0, 1, 2]) {
      for (const effects of combinations<EffectId>(cls.effects, size)) {
        const check = validateSpell(classId, [form, cls.element, ...effects]);
        if (check.ok) spells.push(check.spell);
      }
    }
  }
  return spells;
}
