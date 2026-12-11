import { runeLexicon } from "@arena/runes";
import { describe, expect, it } from "vitest";
import { findTriggers, MockInterpreter, mockChoice, REJECTION_TRIGGERS, TRIGGERS } from "./mock";

const ids = (text: string) =>
  findTriggers(text).map((match) =>
    match.meaning.kind === "rune" ? match.meaning.id : `reject:${match.meaning.category}`,
  );

describe("the triggers", () => {
  it("come from the catalog's lexicon and the rejection lists, the longest first", () => {
    expect(TRIGGERS.some((t) => t.words.join(" ") === "trece prin armura")).toBe(true);
    expect(TRIGGERS.length).toBeGreaterThan(runeLexicon("projectile").triggers.length);
    const sizes = TRIGGERS.map((t) => t.words.length);
    expect(sizes).toEqual([...sizes].sort((a, b) => b - a));
    for (const phrases of Object.values(REJECTION_TRIGGERS))
      expect(phrases.length).toBeGreaterThan(0);
  });
});

describe("findTriggers", () => {
  it("reads words without case or diacritics and keeps the player's words for the quote", () => {
    const [match] = findTriggers("LANCE, de foc");
    expect(match).toMatchObject({
      meaning: { kind: "rune", id: "projectile" },
      quote: "LANCE",
      start: 0,
    });
  });

  it("gives each word to the longest trigger only", () => {
    expect(ids("trece prin armură")).toEqual(["pierce"]);
    expect(ids("un zid de foc")).toEqual(["shield", "fire"]);
  });

  it("matches inflected words by their start, short trigger words exactly", () => {
    expect(ids("valul de foc")).toEqual(["wave", "fire"]);
    expect(ids("ia foc")).toEqual(["burn"]);
    expect(ids("iarna")).toEqual([]);
  });

  it("lists the matches in the order of the text", () => {
    expect(ids("explodează lancea")).toEqual(["explosion", "projectile"]);
  });

  it("reads at most the first 200 characters", () => {
    expect(ids(`${"a ".repeat(120)}lance`)).toEqual([]);
  });
});

describe("mockChoice", () => {
  it("picks the runes the words call, with their words, the first ones more important", () => {
    expect(mockChoice("Lance de foc care explodează și erupe în lavă")).toEqual({
      pertinent: true,
      runes: [
        { id: "projectile", priority: 9, quote: "Lance" },
        { id: "fire", priority: 9, quote: "foc" },
        { id: "explosion", priority: 8, quote: "explodează" },
        { id: "pool", priority: 7, quote: "lavă" },
      ],
    });
  });

  it("keeps the first occurrence of a rune only", () => {
    const { runes } = mockChoice("lance și apoi altă lance");
    expect(runes).toEqual([{ id: "projectile", priority: 9, quote: "lance" }]);
  });

  it("adds an implicit form: around you for a shield or a dodge, thrown otherwise", () => {
    expect(mockChoice("un scut de foc").runes.at(-1)).toEqual({ id: "orbit", priority: 1 });
    expect(mockChoice("mă feresc").runes.at(-1)).toEqual({ id: "orbit", priority: 1 });
    expect(mockChoice("ploaie de cioburi").runes.at(-1)).toEqual({ id: "projectile", priority: 1 });
  });

  it("rejects healing, control and summoning, with the words that asked for them", () => {
    expect(mockChoice("Mă vindec cu flăcări")).toEqual({
      pertinent: false,
      rejection: { category: "healing", quote: "vindec" },
      runes: [],
    });
    expect(mockChoice("îl paralizează cu gheață").rejection?.category).toBe("control");
    expect(mockChoice("invoc un lup de foc").rejection?.category).toBe("summon");
  });

  it("finds no spell without words for a form or an effect", () => {
    expect(mockChoice("Vreau o pizza")).toEqual({
      pertinent: false,
      rejection: { category: "no_spell" },
      runes: [],
    });
    expect(mockChoice("foc").pertinent).toBe(false);
  });

  it("lowers priorities as runes of a kind pile up, never below 1", () => {
    const { runes } = mockChoice(
      "lance val meteor cerc explodează îl aprinde lavă îl amorțește zid străpunge roi dispar",
    );
    const effects = runes.filter((rune) => rune.priority <= 8 && rune.id !== "projectile");
    expect(Math.min(...effects.map((rune) => rune.priority))).toBe(1);
  });
});

describe("MockInterpreter", () => {
  it("answers with the choice for the text", async () => {
    const interpreter = new MockInterpreter();
    expect(interpreter.id).toBe("mock");
    await expect(
      interpreter.interpret({ classId: "ashMage", text: "lance de foc" }),
    ).resolves.toEqual(mockChoice("lance de foc"));
  });
});
