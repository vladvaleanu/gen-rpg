import { defaultVisuals } from "@arena/runes";
import type { MatchSpell } from "./spells";
import type { MatchSetup } from "./state";

/** Shared test data. Not exported from the package. */

export function lavaLance(overrides: Partial<MatchSpell> = {}): MatchSpell {
  const runes = { form: "projectile", element: "fire", effects: ["explosion", "pool"] } as const;
  return {
    id: "lava-lance",
    name: "Lance de lavă",
    ...runes,
    effects: [...runes.effects],
    visual: defaultVisuals(runes),
    seed: "seed-lava",
    ...overrides,
  };
}

export function setup(overrides: Partial<MatchSetup["players"]["p1"]> = {}): MatchSetup {
  return {
    seed: "match-1",
    players: {
      p1: { classId: "ashMage", grimoire: [lavaLance()], ...overrides },
      p2: { classId: "frostKnight", grimoire: [] },
    },
  };
}
