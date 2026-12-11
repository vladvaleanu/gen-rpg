import { describe, expect, it } from "vitest";
import { catalog, runeCost } from "./catalog";
import {
  applyBudget,
  computePower,
  cooldownTurns,
  isPertinent,
  manaCost,
  resolveStats,
  type sortEffects,
  validateSpell,
} from "./spell";

const codes = (result: ReturnType<typeof validateSpell>) =>
  result.ok ? [] : result.issues.map((issue) => issue.code);

describe("validateSpell", () => {
  it("accepts one form, the class element and up to two allowed effects", () => {
    const result = validateSpell("ashMage", ["projectile", "fire", "pool", "explosion"]);
    expect(result).toEqual({
      ok: true,
      spell: { form: "projectile", element: "fire", effects: ["explosion", "pool"] },
    });
  });

  it("accepts a spell with no effects", () => {
    expect(validateSpell("frostKnight", ["wave", "frost"]).ok).toBe(true);
  });

  it("needs exactly one form", () => {
    expect(codes(validateSpell("ashMage", ["fire"]))).toContain("missing_form");
    expect(codes(validateSpell("ashMage", ["projectile", "wave", "fire"]))).toContain(
      "multiple_forms",
    );
  });

  it("needs exactly one element, and it must be the class element", () => {
    expect(codes(validateSpell("ashMage", ["projectile"]))).toContain("missing_element");
    expect(codes(validateSpell("ashMage", ["projectile", "frost"]))).toContain(
      "element_not_allowed",
    );
    expect(codes(validateSpell("ashMage", ["projectile", "fire", "frost"]))).toContain(
      "multiple_elements",
    );
  });

  it("refuses forms and effects the class does not have", () => {
    expect(codes(validateSpell("frostKnight", ["pulse", "frost"]))).toContain("form_not_allowed");
    expect(codes(validateSpell("frostKnight", ["projectile", "frost", "explosion"]))).toContain(
      "effect_not_allowed",
    );
    expect(codes(validateSpell("ashMage", ["projectile", "fire", "slow"]))).toEqual([
      "effect_not_allowed",
      "effect_requires_element",
    ]);
  });

  it("refuses repeated effects and more than two effects", () => {
    expect(codes(validateSpell("ashMage", ["projectile", "fire", "burn", "burn"]))).toContain(
      "duplicate_effect",
    );
    expect(
      codes(validateSpell("ashMage", ["projectile", "fire", "burn", "pool", "explosion"])),
    ).toContain("too_many_effects");
  });
});

describe("computePower, manaCost and cooldownTurns", () => {
  it("sums the rune costs", () => {
    const spell = { form: "projectile", element: "fire", effects: ["explosion", "pool"] } as const;
    expect(computePower(spell)).toBe(
      runeCost("projectile") + runeCost("fire") + runeCost("explosion") + runeCost("pool"),
    );
  });

  it("divides power by the catalog's power per mana, rounding up", () => {
    const step = catalog.rules.powerPerMana;
    expect(manaCost(step)).toBe(1);
    expect(manaCost(step + 1)).toBe(2);
    expect(manaCost(2 * step)).toBe(2);
  });

  it("refuses a power that is not a positive integer", () => {
    expect(() => manaCost(0)).toThrow(RangeError);
    expect(() => manaCost(12.5)).toThrow(RangeError);
  });

  it("gives the design document's mana steps (docs/DESIGN.md, Trepte de mană)", () => {
    const mana = (effects: Parameters<typeof sortEffects>[0]) =>
      resolveStats({ form: "projectile", element: "frost", effects }).mana;
    expect(mana([])).toBe(2);
    expect(mana(["volley"])).toBe(3);
    expect(mana(["pierce"])).toBe(3);
    expect(mana(["volley", "shield"])).toBe(4);
    expect(mana(["dodge"])).toBe(4);
    expect(mana(["dodge", "pierce"])).toBe(5);
    expect(mana(["dodge", "volley"])).toBe(5);
  });

  it("uses the cooldown tier of the mana cost", () => {
    for (const tier of catalog.rules.cooldownTiers) {
      expect(cooldownTurns(tier.upToMana)).toBe(tier.turns);
    }
    expect(cooldownTurns(2)).toBe(1);
    expect(cooldownTurns(5)).toBe(2);
  });
});

describe("applyBudget", () => {
  it("keeps everything when it fits", () => {
    const result = applyBudget("projectile", "fire", [
      { id: "pool", priority: 3 },
      { id: "explosion", priority: 5 },
    ]);
    expect(result).toEqual({
      effects: ["explosion", "pool"],
      dropped: [],
      adjusted: false,
      power: 80,
    });
  });

  it("drops the lowest priority until two effects remain", () => {
    const result = applyBudget("projectile", "fire", [
      { id: "explosion", priority: 9 },
      { id: "burn", priority: 2 },
      { id: "pool", priority: 6 },
    ]);
    expect(result.effects).toEqual(["explosion", "pool"]);
    expect(result.dropped).toEqual(["burn"]);
    expect(result.adjusted).toBe(true);
  });

  it("on equal priority drops the more expensive effect first", () => {
    const result = applyBudget("projectile", "fire", [
      { id: "dodge", priority: 4 },
      { id: "burn", priority: 4 },
      { id: "volley", priority: 8 },
    ]);
    expect(result.dropped).toEqual(["dodge"]);
  });

  it("on equal priority and cost drops the later effect in the catalog first", () => {
    const result = applyBudget("projectile", "fire", [
      { id: "volley", priority: 4 },
      { id: "explosion", priority: 4 },
      { id: "burn", priority: 9 },
    ]);
    expect(result.dropped).toEqual(["volley"]);
  });
});

describe("isPertinent", () => {
  const rune = (id: "projectile" | "fire" | "frost", quote?: string) =>
    quote === undefined ? { id, priority: 5 } : { id, priority: 5, quote };

  it("passes a choice with a form and the class element", () => {
    expect(
      isPertinent({ pertinent: true, runes: [rune("projectile"), rune("fire")] }, "ashMage"),
    ).toEqual({ pertinent: true });
  });

  it("keeps the interpreter's own category and quote", () => {
    expect(
      isPertinent(
        {
          pertinent: false,
          rejection: { category: "healing", quote: "mă vindec" },
          runes: [],
        },
        "ashMage",
      ),
    ).toEqual({ pertinent: false, category: "healing", quote: "mă vindec" });
  });

  it("defaults to no_spell when the interpreter gives no category", () => {
    expect(isPertinent({ pertinent: false, runes: [] }, "ashMage")).toEqual({
      pertinent: false,
      category: "no_spell",
    });
  });

  it("rejects a choice without a form as no_spell", () => {
    expect(isPertinent({ pertinent: true, runes: [rune("fire")] }, "ashMage")).toEqual({
      pertinent: false,
      category: "no_spell",
    });
  });

  it("rejects another class's element as foreign_element, with its words", () => {
    expect(
      isPertinent(
        { pertinent: true, runes: [rune("projectile"), rune("frost", "de gheață")] },
        "ashMage",
      ),
    ).toEqual({ pertinent: false, category: "foreign_element", quote: "de gheață" });
  });
});
