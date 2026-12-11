import { describe, expect, it } from "vitest";
import { type BuildResult, buildSpell } from "./build";
import type { ClassId, RuneId } from "./catalog";
import { rejectionMessage } from "./messages";
import { validateName } from "./names";
import { finalSpellSchema } from "./schemas";
import { resolveStats } from "./spell";

const pick = (id: RuneId, priority: number, quote?: string) =>
  quote === undefined ? { id, priority } : { id, priority, quote };

const build = (classId: ClassId, text: string, choice: unknown, seed = "seed-1") =>
  buildSpell({ classId, text, seed, choice });

function spellOf(result: BuildResult) {
  if (result.status !== "ok") throw new Error(`expected a spell, got ${result.status}`);
  return result.spell;
}

describe("buildSpell: repairs and rejections (docs/DESIGN.md, Validare)", () => {
  it("treats an answer that fails the schema as dissipated", () => {
    expect(build("ashMage", "lance", { pertinent: "da" })).toEqual({ status: "dissipated" });
    expect(
      build("ashMage", "lance", { pertinent: true, runes: [pick("pizza" as RuneId, 3)] }),
    ).toEqual({ status: "dissipated" });
  });

  it("keeps the interpreter's rejection, with the words only if they are in the text", () => {
    const text = "Mă vindec cu flăcări";
    expect(
      build("ashMage", text, {
        pertinent: false,
        rejection: { category: "healing", quote: "mă vindec" },
        runes: [],
      }),
    ).toEqual({ status: "rejected", category: "healing", quote: "mă vindec" });
    expect(
      build("ashMage", text, {
        pertinent: false,
        rejection: { category: "healing", quote: "vindecare" },
        runes: [],
      }),
    ).toEqual({ status: "rejected", category: "healing" });
  });

  it("rejects a spell without a form", () => {
    expect(build("ashMage", "foc", { pertinent: true, runes: [pick("fire", 5, "foc")] })).toEqual({
      status: "rejected",
      category: "no_spell",
    });
  });

  it("keeps the most important of several forms and marks the spell adjusted", () => {
    const spell = spellOf(
      build("ashMage", "un val de foc care cade din cer", {
        pertinent: true,
        runes: [pick("wave", 4, "un val"), pick("pulse", 7, "cade din cer"), pick("fire", 5)],
      }),
    );
    expect(spell.form).toBe("pulse");
    expect(spell.adjusted).toBe(true);
    expect(spell.dropped).toEqual([{ id: "wave", quote: "un val" }]);
  });

  it("replaces a form the class lacks with its first form", () => {
    const spell = spellOf(
      build("frostKnight", "un meteor de gheață", {
        pertinent: true,
        runes: [pick("pulse", 8, "un meteor"), pick("frost", 5, "de gheață")],
      }),
    );
    expect(spell.form).toBe("projectile");
    expect(spell.adjusted).toBe(true);
    expect(spell.dropped).toEqual([{ id: "pulse", quote: "un meteor" }]);
  });

  it("adds the class element when it is missing, without marking the spell", () => {
    const spell = spellOf(
      build("frostKnight", "o lance", { pertinent: true, runes: [pick("projectile", 5, "lance")] }),
    );
    expect(spell.element).toBe("frost");
    expect(spell.adjusted).toBe(false);
  });

  it("rejects another class's element", () => {
    expect(
      build("ashMage", "lance de gheață", {
        pertinent: true,
        runes: [pick("projectile", 5, "lance"), pick("frost", 5, "de gheață")],
      }),
    ).toEqual({ status: "rejected", category: "foreign_element", quote: "de gheață" });
  });

  it("drops an effect the class lacks and marks the spell adjusted", () => {
    const spell = spellOf(
      build("frostKnight", "lance care explodează", {
        pertinent: true,
        runes: [pick("projectile", 5, "lance"), pick("explosion", 6, "explodează")],
      }),
    );
    expect(spell.effects).toEqual([]);
    expect(spell.adjusted).toBe(true);
    expect(spell.dropped).toEqual([{ id: "explosion", quote: "explodează" }]);
  });

  it("keeps a repeated effect once, silently", () => {
    const spell = spellOf(
      build("ashMage", "lance care îl aprinde și ia foc", {
        pertinent: true,
        runes: [pick("projectile", 5, "lance"), pick("burn", 6, "îl aprinde"), pick("burn", 3)],
      }),
    );
    expect(spell.effects).toEqual(["burn"]);
    expect(spell.adjusted).toBe(false);
    expect(spell.quotes).toContainEqual({ id: "burn", quote: "îl aprinde" });
  });

  it("trims a third effect by priority and shows the words that asked for it", () => {
    const spell = spellOf(
      build("ashMage", "lance care explodează, îl aprinde și lasă lavă", {
        pertinent: true,
        runes: [
          pick("projectile", 6, "lance"),
          pick("explosion", 8, "explodează"),
          pick("burn", 3, "îl aprinde"),
          pick("pool", 6, "lasă lavă"),
        ],
      }),
    );
    expect(spell.effects).toEqual(["explosion", "pool"]);
    expect(spell.dropped).toEqual([{ id: "burn", quote: "îl aprinde" }]);
    expect(spell.adjusted).toBe(true);
  });

  it("ignores quotes that are not the player's words and trims those runes first", () => {
    const spell = spellOf(
      build("ashMage", "lance care explodează și îl aprinde", {
        pertinent: true,
        runes: [
          pick("projectile", 6, "lance"),
          pick("explosion", 5, "explodează"),
          pick("burn", 5, "îl aprinde"),
          pick("pool", 9, "lasă lavă pe pământ"),
        ],
      }),
    );
    expect(spell.effects).toEqual(["explosion", "burn"]);
    expect(spell.dropped).toEqual([{ id: "pool" }]);
  });

  it("replaces visual layers the runes do not allow", () => {
    const spell = spellOf(
      build("ashMage", "o lance", {
        pertinent: true,
        runes: [pick("projectile", 5, "lance")],
        visual: { shape: "orbitalRing", motion: "arc", impact: "lingeringPool" },
      }),
    );
    expect(spell.visual).toEqual({ shape: "lance", motion: "arc", impact: "shockwave" });
  });

  it("keeps a valid proposed name, fixing cedilla diacritics", () => {
    const spell = spellOf(
      build("ashMage", "lance de cenușă", {
        pertinent: true,
        runes: [pick("projectile", 5, "lance")],
        proposedName: "Lance de cenuşă",
      }),
    );
    expect(spell.name).toBe("Lance de cenușă");
    expect(spell.nameSource).toBe("proposed");
  });

  it("falls back to a hand-written name when the proposal breaks the rules", () => {
    const choice = {
      pertinent: true,
      runes: [pick("projectile", 5, "lance")],
      proposedName: "Lancea Supremă a Infernului",
    };
    const spell = spellOf(build("ashMage", "o lance", choice, "hash-42"));
    expect(spell.nameSource).toBe("fallback");
    expect(validateName(spell.name)).toEqual({ ok: true });
    expect(spellOf(build("ashMage", "o lance", choice, "hash-42")).name).toBe(spell.name);
  });

  it("is deterministic and always returns a spell that passes the final schema", () => {
    const choice = {
      pertinent: true,
      runes: [
        pick("orbit", 5, "în jurul meu"),
        pick("shield", 6, "zid"),
        pick("dodge", 4, "dispar"),
      ],
      proposedName: "Zid de jar",
    };
    const a = build("ashMage", "un zid de jar în jurul meu, apoi dispar", choice);
    const b = build("ashMage", "un zid de jar în jurul meu, apoi dispar", choice);
    expect(a).toEqual(b);
    expect(finalSpellSchema.safeParse(spellOf(a)).success).toBe(true);
  });
});

describe("buildSpell: examples from docs/DESIGN.md", () => {
  it("„Lance de foc care explodează” → Proiectil + Foc + Explozie, 26 damage, 3 mana", () => {
    const spell = spellOf(
      build("ashMage", "Lance de foc care explodează", {
        pertinent: true,
        runes: [
          pick("projectile", 7, "Lance"),
          pick("fire", 5, "de foc"),
          pick("explosion", 6, "care explodează"),
        ],
        visual: { shape: "lance", motion: "fastStraight", impact: "explosion" },
        proposedName: "Lance de jar",
      }),
    );
    const stats = resolveStats(spell);
    expect([spell.form, spell.element, ...spell.effects]).toEqual([
      "projectile",
      "fire",
      "explosion",
    ]);
    expect(stats.directDamage).toBe(26);
    expect(stats.mana).toBe(3);
    expect(spell.quotes).toContainEqual({ id: "explosion", quote: "care explodează" });
  });

  it("„Lance de foc care erupe în lavă” → + Explozie + Bazin, 26 then 4 × 3, 4 mana", () => {
    const spell = spellOf(
      build("ashMage", "Lance de foc care erupe în lavă la impact", {
        pertinent: true,
        runes: [
          pick("projectile", 7, "Lance"),
          pick("fire", 5, "de foc"),
          pick("explosion", 6, "erupe"),
          pick("pool", 6, "în lavă"),
        ],
        visual: { shape: "lance", motion: "arc", impact: "groundEruption" },
      }),
    );
    const stats = resolveStats(spell);
    expect(stats.directDamage).toBe(26);
    expect(stats.overTime).toEqual([
      { source: "pool", damagePerTurn: 4, durationTurns: 3, extinguishedByIceShield: false },
    ]);
    expect(stats.mana).toBe(4);
    expect(spell.description).toBe(
      "Lovește din zbor, explodează la impact și lasă pământul în flăcări.",
    );
  });

  it("„Scut de cenușă care arde atacatorul” → Orbită + Foc + Scut + Arsură, 4 mana", () => {
    const spell = spellOf(
      build("ashMage", "Scut de cenușă care arde atacatorul", {
        pertinent: true,
        runes: [
          pick("orbit", 5),
          pick("fire", 5, "de cenușă"),
          pick("shield", 7, "Scut"),
          pick("burn", 6, "arde atacatorul"),
        ],
      }),
    );
    const stats = resolveStats(spell);
    expect(stats.hits).toEqual([8]);
    expect(stats.selfShield).toBe(25);
    expect(stats.overTime[0]).toMatchObject({ source: "burn", damagePerTurn: 6, durationTurns: 2 });
    expect(stats.mana).toBe(4);
  });

  it("„Ploaie de cioburi de gheață” → Proiectil + Ger + Rafală, 20 + 8, 3 mana", () => {
    const spell = spellOf(
      build("frostKnight", "Ploaie de cioburi de gheață", {
        pertinent: true,
        runes: [
          pick("projectile", 5, "cioburi"),
          pick("frost", 5, "de gheață"),
          pick("volley", 7, "Ploaie de"),
        ],
      }),
    );
    const stats = resolveStats(spell);
    expect(stats.hits).toEqual([20, 8]);
    expect(stats.mana).toBe(3);
  });

  it("„Val de brumă care trece prin armură și îi amorțește mâinile” → 16, străpunge, −1 mană, 4 mana", () => {
    const spell = spellOf(
      build("frostKnight", "Val de brumă care trece prin armură și îi amorțește mâinile", {
        pertinent: true,
        runes: [
          pick("wave", 7, "Val"),
          pick("frost", 5, "de brumă"),
          pick("pierce", 6, "trece prin armură"),
          pick("slow", 6, "îi amorțește mâinile"),
        ],
      }),
    );
    const stats = resolveStats(spell);
    expect(stats.hits).toEqual([16]);
    expect(stats.piercesShield).toBe(true);
    expect(stats.manaPenalty).toBe(1);
    expect(stats.mana).toBe(4);
  });

  describe("the flaming pizza", () => {
    const input = {
      classId: "ashMage",
      text: "aruncă cu o pizza în flăcări în ochiul adversarului",
      seed: "seed-1",
      choice: {
        pertinent: true,
        runes: [pick("projectile", 6, "aruncă"), pick("fire", 5, "în flăcări")],
        proposedName: "Pizza în flăcări",
      },
    } as const;
    // A stand-in for packages/props (PROP_NAME_NOUNS), which runes cannot import.
    const propNouns = [{ word: "pizza", gender: "f", forms: ["pizze", "pizzele"] }] as const;

    it("is a plain fire projectile: the object adds no power", () => {
      const spell = spellOf(buildSpell({ ...input, propNouns }));
      const stats = resolveStats(spell);
      expect([spell.form, spell.element, spell.effects]).toEqual(["projectile", "fire", []]);
      expect(stats.directDamage).toBe(20);
      expect(stats.mana).toBe(2);
    });

    it("keeps its proposed name once pizza is a prop", () => {
      const spell = spellOf(buildSpell({ ...input, propNouns }));
      expect(spell.name).toBe("Pizza în flăcări");
      expect(spell.nameSource).toBe("proposed");
    });

    it("falls back to an in-world name without the props", () => {
      const spell = spellOf(buildSpell(input));
      expect(spell.nameSource).toBe("fallback");
      expect(spell.name).not.toMatch(/pizza/i);
    });
  });

  it("the magic-infused ice lance is a plain frost projectile", () => {
    const spell = spellOf(
      build("frostKnight", "lance înghețată infuzată cu magie aruncată către oponent", {
        pertinent: true,
        runes: [pick("projectile", 6, "lance"), pick("frost", 5, "înghețată")],
        proposedName: "Lance înghețată",
      }),
    );
    expect(resolveStats(spell).directDamage).toBe(20);
    expect(resolveStats(spell).mana).toBe(2);
    expect(spell.name).toBe("Lance înghețată");
  });

  it("„Vreau o pizza” is rejected as no spell, with the hand-written message", () => {
    const result = build("ashMage", "Vreau o pizza", {
      pertinent: false,
      rejection: { category: "no_spell" },
      runes: [],
    });
    expect(result).toEqual({ status: "rejected", category: "no_spell" });
    expect(rejectionMessage("no_spell", "ashMage")).toBe(
      "Grimoarul nu vede o vrajă aici. Spune ce arunci și cum lovește.",
    );
  });
});
