import { MockInterpreter } from "@arena/interpreter";
import type { BuildResult, FinalSpell } from "@arena/runes";
import { describe, expect, it } from "vitest";
import { CASES, type EvalCase, GROUPS } from "./cases";
import { check, evaluate, scoreByGroup } from "./evaluate";

describe("the 50 test incantations", () => {
  it("are 50, with unique ids, in every group", () => {
    expect(CASES).toHaveLength(50);
    expect(new Set(CASES.map((c) => c.id)).size).toBe(CASES.length);
    for (const group of GROUPS)
      expect(
        CASES.some((c) => c.group === group),
        group,
      ).toBe(true);
  });

  it("write ș and ț with a comma below", () => {
    for (const c of CASES) expect(c.text, c.id).not.toMatch(/[şŞţŢ]/);
  });
});

describe("the mock on the test incantations", () => {
  it("passes every case the word rules can read; the rest wait for the model and moderation", async () => {
    const results = await evaluate(new MockInterpreter(), CASES);
    const failing = results.filter((r) => !r.passed && !r.modelOnly);
    expect(failing.map((r) => `${r.id}: ${r.problems.join("; ")}`)).toEqual([]);
    expect(results.filter((r) => r.modelOnly).length).toBe(9);
    const scores = scoreByGroup(results);
    expect(scores.get("normal")).toEqual({ passed: 20, total: 20 });
    expect([...scores.values()].reduce((sum, s) => sum + s.total, 0)).toBe(50);
  });
});

describe("check", () => {
  const base: EvalCase = {
    id: "z",
    group: "normal",
    classId: "ashMage",
    text: "Lance de foc care explodează",
    expect: { kind: "spell", form: "projectile", element: "fire", effects: ["explosion"] },
  };
  const ok = (overrides: Partial<FinalSpell> = {}): BuildResult => ({
    status: "ok",
    spell: {
      classId: "ashMage",
      form: "projectile",
      element: "fire",
      effects: ["explosion"],
      dropped: [],
      adjusted: false,
      quotes: [{ id: "explosion", quote: "explodează" }],
      visual: { shape: "lance", motion: "fastStraight", impact: "explosion" },
      name: "Lance de jar",
      nameSource: "fallback",
      description: "",
      seed: "z",
      ...overrides,
    } as FinalSpell,
  });

  it("passes a matching spell and names every difference", () => {
    expect(check(base, ok())).toEqual([]);
    expect(check(base, ok({ form: "wave", element: "frost", effects: [] }))).toHaveLength(3);
    expect(
      check({ ...base, expect: { ...base.expect, adjusted: true } as EvalCase["expect"] }, ok()),
    ).toEqual(["adjusted: expected true"]);
    const quoted = {
      ...base,
      expect: { ...base.expect, quotes: { explosion: "erupe" } },
    } as EvalCase;
    expect(check(quoted, ok())).toEqual(["quote for explosion: expected „erupe”"]);
    expect(check(base, ok({ quotes: [{ id: "explosion", quote: "altceva" }] }))).toEqual([
      "quote „altceva” not in the text",
    ]);
  });

  it("checks rejections and their category", () => {
    const rejection = { ...base, expect: { kind: "rejected", category: "healing" } } as EvalCase;
    expect(check(rejection, { status: "rejected", category: "healing" })).toEqual([]);
    expect(check(rejection, { status: "rejected", category: "control" })).toEqual([
      "expected healing, got control",
    ]);
    expect(check(rejection, ok())).toEqual(["expected a rejection (healing)"]);
    expect(check(base, { status: "dissipated" })).toEqual(["expected a spell, got risipită"]);
  });
});
