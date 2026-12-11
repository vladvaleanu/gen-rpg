import { describe, expect, it } from "vitest";
import { CLASS_IDS, catalog } from "./catalog";
import { abilityRunes, CLASSES, classHp, getClass } from "./classes";
import { validateName } from "./names";
import { resolveStats, validateSpell } from "./spell";

describe("classes", () => {
  it("reads HP from the catalog", () => {
    expect(classHp("ashMage")).toBe(catalog.classStats.ashMage.hp);
    expect(classHp("frostKnight")).toBe(catalog.classStats.frostKnight.hp);
  });

  it("gives each class its own element and rune permissions", () => {
    expect(getClass("ashMage").element).toBe("fire");
    expect(getClass("frostKnight").element).toBe("frost");
    expect(getClass("frostKnight").forms).not.toContain("pulse");
    expect(getClass("frostKnight").effects).not.toContain("explosion");
    expect(getClass("frostKnight").effects).not.toContain("pool");
    expect(getClass("ashMage").effects).not.toContain("slow");
  });

  it("builds three valid base abilities per class, with valid names", () => {
    for (const id of CLASS_IDS) {
      for (const ability of CLASSES[id].baseAbilities) {
        const runes = abilityRunes(id, ability);
        expect(validateSpell(id, [runes.form, runes.element, ...runes.effects]).ok).toBe(true);
        expect(validateName(ability.name)).toEqual({ ok: true });
      }
    }
  });

  it("prices the base abilities as the design document says", () => {
    const costs = (id: (typeof CLASS_IDS)[number]) =>
      CLASSES[id].baseAbilities.map((ability) => resolveStats(abilityRunes(id, ability)).mana);
    expect(costs("ashMage")).toEqual([2, 3, 2]);
    expect(costs("frostKnight")).toEqual([2, 3, 3]);
  });
});
