import { describe, expect, it } from "vitest";
import { ELEMENT_IDS, FORM_IDS } from "./catalog";
import {
  FALLBACK_LEXICON,
  generateFallbackName,
  IN_WORLD_NOUNS,
  type NameIssue,
  type NameOptions,
  validateName,
} from "./names";

const issues = (name: string, options?: NameOptions): readonly NameIssue[] => {
  const check = validateName(name, options);
  return check.ok ? [] : check.issues;
};

// A stand-in for packages/props, which runes cannot import (props depends on runes).
const withPizza: NameOptions = {
  propNouns: [{ word: "pizza", gender: "f", forms: ["pizze", "pizzele", "pizzei", "pizzelor"] }],
};

describe("validateName", () => {
  it.each([
    "Minge de foc",
    "Lancea cenușii",
    "Ace de brumă",
    "Zid de brumă",
    "Țurțur tăios",
    "Sferă de sub cenușă",
  ])("accepts %s", (name) => {
    expect(validateName(name)).toEqual({ ok: true });
  });

  it("needs 2 to 4 words", () => {
    expect(issues("Lance")).toContain("word_count");
    expect(issues("Lance de jar din vatră veche")).toContain("word_count");
  });

  it("allows a capital only at the start of the first word", () => {
    expect(issues("Lancea Magmei")).toContain("case");
    expect(issues("lance de jar")).toContain("case");
    expect(issues("LANCE de jar")).toContain("case");
  });

  it("accepts only Romanian letters and hyphens", () => {
    expect(issues("Lance 2")).toContain("letters");
    expect(issues("Lance de jar!")).toContain("letters");
  });

  it("rejects cedilla diacritics and stray spacing", () => {
    expect(issues("Scut de cenuşă")).toContain("cedilla");
    expect(issues(" Lance de jar")).toContain("format");
    expect(issues("Lance  de jar")).toContain("format");
  });

  it("rejects blacklisted words in any form", () => {
    expect(issues("Lance supremă")).toContain("blacklisted");
    expect(issues("Flacăra întunecată")).toContain("blacklisted");
    expect(issues("Zid legendar")).toContain("blacklisted");
    expect(issues("Sferă eternă")).toContain("blacklisted");
  });

  it("rejects superlatives and intensifiers", () => {
    expect(issues("Lance cea mai rece")).toContain("superlative");
    expect(issues("Zid atotputernic")).toContain("superlative");
    expect(issues("Lance foarte rece")).toContain("superlative");
  });

  it("rejects the interface's forbidden vocabulary", () => {
    expect(issues("Lance ai")).toContain("forbidden_vocabulary");
    expect(issues("Lance generată")).toContain("forbidden_vocabulary");
  });

  it("needs a head noun from the world and no object from outside it", () => {
    expect(issues("Pizza în flăcări")).toEqual(
      expect.arrayContaining(["head_not_in_world", "out_of_world"]),
    );
    expect(issues("Sferă de pizza")).toEqual(["out_of_world"]);
    expect(issues("Frost lance")).toContain("head_not_in_world");
  });

  it("accepts a prop's name as the head noun once the props are passed", () => {
    expect(validateName("Pizza în flăcări", withPizza)).toEqual({ ok: true });
    expect(validateName("Pizzele înghețate", withPizza)).toEqual({ ok: true });
    expect(validateName("Sferă de pizza", withPizza)).toEqual({ ok: true });
  });

  it("keeps every other rule for names with a prop", () => {
    expect(issues("Telefon în flăcări", withPizza)).toEqual(
      expect.arrayContaining(["head_not_in_world", "out_of_world"]),
    );
    expect(issues("Pizza de telefon", withPizza)).toEqual(["out_of_world"]);
    expect(issues("Pizzerie în flăcări", withPizza)).toEqual(
      expect.arrayContaining(["head_not_in_world", "out_of_world"]),
    );
    expect(issues("Pizza supremă", withPizza)).toEqual(["blacklisted"]);
    expect(issues("Pizza", withPizza)).toEqual(["word_count"]);
  });
});

describe("fallback lists", () => {
  it("have at least 20 nouns and 20 complements per element", () => {
    for (const element of ELEMENT_IDS) {
      expect(FALLBACK_LEXICON[element].nouns.length).toBeGreaterThanOrEqual(20);
      expect(FALLBACK_LEXICON[element].complements.length).toBeGreaterThanOrEqual(20);
    }
  });

  it("use only nouns from the world list", () => {
    const world = new Set(IN_WORLD_NOUNS.map((noun) => noun.word));
    for (const element of ELEMENT_IDS) {
      for (const noun of FALLBACK_LEXICON[element].nouns) expect(world).toContain(noun.word);
    }
  });

  it("list every world noun once", () => {
    const words = IN_WORLD_NOUNS.map((noun) => noun.word);
    expect(new Set(words).size).toBe(words.length);
  });
});

describe("generateFallbackName", () => {
  it("is deterministic for a seed", () => {
    const spell = { form: "projectile", element: "fire" } as const;
    expect(generateFallbackName(spell, "abc123")).toBe(generateFallbackName(spell, "abc123"));
  });

  it("varies with the seed", () => {
    const spell = { form: "projectile", element: "frost" } as const;
    const names = new Set(
      Array.from({ length: 40 }, (_, i) => generateFallbackName(spell, `seed-${i}`)),
    );
    expect(names.size).toBeGreaterThan(20);
  });

  it("always passes the name rules, for every form and element", () => {
    for (const element of ELEMENT_IDS) {
      for (const form of FORM_IDS) {
        for (let i = 0; i < 200; i++) {
          const name = generateFallbackName({ form, element }, `${element}-${form}-${i}`);
          expect(validateName(name), name).toEqual({ ok: true });
        }
      }
    }
  });

  it("picks nouns that suit the form", () => {
    for (let i = 0; i < 50; i++) {
      const name = generateFallbackName({ form: "orbit", element: "frost" }, `o-${i}`);
      const head = name.split(" ")[0]?.toLowerCase();
      const suited = FALLBACK_LEXICON.frost.nouns.filter((n) => n.fits.includes("orbit"));
      expect(suited.map((n) => n.word)).toContain(head);
    }
  });

  it("makes adjectives agree with the noun's gender", () => {
    const names = Array.from({ length: 400 }, (_, i) =>
      generateFallbackName({ form: "projectile", element: "frost" }, `g-${i}`),
    );
    // Feminine nouns never get the masculine form, and the reverse.
    expect(names.some((n) => /^Lance (tăios|alb|înghețat|ascuțit|palid)$/.test(n))).toBe(false);
    expect(names.some((n) => /^Colț (tăioasă|albă|înghețată|ascuțită|palidă)$/.test(n))).toBe(
      false,
    );
    expect(names.some((n) => /^(Lance|Săgeată|Suliță|Spadă) [a-zăâîșț]+ă$/.test(n))).toBe(true);
  });

  it("never repeats the noun's root in the complement", () => {
    for (let i = 0; i < 400; i++) {
      const name = generateFallbackName({ form: "projectile", element: "fire" }, `r-${i}`);
      expect(name).not.toMatch(/^Flacără în flăcări$|^Tăciune de tăciune$|^Cărbune de cărbune$/);
    }
  });
});
