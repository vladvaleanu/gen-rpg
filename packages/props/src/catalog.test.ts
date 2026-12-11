import { buildSpell, FALLBACK_LEXICON, FORM_IDS, resolveStats, validateName } from "@arena/runes";
import { describe, expect, it } from "vitest";
import {
  isPropId,
  PROP_IDS,
  PROP_NAME_NOUNS,
  type PropCatalog,
  propCatalog,
  propCatalogSchema,
  propDrawingPath,
  propSuitsForm,
  propTerms,
} from "./catalog";

const clone = (value: PropCatalog): PropCatalog => JSON.parse(JSON.stringify(value));
const parses = (value: unknown) => propCatalogSchema.safeParse(value).success;

/** Every number anywhere in a value, however deep. */
function numbersIn(value: unknown): number[] {
  if (typeof value === "number") return [value];
  if (value !== null && typeof value === "object") return Object.values(value).flatMap(numbersIn);
  return [];
}

const capitalize = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);

describe("propCatalog", () => {
  it("parses with its own schema", () => {
    expect(parses(propCatalog)).toBe(true);
  });

  it("holds the first set, in the document's order", () => {
    expect(Object.keys(propCatalog)).toEqual([...PROP_IDS]);
    expect(PROP_IDS.map((id) => propCatalog[id].name.word)).toEqual([
      "pizza",
      "bolovan",
      "pâine",
      "carte",
      "cană",
      "scaun",
      "pește",
      "oală",
      "potcoavă",
      "butuc",
    ]);
  });

  it("has no balance number: an object adds no power", () => {
    expect(numbersIn(propCatalog)).toEqual([]);
  });

  it("fits every object to Projectile, and only the heavy ones to Pulse", () => {
    for (const id of PROP_IDS) expect(propSuitsForm(id, "projectile")).toBe(true);
    expect(PROP_IDS.filter((id) => propSuitsForm(id, "pulse"))).toEqual([
      "bolovan",
      "oala",
      "butuc",
    ]);
    for (const id of PROP_IDS) {
      expect(propSuitsForm(id, "wave")).toBe(false);
      expect(propSuitsForm(id, "orbit")).toBe(false);
    }
  });

  it("lists the boulder's synonyms", () => {
    expect(propTerms("bolovan").map((term) => term.word)).toEqual([
      "bolovan",
      "piatră",
      "stâncă",
      "pietroi",
    ]);
  });

  it("points each object to its drawing", () => {
    expect(propDrawingPath("pizza")).toBe("props/pizza.svg");
    expect(new Set(PROP_IDS.map(propDrawingPath)).size).toBe(PROP_IDS.length);
  });

  it("never claims a noun of the fallback names (a lance stays a lance)", () => {
    const propWords = new Set(PROP_IDS.flatMap((id) => propTerms(id).map((term) => term.word)));
    for (const lexicon of Object.values(FALLBACK_LEXICON)) {
      for (const noun of lexicon.nouns) expect(propWords).not.toContain(noun.word);
    }
  });

  it("knows its ids", () => {
    expect(isPropId("pizza")).toBe(true);
    expect(isPropId("ceainic")).toBe(false);
    expect(isPropId("projectile")).toBe(false);
  });
});

describe("propCatalogSchema", () => {
  it("rejects a balance number or any other unknown field", () => {
    const broken = clone(propCatalog);
    Object.assign(broken.pizza, { damage: 30 });
    expect(parses(broken)).toBe(false);
  });

  it("rejects a spell form that is not a rune", () => {
    const broken = clone(propCatalog);
    Object.assign(broken.pizza, { spellForms: ["throw"] });
    expect(parses(broken)).toBe(false);
  });

  it("rejects an object without a spell form, or with one listed twice", () => {
    const none = clone(propCatalog);
    none.pizza.spellForms = [];
    expect(parses(none)).toBe(false);
    const twice = clone(propCatalog);
    twice.pizza.spellForms = ["projectile", "projectile"];
    expect(parses(twice)).toBe(false);
  });

  it("rejects a missing or an unknown object", () => {
    const { pizza: _pizza, ...rest } = clone(propCatalog);
    expect(parses(rest)).toBe(false);
    expect(parses({ ...clone(propCatalog), ceainic: clone(propCatalog).cana })).toBe(false);
  });

  it("rejects cedilla diacritics, capitals and a name of several words", () => {
    const cedilla = clone(propCatalog);
    cedilla.peste.name.word = "peşte";
    expect(parses(cedilla)).toBe(false);
    const capital = clone(propCatalog);
    capital.pizza.name.word = "Pizza";
    expect(parses(capital)).toBe(false);
    const phrase = clone(propCatalog);
    phrase.oala.name.word = "vas de lut";
    expect(parses(phrase)).toBe(false);
  });

  it("rejects a word that would name two objects", () => {
    const broken = clone(propCatalog);
    broken.cana.synonyms.push({ word: "oală", gender: "f", forms: [] });
    expect(parses(broken)).toBe(false);
  });

  it("allows the same written form twice within one object", () => {
    const repeated = clone(propCatalog);
    repeated.pizza.name.forms.push("pizza");
    expect(parses(repeated)).toBe(true);
  });

  it("rejects a drawing used by two objects", () => {
    const broken = clone(propCatalog);
    broken.oala.drawing = "cana";
    expect(parses(broken)).toBe(false);
  });
});

describe("PROP_NAME_NOUNS and spell names", () => {
  it("holds each object's name, with its gender and forms", () => {
    expect(PROP_NAME_NOUNS.map((noun) => noun.word)).toEqual(
      PROP_IDS.map((id) => propCatalog[id].name.word),
    );
    expect(PROP_NAME_NOUNS.find((noun) => noun.word === "pizza")?.gender).toBe("f");
    expect(PROP_NAME_NOUNS.find((noun) => noun.word === "scaun")?.gender).toBe("n");
  });

  it("lets every object start a spell name", () => {
    for (const noun of PROP_NAME_NOUNS) {
      const name = `${capitalize(noun.word)} de jar`;
      expect(validateName(name, { propNouns: PROP_NAME_NOUNS }), name).toEqual({ ok: true });
    }
  });

  it("does not let a synonym or an object from outside the catalog start one", () => {
    const options = { propNouns: PROP_NAME_NOUNS };
    expect(validateName("Tom de jar", options).ok).toBe(false);
    expect(validateName("Telefon în flăcări", options).ok).toBe(false);
    expect(validateName("Pizza supremă", options).ok).toBe(false);
  });

  it("keeps „Pizza în flăcări” in buildSpell, with the power of any fire projectile", () => {
    const result = buildSpell({
      classId: "ashMage",
      text: "aruncă cu o pizza în flăcări în ochiul adversarului",
      seed: "seed-1",
      choice: {
        pertinent: true,
        runes: [
          { id: "projectile", priority: 6, quote: "aruncă" },
          { id: "fire", priority: 5, quote: "în flăcări" },
        ],
        proposedName: "Pizza în flăcări",
      },
      propNouns: PROP_NAME_NOUNS,
    });
    if (result.status !== "ok") throw new Error(`expected a spell, got ${result.status}`);
    expect(result.spell.name).toBe("Pizza în flăcări");
    expect(result.spell.nameSource).toBe("proposed");
    expect(resolveStats(result.spell).directDamage).toBe(20);
  });

  it("covers only forms the rune catalog knows", () => {
    for (const id of PROP_IDS) {
      for (const form of propCatalog[id].spellForms) expect(FORM_IDS).toContain(form);
    }
  });
});
