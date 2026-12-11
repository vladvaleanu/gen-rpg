import { classHp, resolveStats } from "@arena/runes";
import { describe, expect, it } from "vitest";
import { analyzeClass } from "./analysis";
import { DEFAULT_CONFIG } from "./config";
import { enumerateSpells } from "./enumerate";
import { directDamageThroughShield, measureSpell, median, opponentOf } from "./metrics";
import { renderReport } from "./report";

describe("enumerateSpells", () => {
  it("lists every valid spell of each class", () => {
    // Mag: 4 forms × (1 + 6 + 15) effect sets; Cavaler: 3 forms × (1 + 5 + 10).
    expect(enumerateSpells("ashMage")).toHaveLength(88);
    expect(enumerateSpells("frostKnight")).toHaveLength(48);
  });

  it("never lists the same spell twice", () => {
    const keys = enumerateSpells("ashMage").map((s) => [s.form, ...s.effects].join("+"));
    expect(new Set(keys).size).toBe(keys.length);
  });
});

describe("directDamageThroughShield", () => {
  const stats = (effects: Parameters<typeof resolveStats>[0]["effects"], form = "projectile") =>
    resolveStats({ form: form as "projectile" | "wave" | "orbit", element: "fire", effects });

  it("absorbs hits one after the other", () => {
    expect(directDamageThroughShield(stats([]), 15, false)).toBe(5);
    expect(directDamageThroughShield(stats(["volley"], "orbit"), 15, false)).toBe(1);
  });

  it("lets Val face only half the shield and Străpungere ignore it", () => {
    expect(directDamageThroughShield(stats([], "wave"), 15, false)).toBe(9);
    expect(directDamageThroughShield(stats(["pierce"]), 15, false)).toBe(20);
  });

  it("lets Explozie break an ice shield, but not an ordinary one", () => {
    expect(directDamageThroughShield(stats(["explosion"]), 15, true)).toBe(26);
    expect(directDamageThroughShield(stats(["explosion"]), 15, false)).toBe(11);
  });
});

describe("measureSpell", () => {
  it("measures a plain fire projectile against the Knight", () => {
    const m = measureSpell(
      "ashMage",
      { form: "projectile", element: "fire", effects: [] },
      DEFAULT_CONFIG,
    );
    expect(opponentOf("ashMage")).toBe("frostKnight");
    expect(m).toMatchObject({
      label: "Proiectil + Foc",
      power: 40,
      mana: 2,
      instantDamage: 20,
      damage: 20,
      damageVsShield: 5,
      defense: 0,
      control: 0,
      damagePerMana: 10,
    });
    expect(m.valuePerMana).toBeCloseTo((20 + 5) / 2 / 2);
  });

  it("counts delayed damage at a discount and over-time damage through shields", () => {
    const m = measureSpell(
      "ashMage",
      { form: "pulse", element: "fire", effects: ["pool"] },
      DEFAULT_CONFIG,
    );
    expect(m.instantDamage).toBe(0);
    expect(m.damage).toBe(24 + 12);
    expect(m.damageVsShield).toBe(9 + 12);
    const weighted = (24 * 0.85 + 12 + (9 * 0.85 + 12)) / 2;
    expect(m.valuePerMana).toBeCloseTo(weighted / 3);
  });

  it("values shields, dodge and mana denial", () => {
    const m = measureSpell(
      "frostKnight",
      { form: "orbit", element: "frost", effects: ["shield", "slow"] },
      DEFAULT_CONFIG,
    );
    expect(m.defense).toBeCloseTo(25 * 0.75);
    expect(m.control).toBe(10);
  });
});

describe("median", () => {
  it("handles odd, even and empty lists", () => {
    expect(median([3, 1, 2])).toBe(2);
    expect(median([4, 1, 3, 2])).toBe(2.5);
    expect(median([])).toBeNaN();
  });
});

describe("analyzeClass", () => {
  it("groups by mana cost and finds no outliers with the current catalog", () => {
    const analysis = analyzeClass("ashMage", DEFAULT_CONFIG);
    expect(analysis.groups.map((g) => g.mana)).toEqual([2, 3, 4, 5]);
    expect(analysis.outliers).toEqual([]);
  });

  it("treats a ratio of exactly the threshold as not above it", () => {
    const analysis = analyzeClass("frostKnight", { ...DEFAULT_CONFIG, metric: "damagePerMana" });
    const exact = analysis.outliers.find((o) => o.metrics.label === "Proiectil + Ger + Scut");
    expect(exact).toBeUndefined();
  });

  it("flags spells above a lower threshold", () => {
    const analysis = analyzeClass("ashMage", { ...DEFAULT_CONFIG, outlierAbove: 1.1 });
    expect(analysis.outliers.length).toBeGreaterThan(0);
    for (const outlier of analysis.outliers) expect(outlier.ratio).toBeGreaterThan(1.1);
  });
});

describe("renderReport", () => {
  it("writes a summary, top and bottom tables, outliers and traps per class", () => {
    const report = renderReport(
      [analyzeClass("ashMage", DEFAULT_CONFIG), analyzeClass("frostKnight", DEFAULT_CONFIG)],
      DEFAULT_CONFIG,
    );
    expect(report).toContain("# Raport de echilibru");
    expect(report).toContain(`## Mag de Cenușă (${classHp("ashMage")} HP)`);
    expect(report).toContain(`## Cavaler de Ger (${classHp("frostKnight")} HP)`);
    expect(report.match(/### Top 10/g)).toHaveLength(2);
    expect(report.match(/### Bottom 10/g)).toHaveLength(2);
    expect(report.match(/### Outlieri/g)).toHaveLength(2);
    expect(report).toContain("| 1 | ");
  });
});
