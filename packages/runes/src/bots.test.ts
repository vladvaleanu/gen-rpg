import { describe, expect, it } from "vitest";
import { BOT_IDS, catalog } from "./catalog";
import { BOTS, botHp } from "./classes";
import { computePower } from "./spell";

describe("test bots", () => {
  it("have their HP in the catalog", () => {
    expect(botHp("obsidianGolem")).toBe(catalog.botStats.obsidianGolem.hp);
  });

  it("have three abilities that fit the rules of a spell", () => {
    for (const id of BOT_IDS) {
      const bot = BOTS[id];
      expect(bot.baseAbilities).toHaveLength(3);
      for (const ability of bot.baseAbilities) {
        const spell = { form: ability.form, element: bot.element, effects: ability.effects };
        expect(spell.effects.length).toBeLessThanOrEqual(catalog.rules.maxEffects);
        expect(new Set(spell.effects).size).toBe(spell.effects.length);
        expect(computePower(spell)).toBeLessThanOrEqual(catalog.rules.powerBudget);
        for (const effect of spell.effects) {
          const needs = catalog.effects[effect].requiresElement;
          expect(needs === null || needs === bot.element).toBe(true);
        }
      }
    }
  });
});
