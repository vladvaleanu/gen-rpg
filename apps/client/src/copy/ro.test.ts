import {
  FORBIDDEN_VOCABULARY_PREFIXES,
  FORBIDDEN_VOCABULARY_WORDS,
  REJECTION_MESSAGES,
  stripToComparable,
} from "@arena/runes";
import { describe, expect, it } from "vitest";
import { clock, count, ro } from "./ro";

/**
 * Interface-only additions to the forbidden vocabulary (docs/DESIGN.md, "Incantația" →
 * "Reguli"; CLAUDE.md, "Anti-slop"). The names rules in @arena/runes already ban "prompt",
 * "genera…", "model…", "analiz…", "algoritm…" and "încarc…".
 */
const INTERFACE_PREFIXES = [
  "rafin", // "Rafinează" from the old mockup
  "reroll",
  "credit", // credits are after the prototype
  "nivel", // runes and players have no levels
  "inteligent", // "inteligență artificială"
  "spinner",
  "loading",
];

/**
 * Acronyms, matched case-sensitively on the raw text: "AI" is banned, while the Romanian verb
 * "ai" ("Ai nevoie de 4 mană, ai 3.") is everyday interface language.
 */
const ACRONYMS = [...FORBIDDEN_VOCABULARY_WORDS.map((word) => word.toUpperCase()), "IA", "LLM"];

const SAMPLE_NUMBER = 3;

/** Every text in the copy, with its key path. Templates are called with sample values. */
function collect(node: unknown, path: string, out: Array<[string, string]>): void {
  if (typeof node === "string") {
    out.push([path, node]);
  } else if (typeof node === "function") {
    const args = Array.from({ length: node.length }, () => SAMPLE_NUMBER);
    collect((node as (...a: unknown[]) => unknown)(...args), `${path}()`, out);
  } else if (Array.isArray(node)) {
    node.forEach((item, index) => {
      collect(item, `${path}[${index}]`, out);
    });
  } else if (node !== null && typeof node === "object") {
    for (const [key, value] of Object.entries(node)) collect(value, `${path}.${key}`, out);
  }
}

const texts: Array<[string, string]> = [];
collect(ro, "ro", texts);

function comparableWords(text: string): string[] {
  return stripToComparable(text)
    .split(/[^a-z0-9-]+/)
    .flatMap((word) => [word, ...word.split("-")])
    .filter((word) => word.length > 0);
}

describe("ro copy", () => {
  it("has texts to check", () => {
    expect(texts.length).toBeGreaterThan(150);
  });

  it.each(texts)("%s uses no forbidden vocabulary", (_path, text) => {
    const prefixes = [...FORBIDDEN_VOCABULARY_PREFIXES, ...INTERFACE_PREFIXES];
    for (const word of comparableWords(text)) {
      for (const prefix of prefixes) expect(word.startsWith(prefix), `"${word}"`).toBe(false);
    }
    for (const acronym of ACRONYMS) {
      expect(new RegExp(`(?<!\\p{L})${acronym}(?!\\p{L})`, "u").test(text), acronym).toBe(false);
    }
    expect(text).not.toMatch(/A\.I\./);
  });

  it.each(texts)("%s writes ș and ț with a comma below", (_path, text) => {
    expect(text).not.toMatch(/[şŞţŢ]/);
  });

  it.each(texts)("%s has no exclamation mark, no emoji and no straight quotes", (_path, text) => {
    expect(text).not.toContain("!");
    expect(text).not.toMatch(/\p{Extended_Pictographic}/u);
    expect(text).not.toContain('"');
  });

  it.each(texts)("%s has no stray spaces", (_path, text) => {
    expect(text).toBe(text.trim());
    expect(text).not.toMatch(/ {2}/);
  });

  it("reuses the rejection messages from @arena/runes instead of copying them", () => {
    expect(ro.failures.rejection).toBe(REJECTION_MESSAGES);
  });

  it("keeps the in-match examples from docs/DESIGN.md for the Mage", () => {
    expect(ro.incantation.examples.ashMage).toEqual([
      "Lance de foc care explodează",
      "Scut de cenușă care arde atacatorul",
    ]);
  });

  it("writes the insufficient mana message as in docs/DESIGN.md", () => {
    expect(ro.failures.needMana(4, 3)).toBe("Ai nevoie de 4 mană, ai 3.");
  });

  it("reads rune tooltips from the catalog", () => {
    expect(ro.runeTooltips.projectile()).toBe("20 damage direct.");
    expect(ro.runeTooltips.pool()).toBe(
      "4 damage la finalul turei, 3 ture. Trece prin scut și nu se stinge.",
    );
  });
});

describe("count", () => {
  it("agrees Romanian counts", () => {
    expect(count(1, "tură", "ture")).toBe("1 tură");
    expect(count(2, "tură", "ture")).toBe("2 ture");
    expect(count(19, "tură", "ture")).toBe("19 ture");
    expect(count(20, "tură", "ture")).toBe("20 de ture");
    expect(count(101, "tură", "ture")).toBe("101 ture");
    expect(count(120, "tură", "ture")).toBe("120 de ture");
    expect(count(0, "vrajă", "vrăji")).toBe("0 vrăji");
  });
});

describe("clock", () => {
  it("shows minutes and seconds", () => {
    expect(clock(18)).toBe("0:18");
    expect(clock(60)).toBe("1:00");
    expect(clock(4.2)).toBe("0:05");
    expect(clock(-1)).toBe("0:00");
  });
});
