import { CLASSES, catalog, classHp } from "@arena/runes";
import { describe, expect, it } from "vitest";
import { lavaLance, setup } from "./fixtures";
import { abilitySpells, isSpellAllowed } from "./spells";
import { createMatch, opponentOf, SLOT_IDS } from "./state";

describe("abilitySpells", () => {
  it("turns each class's base abilities into allowed match spells", () => {
    for (const classId of ["ashMage", "frostKnight"] as const) {
      const spells = abilitySpells(classId);
      expect(spells.map((spell) => spell.name)).toEqual(
        CLASSES[classId].baseAbilities.map((ability) => ability.name),
      );
      for (const spell of spells) {
        expect(isSpellAllowed(classId, spell)).toBe(true);
        expect(spell.element).toBe(CLASSES[classId].element);
      }
    }
  });
});

describe("isSpellAllowed", () => {
  it("refuses runes the class does not have", () => {
    expect(isSpellAllowed("frostKnight", lavaLance())).toBe(false);
  });

  it("refuses a look the runes do not allow", () => {
    const spell = lavaLance({
      visual: { shape: "wave", motion: "fastStraight", impact: "explosion" },
    });
    expect(isSpellAllowed("ashMage", spell)).toBe(false);
  });
});

describe("createMatch", () => {
  it("starts every fighter from the catalog", () => {
    const state = createMatch(setup());
    expect(state.turn).toBe(1);
    expect(state.result).toBeNull();
    expect(state.seed).toBe("match-1");
    for (const [id, classId] of [
      ["p1", "ashMage"],
      ["p2", "frostKnight"],
    ] as const) {
      const fighter = state.fighters[id];
      expect(fighter.id).toBe(id);
      expect(fighter.classId).toBe(classId);
      expect(fighter.hp).toBe(classHp(classId));
      expect(fighter.maxHp).toBe(classHp(classId));
      expect(fighter.mana).toBe(catalog.rules.startingMana);
      expect(fighter.shield).toBeNull();
      expect(fighter.burn).toBeNull();
      expect(fighter.pool).toBeNull();
      expect(fighter.slowPenalty).toBe(0);
      expect(fighter.pendingPulse).toBeNull();
      expect(fighter.favor).toBe(0);
      expect(Object.values(fighter.favorSources)).toEqual(
        Array.from({ length: 4 }, () => ({ count: 0, total: 0 })),
      );
      expect(fighter.casts).toEqual({});
      expect(Object.keys(fighter.slots)).toEqual([...SLOT_IDS]);
      expect(Object.values(fighter.cooldowns).every((turns) => turns === 0)).toBe(true);
    }
  });

  it("fills the ability slots, the Grimoire slots in order and leaves the improvisation empty", () => {
    const { p1, p2 } = createMatch(setup()).fighters;
    expect(p1.slots.ability1?.id).toBe("fireball");
    expect(p1.slots.ability3?.id).toBe("slowFlame");
    expect(p1.slots.grimoire1?.id).toBe("lava-lance");
    expect(p1.slots.grimoire2).toBeNull();
    expect(p1.slots.improvisation).toBeNull();
    expect(p2.slots.ability2?.id).toBe("rimeWall");
    expect(p2.slots.grimoire1).toBeNull();
  });

  it("gives the same state for the same setup", () => {
    expect(createMatch(setup())).toEqual(createMatch(setup()));
  });

  it("refuses a Grimoire spell the class cannot cast", () => {
    const knight = setup();
    const invalid = {
      ...knight,
      players: {
        ...knight.players,
        p2: { classId: "frostKnight" as const, grimoire: [lavaLance()] },
      },
    };
    expect(() => createMatch(invalid)).toThrow(/not allowed/);
  });

  it("refuses duplicate spell ids, including a base ability's", () => {
    expect(() => createMatch(setup({ grimoire: [lavaLance({ id: "fireball" })] }))).toThrow(
      /duplicate spell id: fireball/,
    );
    expect(() => createMatch(setup({ grimoire: [lavaLance(), lavaLance()] }))).toThrow(
      /duplicate spell id: lava-lance/,
    );
  });

  it("refuses more than three Grimoire spells", () => {
    const grimoire = ["a", "b", "c", "d"].map((id) => lavaLance({ id }));
    expect(() => createMatch(setup({ grimoire }))).toThrow();
  });
});

describe("opponentOf", () => {
  it("names the other player", () => {
    expect(opponentOf("p1")).toBe("p2");
    expect(opponentOf("p2")).toBe("p1");
  });
});
