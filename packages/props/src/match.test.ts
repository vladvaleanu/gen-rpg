import { anchorFragment, MAX_INCANTATION_LENGTH, normalizeIncantation } from "@arena/runes";
import { describe, expect, it } from "vitest";
import { PROP_IDS, propTerms } from "./catalog";
import { matchProp } from "./match";

describe("matchProp", () => {
  it.each([
    ["aruncă cu o pizza în flăcări în ochiul adversarului", "pizza", "pizza"],
    ["o piatră înghețată", "bolovan", "piatră"],
    ["un bolovan de foc care cade din cer", "bolovan", "bolovan"],
    ["arunc cu pâinea arsă", "paine", "pâinea"],
    ["Cărțile zboară în flăcări", "carte", "Cărțile"],
    ["o halbă de brumă", "cana", "halbă"],
    ["ÎI ARUNC O ȘTIUCĂ ÎNGHEȚATĂ", "peste", "ȘTIUCĂ"],
    ["un vas de lut care cade din cer", "oala", "vas de lut"],
    ["o potcoavă încinsă", "potcoava", "potcoavă"],
    ["buștenii în flăcări se rostogolesc", "butuc", "buștenii"],
    ["arunc scaunul spre el", "scaun", "scaunul"],
  ])("„%s” → %s", (text, id, quote) => {
    expect(matchProp(text)).toEqual({ id, quote });
  });

  it("finds nothing in a spell of the game's own world", () => {
    expect(matchProp("lance înghețată")).toBeUndefined();
    expect(matchProp("o sferă de foc care explodează")).toBeUndefined();
    expect(matchProp("")).toBeUndefined();
  });

  it("matches whole words only", () => {
    expect(matchProp("arunc o pizzerie în flăcări")).toBeUndefined();
    expect(matchProp("o canapea de gheață")).toBeUndefined();
  });

  it("matches a phrase only as a whole, separated by spaces", () => {
    expect(matchProp("vasul meu de foc")).toBeUndefined();
    expect(matchProp("un vas, de lut ars")).toBeUndefined();
    expect(matchProp("un vas de")).toBeUndefined();
    expect(matchProp("vasele  de\tlut cad")).toEqual({ id: "oala", quote: "vasele  de\tlut" });
  });

  it("takes the first object the text names", () => {
    expect(matchProp("un scaun și o oală")).toEqual({ id: "scaun", quote: "scaun" });
    expect(matchProp("o oală și un scaun")).toEqual({ id: "oala", quote: "oală" });
  });

  it("reads text with decomposed diacritics or cedillas", () => {
    expect(matchProp("o știucă".normalize("NFD"))).toEqual({
      id: "peste",
      quote: "o știucă".normalize("NFD").slice(2),
    });
    expect(matchProp("o ştiucă")).toEqual({ id: "peste", quote: "ştiucă" });
  });

  it("ignores words past the length the pipeline keeps", () => {
    const filler = "foc ".repeat(MAX_INCANTATION_LENGTH / 4);
    expect(matchProp(`${filler}pizza`)).toBeUndefined();
    const inside = `${"a".repeat(MAX_INCANTATION_LENGTH - 6)} pizza`;
    expect(normalizeIncantation(inside)).toHaveLength(MAX_INCANTATION_LENGTH);
    expect(matchProp(inside)).toEqual({ id: "pizza", quote: "pizza" });
    // One character more and the pipeline cuts the last letter: „pizz” is not a pizza.
    expect(matchProp(`a${inside}`)).toBeUndefined();
  });

  it("finds every written form of every object, anchored in the incantation", () => {
    for (const id of PROP_IDS) {
      for (const term of propTerms(id)) {
        for (const form of [term.word, ...term.forms]) {
          const text = `arunc ${form} în flăcări`;
          const match = matchProp(text);
          expect(match, text).toEqual({ id, quote: form });
          expect(anchorFragment(match?.quote, normalizeIncantation(text))).toBe(form);
        }
      }
    }
  });
});
