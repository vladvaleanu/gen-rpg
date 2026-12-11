import { describe, expect, it } from "vitest";
import {
  anchorFragment,
  fixRomanianDiacritics,
  MAX_INCANTATION_LENGTH,
  normalizeIncantation,
} from "./normalize";
import { createRng, hashSeed, pickIndex } from "./random";

describe("normalizeIncantation", () => {
  it("lowercases, strips diacritics (comma and cedilla) and collapses spaces", () => {
    expect(normalizeIncantation("  Lance   ÎNGHEȚATĂ şi  ţeapă ")).toBe("lance inghetata si teapa");
  });

  it("caps the length at 200 characters", () => {
    expect(normalizeIncantation("a".repeat(500))).toHaveLength(MAX_INCANTATION_LENGTH);
  });
});

describe("fixRomanianDiacritics", () => {
  it("turns cedilla ş and ţ into comma-below ș and ț", () => {
    expect(fixRomanianDiacritics("Scut de cenuşă, Ţeapă")).toBe("Scut de cenușă, Țeapă");
  });
});

describe("anchorFragment", () => {
  const text = normalizeIncantation("Lance de foc care erupe în lavă la impact");

  it("keeps a fragment that occurs in the text, whatever its diacritics or case", () => {
    expect(anchorFragment("erupe în lavă", text)).toBe("erupe în lavă");
    expect(anchorFragment("ERUPE IN LAVA", text)).toBe("ERUPE IN LAVA");
  });

  it("drops fragments that are not in the text, or empty", () => {
    expect(anchorFragment("explodează", text)).toBeUndefined();
    expect(anchorFragment("   ", text)).toBeUndefined();
    expect(anchorFragment(undefined, text)).toBeUndefined();
  });
});

describe("seeded randomness", () => {
  it("repeats the same sequence for the same seed", () => {
    const a = createRng("seed");
    const b = createRng("seed");
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it("gives different sequences for different seeds and stays in [0, 1)", () => {
    const a = createRng("seed-a");
    const b = createRng("seed-b");
    expect(a()).not.toBe(b());
    const rng = createRng("range");
    for (let i = 0; i < 1000; i++) {
      const value = rng();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  it("hashes strings to unsigned 32-bit integers", () => {
    expect(hashSeed("")).toBe(0x811c9dc5);
    expect(Number.isInteger(hashSeed("abc"))).toBe(true);
  });

  it("refuses to pick from an empty list", () => {
    expect(() => pickIndex(createRng("x"), 0)).toThrow(RangeError);
  });
});
