import { describe, expect, it } from "vitest";
import { CLASS_IDS, type EffectId } from "./catalog";
import { CLASSES } from "./classes";
import { describeSpell } from "./descriptions";
import { FORBIDDEN_VOCABULARY_PREFIXES } from "./names";
import { stripToComparable } from "./normalize";
import { validateSpell } from "./spell";

const combinations = <T>(items: readonly T[], size: number): T[][] =>
  size === 0
    ? [[]]
    : items.flatMap((item, i) =>
        combinations(items.slice(i + 1), size - 1).map((rest) => [item, ...rest]),
      );

describe("describeSpell", () => {
  it("describes the base abilities", () => {
    expect(describeSpell({ form: "projectile", element: "fire", effects: [] })).toBe(
      "Lovește din zbor.",
    );
    expect(describeSpell({ form: "orbit", element: "fire", effects: ["shield"] })).toBe(
      "Te înconjoară, lovește ușor și te apără cu un scut gros.",
    );
    expect(describeSpell({ form: "pulse", element: "fire", effects: [] })).toBe(
      "Se adună acum și lovește în tura următoare.",
    );
    expect(describeSpell({ form: "wave", element: "frost", effects: ["pierce"] })).toBe(
      "Se revarsă peste țintă și trece prin scuturi.",
    );
  });

  it("puts on-hit effects before lingering ones", () => {
    expect(
      describeSpell({ form: "projectile", element: "fire", effects: ["pool", "explosion"] }),
    ).toBe("Lovește din zbor, explodează la impact și lasă pământul în flăcări.");
  });

  it("writes a short, clean sentence for every valid spell of every class", () => {
    for (const classId of CLASS_IDS) {
      const cls = CLASSES[classId];
      for (const form of cls.forms) {
        for (const size of [0, 1, 2]) {
          for (const effects of combinations<EffectId>(cls.effects, size)) {
            const check = validateSpell(classId, [form, cls.element, ...effects]);
            if (!check.ok) continue;
            const text = describeSpell(check.spell);
            expect(text).toMatch(/^\p{Lu}[^!?]*\.$/u);
            expect(text.length).toBeLessThanOrEqual(120);
            const words = stripToComparable(text).split(/[\s,.]+/);
            for (const prefix of FORBIDDEN_VOCABULARY_PREFIXES) {
              expect(words.some((word) => word.startsWith(prefix))).toBe(false);
            }
          }
        }
      }
    }
  });
});
