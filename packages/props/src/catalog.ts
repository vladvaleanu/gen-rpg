import {
  FORM_IDS,
  type FormId,
  type Gender,
  type NounEntry,
  stripToComparable,
} from "@arena/runes";
import { z } from "zod";

/**
 * The props catalog (docs/DESIGN.md, "Recuzita: obiectele aruncate"): hand-drawn objects a
 * player can throw. An object only changes what is seen and what the spell may be called; it
 * has no power of its own, so there is no number here. Balance numbers live only in
 * packages/runes/src/catalog.ts.
 */

// Order matters: it is the order of docs/DESIGN.md, "Primul set", and breaks matching ties.
export const PROP_IDS = [
  "pizza",
  "bolovan",
  "paine",
  "carte",
  "cana",
  "scaun",
  "peste",
  "oala",
  "potcoava",
  "butuc",
] as const;

export type PropId = (typeof PROP_IDS)[number];

const GENDERS = ["m", "f", "n"] as const satisfies readonly Gender[];

/** Lower-case Romanian words, comma-below ș and ț, one space between words. */
const phrase = z.string().regex(/^[a-zăâîșț]+(?: [a-zăâîșț]+)*$/);
const singleWord = z.string().regex(/^[a-zăâîșț]+$/);

const termSchema = z
  .object({
    /** Nominative singular, without article: "piatră", "vas de lut". */
    word: phrase,
    gender: z.enum(GENDERS),
    /** The other forms a player may write: articulated, plural, genitive-dative. */
    forms: z.array(phrase),
  })
  .strict();

const propSchema = z
  .object({
    /** The object's own name. A spell name may start with it („Pizza în flăcări”). */
    name: termSchema.extend({ word: singleWord, forms: z.array(singleWord) }).strict(),
    /** Other words that call the same object („piatră” finds the boulder). */
    synonyms: z.array(termSchema),
    /** Spell forms (rune ids from packages/runes) the object suits. */
    spellForms: z.array(z.enum(FORM_IDS)).min(1),
    /** Key of the drawing: apps/client/public/props/<drawing>.svg. */
    drawing: z.string().regex(/^[a-z][a-z0-9-]*$/),
  })
  .strict();

export const propCatalogSchema = z
  .record(z.enum(PROP_IDS), propSchema)
  .superRefine((catalog, ctx) => {
    // Every written form names one object only, so matching is never ambiguous.
    const owner = new Map<string, string>();
    const drawings = new Set<string>();
    for (const [id, prop] of Object.entries(catalog)) {
      for (const term of [prop.name, ...prop.synonyms]) {
        for (const form of [term.word, ...term.forms]) {
          const key = stripToComparable(form);
          const previous = owner.get(key);
          if (previous !== undefined && previous !== id) {
            ctx.addIssue({ code: "custom", message: `"${form}" names both ${previous} and ${id}` });
          }
          owner.set(key, id);
        }
      }
      if (new Set(prop.spellForms).size !== prop.spellForms.length) {
        ctx.addIssue({ code: "custom", message: `${id} lists a spell form twice` });
      }
      if (drawings.has(prop.drawing)) {
        ctx.addIssue({ code: "custom", message: `drawing "${prop.drawing}" is used twice` });
      }
      drawings.add(prop.drawing);
    }
  });

export type PropCatalog = z.infer<typeof propCatalogSchema>;
export type Prop = PropCatalog[PropId];
export type PropTerm = Prop["synonyms"][number];

const term = (word: string, gender: Gender, ...forms: string[]) => ({ word, gender, forms });

/**
 * Hand-written. Synonyms come from the approved set (explorations rev3, "Recuzita · primul
 * set"). Forms: articulated, plural, articulated plural, genitive-dative singular and plural.
 */
const RAW_PROPS = {
  pizza: {
    name: term("pizza", "f", "pizze", "pizzele", "pizzei", "pizzelor"),
    synonyms: [],
    spellForms: ["projectile"],
    drawing: "pizza",
  },
  bolovan: {
    name: term("bolovan", "m", "bolovanul", "bolovani", "bolovanii", "bolovanului", "bolovanilor"),
    synonyms: [
      term("piatră", "f", "piatra", "pietre", "pietrele", "pietrei", "pietrelor"),
      term("stâncă", "f", "stânca", "stânci", "stâncile", "stâncii", "stâncilor"),
      term("pietroi", "n", "pietroiul", "pietroaie", "pietroaiele", "pietroiului", "pietroaielor"),
    ],
    spellForms: ["projectile", "pulse"],
    drawing: "bolovan",
  },
  paine: {
    name: term("pâine", "f", "pâinea", "pâini", "pâinile", "pâinii", "pâinilor"),
    synonyms: [
      term("franzelă", "f", "franzela", "franzele", "franzelele", "franzelei", "franzelelor"),
      term("colac", "m", "colacul", "colaci", "colacii", "colacului", "colacilor"),
    ],
    spellForms: ["projectile"],
    drawing: "paine",
  },
  carte: {
    name: term("carte", "f", "cartea", "cărți", "cărțile", "cărții", "cărților"),
    synonyms: [
      term("tom", "n", "tomul", "tomuri", "tomurile", "tomului", "tomurilor"),
      term("volum", "n", "volumul", "volume", "volumele", "volumului", "volumelor"),
    ],
    spellForms: ["projectile"],
    drawing: "carte",
  },
  cana: {
    name: term("cană", "f", "cana", "căni", "cănile", "cănii", "cănilor"),
    synonyms: [
      term("halbă", "f", "halba", "halbe", "halbele", "halbei", "halbelor"),
      term("ulcică", "f", "ulcica", "ulcele", "ulcelele", "ulcelei", "ulcelelor"),
    ],
    spellForms: ["projectile"],
    drawing: "cana",
  },
  scaun: {
    name: term("scaun", "n", "scaunul", "scaune", "scaunele", "scaunului", "scaunelor"),
    synonyms: [
      term("taburet", "n", "taburetul", "taburete", "taburetele", "taburetului", "taburetelor"),
    ],
    spellForms: ["projectile"],
    drawing: "scaun",
  },
  peste: {
    name: term("pește", "m", "peștele", "pești", "peștii", "peștelui", "peștilor"),
    synonyms: [
      term("crap", "m", "crapul", "crapi", "crapii", "crapului", "crapilor"),
      term("știucă", "f", "știuca", "știuci", "știucile", "știucii", "știucilor"),
    ],
    spellForms: ["projectile"],
    drawing: "peste",
  },
  oala: {
    name: term("oală", "f", "oala", "oale", "oalele", "oalei", "oalelor"),
    synonyms: [
      term("ceaun", "n", "ceaunul", "ceaune", "ceaunele", "ceaunului", "ceaunelor"),
      term(
        "vas de lut",
        "n",
        "vasul de lut",
        "vase de lut",
        "vasele de lut",
        "vasului de lut",
        "vaselor de lut",
      ),
    ],
    spellForms: ["projectile", "pulse"],
    drawing: "oala",
  },
  potcoava: {
    name: term("potcoavă", "f", "potcoava", "potcoave", "potcoavele", "potcoavei", "potcoavelor"),
    synonyms: [],
    spellForms: ["projectile"],
    drawing: "potcoava",
  },
  butuc: {
    name: term("butuc", "m", "butucul", "butuci", "butucii", "butucului", "butucilor"),
    synonyms: [
      term("buștean", "m", "bușteanul", "bușteni", "buștenii", "bușteanului", "buștenilor"),
      term(
        "trunchi",
        "n",
        "trunchiul",
        "trunchiuri",
        "trunchiurile",
        "trunchiului",
        "trunchiurilor",
      ),
    ],
    spellForms: ["projectile", "pulse"],
    drawing: "butuc",
  },
} satisfies PropCatalog;

/** The validated catalog. Parsing at import time means a broken catalog never loads. */
export const propCatalog: PropCatalog = propCatalogSchema.parse(RAW_PROPS);

export function isPropId(id: string): id is PropId {
  return (PROP_IDS as readonly string[]).includes(id);
}

/** The object's name, then its synonyms. */
export function propTerms(id: PropId): readonly PropTerm[] {
  const prop = propCatalog[id];
  return [prop.name, ...prop.synonyms];
}

/** Whether the object can be seen in a spell of this form (a chair does not orbit). */
export function propSuitsForm(id: PropId, form: FormId): boolean {
  return propCatalog[id].spellForms.includes(form);
}

/** Where the drawing is, relative to the client's static files (apps/client/public). */
export function propDrawingPath(id: PropId): string {
  return `props/${propCatalog[id].drawing}.svg`;
}

/**
 * The props' names, as nouns a spell name may start with. packages/runes cannot import this
 * package (it depends on runes), so the caller passes them to validateName or buildSpell.
 * Only the name counts, not the synonyms: „Pizza în flăcări”, not „Tom în flăcări”.
 */
export const PROP_NAME_NOUNS: readonly NounEntry[] = PROP_IDS.map((id) => propCatalog[id].name);
