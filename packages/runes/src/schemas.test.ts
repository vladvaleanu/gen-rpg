import { describe, expect, it } from "vitest";
import { finalSpellSchema, finalSpellSchemaFor, interpreterChoiceSchema } from "./schemas";

const valid = {
  classId: "ashMage",
  form: "projectile",
  element: "fire",
  effects: ["explosion"],
  dropped: [],
  adjusted: false,
  quotes: [{ id: "explosion", quote: "explodează" }],
  visual: { shape: "lance", motion: "arc", impact: "explosion" },
  name: "Lance de jar",
  nameSource: "proposed",
  description: "Lovește din zbor și explodează la impact.",
  seed: "seed-1",
};

const messages = (value: unknown) => {
  const result = finalSpellSchema.safeParse(value);
  return result.success ? [] : result.error.issues.map((issue) => issue.message);
};

describe("finalSpellSchema", () => {
  it("accepts a valid spell", () => {
    expect(messages(valid)).toEqual([]);
  });

  it("refuses runes the class cannot use", () => {
    expect(messages({ ...valid, classId: "frostKnight", element: "frost" })).toEqual([
      "invalid runes: effect_not_allowed",
    ]);
  });

  it("refuses visual layers the runes do not allow", () => {
    expect(
      messages({ ...valid, visual: { shape: "orbitalRing", motion: "arc", impact: "explosion" } }),
    ).toEqual(["visual layers not allowed by the runes"]);
  });

  it("refuses a name that breaks the name rules", () => {
    expect(messages({ ...valid, name: "Lancea Supremă" })).toEqual(["name breaks the name rules"]);
  });

  it("accepts a name that starts with a prop only when given the props' names", () => {
    const withProp = { ...valid, name: "Pizza în flăcări" };
    const propNouns = [{ word: "pizza", gender: "f", forms: [] }] as const;
    expect(finalSpellSchemaFor({ propNouns }).safeParse(withProp).success).toBe(true);
    expect(messages(withProp)).toEqual(["name breaks the name rules"]);
  });

  it("refuses more effects than the catalog allows", () => {
    expect(messages({ ...valid, effects: ["explosion", "burn", "pool"] }).length).toBeGreaterThan(
      0,
    );
  });
});

describe("interpreterChoiceSchema", () => {
  it("accepts a minimal rejection without visuals or name", () => {
    expect(
      interpreterChoiceSchema.safeParse({
        pertinent: false,
        rejection: { category: "summon" },
        runes: [],
      }).success,
    ).toBe(true);
  });

  it("refuses priorities outside 1–10 and unknown categories", () => {
    expect(
      interpreterChoiceSchema.safeParse({
        pertinent: true,
        runes: [{ id: "projectile", priority: 11 }],
      }).success,
    ).toBe(false);
    expect(
      interpreterChoiceSchema.safeParse({
        pertinent: false,
        rejection: { category: "boring" },
        runes: [],
      }).success,
    ).toBe(false);
  });
});
