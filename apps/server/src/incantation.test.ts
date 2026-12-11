import { MockInterpreter, type SpellInterpreter } from "@arena/interpreter";
import { describe, expect, it } from "vitest";
import { incant, incantationHash, spellSeed } from "./incantation";

describe("incantationHash", () => {
  it("is the same for the same words, whatever the case, diacritics or spaces", () => {
    const hash = incantationHash("ashMage", "Lance de foc care explodează");
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(incantationHash("ashMage", "  lance DE foc   care explodeaza ")).toBe(hash);
  });

  it("depends on the class and on the words", () => {
    const hash = incantationHash("ashMage", "lance");
    expect(incantationHash("frostKnight", "lance")).not.toBe(hash);
    expect(incantationHash("ashMage", "suliță")).not.toBe(hash);
  });

  it("gives a short seed from the hash", () => {
    expect(spellSeed("0123456789abcdef0123")).toBe("0123456789abcdef");
  });
});

describe("incant", () => {
  it("interprets an incantation with the seed from its hash", async () => {
    const { hash, result } = await incant(new MockInterpreter(), "ashMage", "Lance de foc");
    expect(hash).toBe(incantationHash("ashMage", "Lance de foc"));
    expect(result).toMatchObject({ status: "ok", spell: { seed: spellSeed(hash) } });
  });

  it("dissipates the incantation when the interpreter does not answer in time", async () => {
    const slow: SpellInterpreter = {
      id: "slow",
      interpret: () => new Promise((resolve) => setTimeout(() => resolve({}), 200)),
    };
    const { result } = await incant(slow, "ashMage", "Lance de foc", 10);
    expect(result).toEqual({ status: "dissipated" });
  });
});
