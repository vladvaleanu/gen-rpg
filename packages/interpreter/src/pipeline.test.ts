import { describe, expect, it } from "vitest";
import { MockInterpreter } from "./mock";
import { castIncantation } from "./pipeline";
import type { SpellInterpreter } from "./types";

const answering = (answer: unknown): SpellInterpreter => ({
  id: "fixed",
  interpret: () => Promise.resolve(answer),
});

describe("castIncantation", () => {
  it("turns an incantation into a validated spell", async () => {
    const result = await castIncantation({
      interpreter: new MockInterpreter(),
      classId: "frostKnight",
      text: "Ploaie de cioburi de gheață",
      seed: "s1",
    });
    expect(result).toMatchObject({
      status: "ok",
      spell: { classId: "frostKnight", form: "projectile", element: "frost", effects: ["volley"] },
    });
  });

  it("dissipates when the interpreter fails or answers nonsense", async () => {
    const failing: SpellInterpreter = {
      id: "down",
      interpret: () => Promise.reject(new Error("timeout")),
    };
    const input = { classId: "ashMage" as const, text: "lance de foc", seed: "s" };
    await expect(castIncantation({ ...input, interpreter: failing })).resolves.toEqual({
      status: "dissipated",
    });
    await expect(
      castIncantation({ ...input, interpreter: answering({ runes: "?" }) }),
    ).resolves.toEqual({ status: "dissipated" });
  });

  it("accepts a name that starts with an object from the props", async () => {
    const result = await castIncantation({
      interpreter: answering({
        pertinent: true,
        runes: [{ id: "projectile", priority: 9, quote: "Aruncă" }],
        proposedName: "Pizza în flăcări",
      }),
      classId: "ashMage",
      text: "Aruncă cu o pizza în flăcări",
      seed: "s",
    });
    expect(result).toMatchObject({
      status: "ok",
      spell: { name: "Pizza în flăcări", nameSource: "proposed" },
    });
  });
});
