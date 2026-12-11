import { describe, expect, it } from "vitest";
import {
  type Catalog,
  CLASS_IDS,
  catalog,
  catalogIndex,
  catalogSchema,
  EFFECT_IDS,
  ELEMENT_IDS,
  FORM_IDS,
  isEffectId,
  isElementId,
  isFormId,
  RUNE_IDS,
  runeCost,
  runeKind,
  runeLabel,
  runeLexicon,
} from "./catalog";

const clone = (value: Catalog): Catalog => JSON.parse(JSON.stringify(value));

describe("catalog", () => {
  it("parses with its own schema", () => {
    expect(catalogSchema.safeParse(catalog).success).toBe(true);
  });

  it("rejects a catalog with a non-integer cost", () => {
    const broken = clone(catalog);
    broken.forms.projectile.cost = 30.5;
    expect(catalogSchema.safeParse(broken).success).toBe(false);
  });

  it("rejects cooldown tiers that do not cover the highest mana cost", () => {
    const broken = clone(catalog);
    broken.rules.cooldownTiers = [{ upToMana: 2, turns: 1 }];
    expect(catalogSchema.safeParse(broken).success).toBe(false);
  });

  it("rejects cooldown tiers out of order", () => {
    const broken = clone(catalog);
    broken.rules.cooldownTiers = [
      { upToMana: 5, turns: 2 },
      { upToMana: 2, turns: 1 },
    ];
    expect(catalogSchema.safeParse(broken).success).toBe(false);
  });

  it("has a rune entry, a Romanian label and a lexicon for every rune id", () => {
    for (const id of RUNE_IDS) {
      expect(runeCost(id)).toBeGreaterThan(0);
      expect(runeLabel(id)).toMatch(/^\p{Lu}/u);
      expect(runeLexicon(id).triggers.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("keeps ids in catalog order and classifies them", () => {
    expect(RUNE_IDS).toEqual([...FORM_IDS, ...ELEMENT_IDS, ...EFFECT_IDS]);
    expect(catalogIndex("projectile")).toBe(0);
    expect(catalogIndex("dodge")).toBe(RUNE_IDS.length - 1);
    for (const id of FORM_IDS) expect([isFormId(id), runeKind(id)]).toEqual([true, "form"]);
    for (const id of ELEMENT_IDS) {
      expect([isElementId(id), runeKind(id)]).toEqual([true, "element"]);
    }
    for (const id of EFFECT_IDS) expect([isEffectId(id), runeKind(id)]).toEqual([true, "effect"]);
    expect(isFormId("pizza")).toBe(false);
  });

  it("holds the HP of every class", () => {
    for (const id of CLASS_IDS) expect(catalog.classStats[id].hp).toBeGreaterThan(0);
  });

  it("lets any two effects fit the budget, so only a third effect is ever trimmed", () => {
    const base = runeCost("projectile") + runeCost("fire");
    const costs = EFFECT_IDS.map(runeCost).sort((a, b) => b - a);
    const [first = 0, second = 0] = costs;
    expect(base + first + second).toBeLessThanOrEqual(catalog.rules.powerBudget);
  });
});
