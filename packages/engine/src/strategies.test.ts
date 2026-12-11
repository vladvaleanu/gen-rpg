import { CLASS_IDS, catalog, defaultVisuals, resolveStats } from "@arena/runes";
import { describe, expect, it } from "vitest";
import { FIGHTER_CLASSES, type FighterClass } from "./fighters";
import { lavaLance, setup } from "./fixtures";
import type { MatchSpell } from "./spells";
import { createMatch, type FighterState, type MatchSetup, type MatchState } from "./state";
import {
  aggressive,
  autoplay,
  castOptions,
  defensive,
  expectedDamage,
  mixed,
  STRATEGIES,
  STRATEGY_IDS,
} from "./strategies";

const { forms, effects } = catalog;

const mist: MatchSpell = (() => {
  const shape = { form: "projectile", element: "fire", effects: ["dodge"] } as const;
  return {
    id: "mist",
    name: "Jar rătăcitor",
    ...shape,
    effects: [...shape.effects],
    visual: defaultVisuals(shape),
    seed: "mist",
  };
})();

function withFighter(
  state: MatchState,
  player: "p1" | "p2",
  patch: Partial<FighterState>,
): MatchState {
  return {
    ...state,
    fighters: { ...state.fighters, [player]: { ...state.fighters[player], ...patch } },
  };
}

const start = () => createMatch(setup({ grimoire: [lavaLance(), mist] }));
const slotOf = (input: ReturnType<typeof aggressive>) =>
  input.action.kind === "cast" ? input.action.slot : "pass";

describe("castOptions", () => {
  it("lists the slots that can be cast now, in slot order", () => {
    expect(castOptions(start(), "p1").map((option) => option.slot)).toEqual([
      "ability1",
      "ability2",
      "ability3",
      "grimoire1",
      "grimoire2",
    ]);
    const poor = withFighter(start(), "p1", { mana: 2 });
    expect(castOptions(poor, "p1").map((option) => option.slot)).toEqual(["ability1", "ability3"]);
  });
});

describe("expectedDamage", () => {
  const knight = createMatch(setup()).fighters.p2;
  const stats = (spell: Pick<MatchSpell, "form" | "element" | "effects">) => resolveStats(spell);

  it("counts direct hits through the shield and effects over time in full", () => {
    expect(expectedDamage(stats(lavaLance()), knight)).toBe(
      forms.projectile.damage +
        effects.explosion.bonusDamage +
        effects.pool.damagePerTurn * effects.pool.durationTurns,
    );
    const shielded = { ...knight, shield: { value: 25, ice: false, turnsLeft: 2 } };
    expect(
      expectedDamage(stats({ form: "projectile", element: "frost", effects: [] }), shielded),
    ).toBe(0);
    expect(expectedDamage(stats({ form: "wave", element: "frost", effects: [] }), shielded)).toBe(
      forms.wave.damage - 12,
    );
    expect(
      expectedDamage(stats({ form: "wave", element: "frost", effects: ["pierce"] }), shielded),
    ).toBe(forms.wave.damage);
  });

  it("knows an explosion breaks an ice shield", () => {
    const iced = { ...knight, shield: { value: 25, ice: true, turnsLeft: 2 } };
    expect(
      expectedDamage(stats({ form: "projectile", element: "fire", effects: ["explosion"] }), iced),
    ).toBe(forms.projectile.damage + effects.explosion.bonusDamage);
  });
});

describe("strategies", () => {
  it("aggressive casts the most damage now", () => {
    expect(slotOf(aggressive(start(), "p1"))).toBe("grimoire1");
  });

  it("defensive raises a shield first, dodges a waiting Puls, then attacks with the most damage per mana", () => {
    expect(slotOf(defensive(start(), "p1"))).toBe("ability2");
    const shielded = withFighter(start(), "p1", {
      shield: { value: 25, ice: false, turnsLeft: 1 },
    });
    expect(slotOf(defensive(shielded, "p1"))).toBe("ability3");
    const [, , slowFlame] = Object.values(start().fighters.p1.slots);
    const threatened = withFighter(shielded, "p2", {
      pendingPulse: { spell: slowFlame as MatchSpell, castTurn: 1 },
    });
    expect(slotOf(defensive(threatened, "p1"))).toBe("grimoire2");
  });

  it("every strategy passes when nothing can be cast", () => {
    const broke = withFighter(start(), "p1", { mana: 0 });
    for (const id of STRATEGY_IDS) {
      expect(STRATEGIES[id](broke, "p1")).toEqual({ action: { kind: "pass", timedOut: false } });
    }
  });

  it("mixed attacks while ahead or even and defends while behind", () => {
    expect(mixed(start(), "p1")).toEqual(aggressive(start(), "p1"));
    const behind = withFighter(start(), "p1", { hp: 40 });
    expect(mixed(behind, "p1")).toEqual(defensive(behind, "p1"));
  });
});

describe("autoplay", () => {
  const fighter = (classId: FighterClass): MatchSetup["players"]["p1"] => ({
    classId,
    grimoire: classId === "ashMage" ? [lavaLance()] : [],
  });

  it("the Golem plays complete matches against each class, with every strategy", () => {
    for (const classId of CLASS_IDS) {
      for (const golem of STRATEGY_IDS) {
        for (const player of STRATEGY_IDS) {
          const match = autoplay(
            { seed: "golem", players: { p1: fighter("obsidianGolem"), p2: fighter(classId) } },
            { p1: STRATEGIES[golem], p2: STRATEGIES[player] },
          );
          expect(match.state.result).not.toBeNull();
          expect(match.turns.length).toBeLessThanOrEqual(catalog.rules.turnLimit);
        }
      }
    }
  });

  it("plays every pairing to the end, the same way each time", () => {
    for (const a of FIGHTER_CLASSES) {
      for (const b of FIGHTER_CLASSES) {
        const players = { p1: fighter(a), p2: fighter(b) };
        const strategies = { p1: STRATEGIES.mixed, p2: STRATEGIES.aggressive };
        const first = autoplay({ seed: "pairing", players }, strategies);
        expect(first.state.result).not.toBeNull();
        expect(autoplay({ seed: "pairing", players }, strategies)).toEqual(first);
      }
    }
  });
});
