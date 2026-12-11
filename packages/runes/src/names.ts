import type { ElementId, FormId } from "./catalog";
import { stripToComparable } from "./normalize";
import { createRng, pickIndex } from "./random";

/**
 * Spell names (docs/DESIGN.md, "Reguli anti-slop" → "Text"). The interpreter proposes a name;
 * it is kept only if it passes every rule here, otherwise a hand-written fallback is built.
 */

export type Gender = "m" | "f" | "n";

export interface NounEntry {
  /** Nominative singular, as the fallback generator writes it. */
  readonly word: string;
  readonly gender: Gender;
  /** Other accepted forms: articulated, plural, articulated plural. */
  readonly forms: readonly string[];
}

function noun(word: string, gender: Gender, ...forms: string[]): NounEntry {
  return { word, gender, forms };
}

/**
 * Objects of the game's world. A name must start with one of these (any listed form).
 * Hand-written; extend it by hand, never from model output.
 */
export const IN_WORLD_NOUNS: readonly NounEntry[] = [
  noun("lance", "f", "lancea", "lănci", "lăncile"),
  noun("sferă", "f", "sfera", "sfere", "sferele"),
  noun("spin", "m", "spinul", "spini", "spinii"),
  noun("colț", "m", "colțul", "colți", "colții"),
  noun("jar", "n", "jarul"),
  noun("tăciune", "m", "tăciunele", "tăciuni", "tăciunii"),
  noun("scânteie", "f", "scânteia", "scântei", "scânteile"),
  noun("flacără", "f", "flacăra", "flăcări", "flăcările"),
  noun("torță", "f", "torța", "torțe", "torțele"),
  noun("cărbune", "m", "cărbunele", "cărbuni", "cărbunii"),
  noun("săgeată", "f", "săgeata", "săgeți", "săgețile"),
  noun("suliță", "f", "sulița", "sulițe", "sulițele"),
  noun("ghiară", "f", "ghiara", "gheare", "ghearele"),
  noun("văpaie", "f", "văpaia", "văpăi", "văpăile"),
  noun("pecete", "f", "pecetea", "peceți", "pecețile"),
  noun("cerc", "n", "cercul", "cercuri", "cercurile"),
  noun("semn", "n", "semnul", "semne", "semnele"),
  noun("pană", "f", "pana", "pene", "penele"),
  noun("ciob", "n", "ciobul", "cioburi", "cioburile"),
  noun("rug", "n", "rugul", "ruguri", "rugurile"),
  noun("vatră", "f", "vatra", "vetre", "vetrele"),
  noun("fum", "n", "fumul", "fumuri", "fumurile"),
  noun("zgură", "f", "zgura", "zguri", "zgurile"),
  noun("bici", "n", "biciul", "bice", "bicele"),
  noun("sâmbure", "m", "sâmburele", "sâmburi", "sâmburii"),
  noun("lamă", "f", "lama", "lame", "lamele"),
  noun("ac", "n", "acul", "ace", "acele"),
  noun("țurțur", "m", "țurțurul", "țurțuri", "țurțurii"),
  noun("zid", "n", "zidul", "ziduri", "zidurile"),
  noun("scut", "n", "scutul", "scuturi", "scuturile"),
  noun("cristal", "n", "cristalul", "cristale", "cristalele"),
  noun("spadă", "f", "spada", "spade", "spadele"),
  noun("sloi", "n", "sloiul", "sloiuri", "sloiurile"),
  noun("dinte", "m", "dintele", "dinți", "dinții"),
  noun("fulg", "m", "fulgul", "fulgi", "fulgii"),
  noun("viscol", "n", "viscolul", "viscole", "viscolele"),
  noun("crivăț", "n", "crivățul"),
  noun("brumă", "f", "bruma", "brume", "brumele"),
  noun("chiciură", "f", "chiciura", "chiciuri", "chiciurile"),
  noun("oglindă", "f", "oglinda", "oglinzi", "oglinzile"),
  noun("minge", "f", "mingea", "mingi", "mingile"),
  noun("lovitură", "f", "lovitura", "lovituri", "loviturile"),
  noun("val", "n", "valul", "valuri", "valurile"),
  noun("suflu", "n", "suflul", "sufluri", "suflurile"),
  noun("potop", "n", "potopul", "potopuri", "potopurile"),
  noun("meteor", "m", "meteorul", "meteori", "meteorii"),
  noun("bolovan", "m", "bolovanul", "bolovani", "bolovanii"),
  noun("aură", "f", "aura", "aure", "aurele"),
  noun("inel", "n", "inelul", "inele", "inelele"),
  noun("roi", "n", "roiul", "roiuri", "roiurile"),
  noun("ploaie", "f", "ploaia", "ploi", "ploile"),
  noun("șuvoi", "n", "șuvoiul", "șuvoaie", "șuvoaiele"),
  noun("coloană", "f", "coloana", "coloane", "coloanele"),
  noun("stâlp", "m", "stâlpul", "stâlpi", "stâlpii"),
  noun("nor", "m", "norul", "nori", "norii"),
  noun("lanț", "n", "lanțul", "lanțuri", "lanțurile"),
  noun("armură", "f", "armura", "armuri", "armurile"),
  noun("platoșă", "f", "platoșa", "platoșe", "platoșele"),
  noun("barieră", "f", "bariera", "bariere", "barierele"),
  noun("mantie", "f", "mantia", "mantii", "mantiile"),
  noun("văl", "n", "vălul", "văluri", "vălurile"),
  noun("umbră", "f", "umbra", "umbre", "umbrele"),
  noun("pas", "m", "pasul", "pași", "pașii"),
  noun("răsuflare", "f", "răsuflarea", "răsuflări", "răsuflările"),
  noun("rafală", "f", "rafala", "rafale", "rafalele"),
  noun("ghimpe", "m", "ghimpele", "ghimpi", "ghimpii"),
  noun("țeapă", "f", "țeapa", "țepe", "țepele"),
  noun("pumnal", "n", "pumnalul", "pumnale", "pumnalele"),
  noun("sabie", "f", "sabia", "săbii", "săbiile"),
  noun("furtună", "f", "furtuna", "furtuni", "furtunile"),
  noun("vârtej", "n", "vârtejul", "vârtejuri", "vârtejurile"),
  noun("grindină", "f", "grindina", "grindini", "grindinile"),
  noun("ciocan", "n", "ciocanul", "ciocane", "ciocanele"),
  noun("secure", "f", "securea", "securi", "securile"),
  noun("topor", "n", "toporul", "topoare", "topoarele"),
  noun("puls", "n", "pulsul", "pulsuri", "pulsurile"),
  noun("explozie", "f", "explozia", "explozii", "exploziile"),
  noun("erupție", "f", "erupția", "erupții", "erupțiile"),
  noun("cenușă", "f", "cenușa"),
  noun("gheață", "f", "gheața"),
  noun("foc", "n", "focul", "focuri", "focurile"),
  noun("lavă", "f", "lava"),
  noun("ger", "n", "gerul"),
  noun("abur", "m", "aburul", "aburi", "aburii"),
  noun("fulger", "n", "fulgerul", "fulgere", "fulgerele"),
];

export type Complement =
  | { readonly kind: "phrase"; readonly text: string }
  | { readonly kind: "adjective"; readonly masculine: string; readonly feminine: string };

const phrase = (text: string): Complement => ({ kind: "phrase", text });
const adjective = (masculine: string, feminine: string): Complement => ({
  kind: "adjective",
  masculine,
  feminine,
});

export interface FallbackNoun {
  readonly word: string;
  /** Forms this noun suits, so an orbit is not named after an arrow. */
  readonly fits: readonly FormId[];
}

export interface FallbackLexicon {
  readonly nouns: readonly FallbackNoun[];
  readonly complements: readonly Complement[];
}

/** Hand-written fallback lists per element. No clichés, no superlatives. */
export const FALLBACK_LEXICON: Readonly<Record<ElementId, FallbackLexicon>> = {
  fire: {
    nouns: [
      { word: "lance", fits: ["projectile"] },
      { word: "săgeată", fits: ["projectile"] },
      { word: "suliță", fits: ["projectile"] },
      { word: "spin", fits: ["projectile"] },
      { word: "colț", fits: ["projectile"] },
      { word: "sferă", fits: ["projectile", "pulse"] },
      { word: "scânteie", fits: ["projectile"] },
      { word: "tăciune", fits: ["projectile"] },
      { word: "cărbune", fits: ["projectile", "pulse"] },
      { word: "flacără", fits: ["projectile", "wave", "orbit"] },
      { word: "bici", fits: ["wave"] },
      { word: "val", fits: ["wave"] },
      { word: "suflu", fits: ["wave"] },
      { word: "văpaie", fits: ["wave"] },
      { word: "potop", fits: ["wave"] },
      { word: "meteor", fits: ["pulse"] },
      { word: "sâmbure", fits: ["pulse"] },
      { word: "pecete", fits: ["pulse", "orbit"] },
      { word: "semn", fits: ["pulse"] },
      { word: "coloană", fits: ["pulse"] },
      { word: "cerc", fits: ["orbit"] },
      { word: "inel", fits: ["orbit"] },
      { word: "aură", fits: ["orbit"] },
      { word: "mantie", fits: ["orbit"] },
      { word: "vatră", fits: ["orbit"] },
      { word: "zid", fits: ["orbit"] },
    ],
    complements: [
      phrase("de jar"),
      phrase("din cenușă"),
      phrase("de cenușă"),
      phrase("fără fum"),
      phrase("de tăciune"),
      phrase("din vatră"),
      phrase("de zgură"),
      phrase("de sub cenușă"),
      phrase("din rug"),
      phrase("în flăcări"),
      phrase("de amurg"),
      phrase("de cărbune"),
      phrase("din adânc"),
      phrase("de pucioasă"),
      adjective("arzător", "arzătoare"),
      adjective("aprins", "aprinsă"),
      adjective("încins", "încinsă"),
      adjective("mocnit", "mocnită"),
      adjective("roșu", "roșie"),
      adjective("topit", "topită"),
      adjective("pârjolit", "pârjolită"),
      adjective("lent", "lentă"),
      adjective("sur", "sură"),
      adjective("tăcut", "tăcută"),
      adjective("flămând", "flămândă"),
      adjective("iute", "iute"),
    ],
  },
  frost: {
    nouns: [
      { word: "lance", fits: ["projectile"] },
      { word: "lamă", fits: ["projectile", "wave"] },
      { word: "colț", fits: ["projectile"] },
      { word: "ac", fits: ["projectile"] },
      { word: "țurțur", fits: ["projectile"] },
      { word: "suliță", fits: ["projectile"] },
      { word: "săgeată", fits: ["projectile"] },
      { word: "ciob", fits: ["projectile"] },
      { word: "spadă", fits: ["projectile"] },
      { word: "dinte", fits: ["projectile"] },
      { word: "sloi", fits: ["projectile", "wave"] },
      { word: "cristal", fits: ["projectile", "orbit"] },
      { word: "val", fits: ["wave"] },
      { word: "suflu", fits: ["wave"] },
      { word: "viscol", fits: ["wave"] },
      { word: "crivăț", fits: ["wave"] },
      { word: "sferă", fits: ["pulse"] },
      { word: "zid", fits: ["orbit"] },
      { word: "scut", fits: ["orbit"] },
      { word: "cerc", fits: ["orbit"] },
      { word: "inel", fits: ["orbit"] },
      { word: "oglindă", fits: ["orbit"] },
      { word: "platoșă", fits: ["orbit"] },
      { word: "pecete", fits: ["orbit"] },
    ],
    complements: [
      phrase("de brumă"),
      phrase("de chiciură"),
      phrase("din nord"),
      phrase("de iarnă"),
      phrase("fără suflare"),
      phrase("de sloi"),
      phrase("din adânc"),
      phrase("de cristal"),
      phrase("de gheață"),
      phrase("de sub zăpadă"),
      phrase("din viscol"),
      phrase("de oțel"),
      phrase("fără ecou"),
      adjective("rece", "rece"),
      adjective("înghețat", "înghețată"),
      adjective("tăios", "tăioasă"),
      adjective("limpede", "limpede"),
      adjective("alb", "albă"),
      adjective("sur", "sură"),
      adjective("tăcut", "tăcută"),
      adjective("amorțit", "amorțită"),
      adjective("ascuțit", "ascuțită"),
      adjective("aspru", "aspră"),
      adjective("palid", "palidă"),
      adjective("neclintit", "neclintită"),
      adjective("lent", "lentă"),
    ],
  },
};

// Every check below runs on normalized words (lower case, no diacritics).

/** Banned in names, with all their forms (prefix match). */
export const NAME_BLACKLIST_STEMS: readonly string[] = [
  "suprem",
  "ultim",
  "epic",
  "legendar",
  "infinit",
  "divin",
  "mistic",
  "intunecat",
  "absolut",
  // Same hyperbole, other words.
  "nesfarsit",
  "nemarginit",
  "etern",
  "vesnic",
];

/** Superlatives and intensifiers: whole words and prefixes. */
export const SUPERLATIVE_WORDS: readonly string[] = ["mai", "foarte", "extrem", "nespus"];
export const SUPERLATIVE_PREFIXES: readonly string[] = [
  "atot",
  "prea",
  "ultra",
  "super",
  "hiper",
  "mega",
];

/** Words banned anywhere in the interface (docs/DESIGN.md, "Incantația" → "Reguli"). */
export const FORBIDDEN_VOCABULARY_WORDS: readonly string[] = ["ai"];
export const FORBIDDEN_VOCABULARY_PREFIXES: readonly string[] = [
  "prompt",
  "genera",
  "model",
  "analiz",
  "algoritm",
  "incarc",
];

/** Objects from outside the world. Extended by hand from the spell-eval set. */
export const OUT_OF_WORLD_WORDS: readonly string[] = ["cola", "tren", "tanc", "neon"];
export const OUT_OF_WORLD_PREFIXES: readonly string[] = [
  "pizz",
  "burger",
  "hamburger",
  "sushi",
  "telefon",
  "smartphone",
  "computer",
  "calculator",
  "internet",
  "pistol",
  "pusc",
  "mitralier",
  "glont",
  "laser",
  "robot",
  "masin",
  "avion",
  "rachet",
  "bomb",
  "nuclear",
  "dron",
  "electric",
  "radio",
  "televiz",
];

export type NameIssue =
  | "format"
  | "word_count"
  | "letters"
  | "cedilla"
  | "case"
  | "blacklisted"
  | "superlative"
  | "forbidden_vocabulary"
  | "head_not_in_world"
  | "out_of_world";

export type NameCheck =
  | { readonly ok: true }
  | { readonly ok: false; readonly issues: readonly NameIssue[] };

export const NAME_MIN_WORDS = 2;
export const NAME_MAX_WORDS = 4;

const ROMANIAN_WORD = /^[a-zăâîșț]+(?:-[a-zăâîșț]+)*$/;

const formsOf = (nouns: readonly NounEntry[]): ReadonlySet<string> =>
  new Set(nouns.flatMap((entry) => [entry.word, ...entry.forms].map(stripToComparable)));

const IN_WORLD_FORMS = formsOf(IN_WORLD_NOUNS);

const matchesAny = (word: string, words: readonly string[], prefixes: readonly string[]) =>
  words.includes(word) || prefixes.some((prefix) => word.startsWith(prefix));

export interface NameOptions {
  /**
   * Names of the objects in the props catalog (packages/props, PROP_NAME_NOUNS). A name may
   * start with one of them, and they do not count as objects from outside the world
   * („Pizza în flăcări”). runes cannot import props, which depends on it: the caller passes them.
   */
  readonly propNouns?: readonly NounEntry[];
}

/** Checks a proposed name against every name rule. */
export function validateName(name: string, options: NameOptions = {}): NameCheck {
  const propForms = formsOf(options.propNouns ?? []);
  const issues = new Set<NameIssue>();
  if (name !== name.trim() || /\s{2,}|[^\S ]/.test(name) || name.length === 0) {
    issues.add("format");
  }
  if (/[şŞţŢ]/.test(name)) issues.add("cedilla");

  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length < NAME_MIN_WORDS || words.length > NAME_MAX_WORDS) issues.add("word_count");

  words.forEach((word, index) => {
    const lower = word.toLowerCase();
    if (!ROMANIAN_WORD.test(lower)) issues.add("letters");
    const first = word.charAt(0);
    const firstIsUpper = first !== first.toLowerCase() && first === first.toUpperCase();
    const restIsLower = word.slice(1) === word.slice(1).toLowerCase();
    const ok = index === 0 ? firstIsUpper && restIsLower : word === lower;
    if (!ok) issues.add("case");
  });

  const comparable = words.map(stripToComparable);
  for (const word of comparable) {
    if (NAME_BLACKLIST_STEMS.some((stem) => word.startsWith(stem))) issues.add("blacklisted");
    if (matchesAny(word, SUPERLATIVE_WORDS, SUPERLATIVE_PREFIXES)) issues.add("superlative");
    if (matchesAny(word, FORBIDDEN_VOCABULARY_WORDS, FORBIDDEN_VOCABULARY_PREFIXES)) {
      issues.add("forbidden_vocabulary");
    }
    // A prop is in the world only under its own forms: „pizza” passes, „pizzerie” does not.
    if (!propForms.has(word) && matchesAny(word, OUT_OF_WORLD_WORDS, OUT_OF_WORLD_PREFIXES)) {
      issues.add("out_of_world");
    }
  }
  const head = comparable[0];
  if (head === undefined || !(IN_WORLD_FORMS.has(head) || propForms.has(head))) {
    issues.add("head_not_in_world");
  }

  return issues.size === 0 ? { ok: true } : { ok: false, issues: [...issues] };
}

function genderOf(word: string): Gender {
  return IN_WORLD_NOUNS.find((entry) => entry.word === word)?.gender ?? "m";
}

function complementText(complement: Complement, gender: Gender): string {
  if (complement.kind === "phrase") return complement.text;
  // Neuter singular agrees like the masculine.
  return gender === "f" ? complement.feminine : complement.masculine;
}

/** True when two words share a root (so "Jar de jar" or "Flacără în flăcări" are avoided). */
function shareRoot(a: string, b: string): boolean {
  const x = stripToComparable(a);
  const y = stripToComparable(b);
  const length = Math.min(5, x.length, y.length);
  return x.slice(0, length) === y.slice(0, length);
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Builds a fallback name from the hand-written lists, deterministically from the seed:
 * a noun that suits the spell's form, plus a complement that agrees with its gender.
 */
export function generateFallbackName(
  spell: { readonly form: FormId; readonly element: ElementId },
  seed: string,
): string {
  const lexicon = FALLBACK_LEXICON[spell.element];
  const suited = lexicon.nouns.filter((n) => n.fits.includes(spell.form));
  const nouns = suited.length > 0 ? suited : lexicon.nouns;
  const rng = createRng(`name:${seed}`);
  const chosen = nouns[pickIndex(rng, nouns.length)];
  if (!chosen) throw new Error("fallback noun list is empty");
  const gender = genderOf(chosen.word);

  const start = pickIndex(rng, lexicon.complements.length);
  for (let offset = 0; offset < lexicon.complements.length; offset++) {
    const complement = lexicon.complements[(start + offset) % lexicon.complements.length];
    if (!complement) continue;
    const text = complementText(complement, gender);
    if (!text.split(" ").some((word) => shareRoot(word, chosen.word))) {
      return capitalize(`${chosen.word} ${text}`);
    }
  }
  throw new Error(`no complement fits "${chosen.word}"`);
}
