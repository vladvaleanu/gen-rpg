import { abilityRunes, CLASSES, catalog, resolveStats } from "@arena/runes";
import { describe, expect, it } from "vitest";
import { ro } from "../copy/ro";
import {
  type BattleSlot,
  battleSlots,
  canSelect,
  fighterStatuses,
  firstSelectable,
  hotkeyIndex,
  type KeyInput,
  keyAction,
  needManaFailure,
  refusalFailure,
  SLOT_GROUPS,
  SLOT_IDS,
  type SlotId,
  type StatusSource,
  slotCondition,
  slotTooltipOf,
  slotType,
} from "./battle";
import type { Loadout, MatchSpellView } from "./game.svelte";

const lavaLance: MatchSpellView = {
  id: "g-lava",
  name: "Lance de jar",
  form: "projectile",
  element: "fire",
  effects: ["burn", "explosion"],
};

/** A loadout as the server sends it: abilities 1–3, one Grimoire spell, empty slots. */
function loadout(cooldowns: Partial<Record<SlotId, number>> = {}): Loadout {
  const abilities = CLASSES.ashMage.baseAbilities.map((ability) => ({
    id: ability.id,
    name: ability.name,
    ...abilityRunes("ashMage", ability),
  }));
  const spells: (MatchSpellView | null)[] = [...abilities, lavaLance, null, null, null];
  return {
    turn: 2,
    slots: SLOT_IDS.map((slot, index) => ({
      slot,
      spell: spells[index] ?? null,
      cooldown: cooldowns[slot] ?? 0,
    })),
  };
}

const slotOf = (slots: BattleSlot[], id: SlotId) => {
  const slot = slots.find((entry) => entry.id === id);
  if (!slot) throw new Error(`no slot ${id}`);
  return slot;
};

describe("battleSlots", () => {
  it("lays out the 7 slots in key order, with groups, keys, spells and cooldowns", () => {
    const slots = battleSlots(loadout({ ability1: 1 }), "ashMage");
    expect(slots.map((slot) => [slot.id, slot.type, slot.hotkey])).toEqual([
      ["ability1", "ability", 1],
      ["ability2", "ability", 2],
      ["ability3", "ability", 3],
      ["grimoire1", "grimoire", 4],
      ["grimoire2", "grimoire", 5],
      ["grimoire3", "grimoire", 6],
      ["improvisation", "improvisation", 7],
    ]);
    expect(slotOf(slots, "ability1").cooldown).toBe(1);
    expect(slotOf(slots, "grimoire1").spell?.name).toBe("Lance de jar");
    // The numbers come from the catalog, through the spell's runes.
    expect(slotOf(slots, "grimoire1").spell?.mana).toBe(
      resolveStats({ form: "projectile", element: "fire", effects: ["burn", "explosion"] }).mana,
    );
    expect(slotOf(slots, "grimoire2").spell).toBeNull();
    expect(slotOf(slots, "improvisation").spell).toBeNull();
  });

  it("shows the class abilities until the server's loadout arrives", () => {
    const slots = battleSlots(null, "frostKnight");
    expect(slots.slice(0, 3).map((slot) => slot.spell?.name)).toEqual(
      CLASSES.frostKnight.baseAbilities.map((ability) => ability.name),
    );
    expect(slots.slice(3).every((slot) => slot.spell === null && slot.cooldown === 0)).toBe(true);
  });

  it("groups the slots under their labels", () => {
    expect(SLOT_GROUPS.map((group) => group.label)).toEqual([
      ro.battle.slots.abilities,
      ro.battle.slots.grimoire,
      ro.battle.slots.improvisation,
    ]);
    expect(slotType("grimoire3")).toBe("grimoire");
    expect(slotType("improvisation")).toBe("improvisation");
  });
});

describe("slot conditions", () => {
  const slots = battleSlots(loadout({ ability2: 2 }), "ashMage");
  const fireball = slotOf(slots, "ability1");
  const lance = slotOf(slots, "grimoire1");

  it("tells ready, short of mana, cooling and empty slots apart", () => {
    const cost = lance.spell?.mana ?? 0;
    expect(slotCondition(lance, cost)).toBe("ready");
    expect(slotCondition(lance, cost - 1)).toBe("noMana");
    expect(slotCondition(slotOf(slots, "ability2"), 10)).toBe("cooldown");
    expect(slotCondition(slotOf(slots, "improvisation"), 10)).toBe("empty");
    expect(slotCondition(fireball, 10)).toBe("ready");
  });

  it("lets you select a slot to read its card unless it is empty or cooling", () => {
    expect(canSelect("ready")).toBe(true);
    expect(canSelect("noMana")).toBe(true);
    expect(canSelect("cooldown")).toBe(false);
    expect(canSelect("empty")).toBe(false);
  });

  it("selects the first slot you can select when a turn starts", () => {
    expect(firstSelectable(slots, 4)).toBe("ability1");
    const cooling = battleSlots(loadout({ ability1: 1, ability2: 1 }), "ashMage");
    expect(firstSelectable(cooling, 0)).toBe("ability3");
    const none = battleSlots(
      loadout({ ability1: 1, ability2: 1, ability3: 2, grimoire1: 1 }),
      "ashMage",
    );
    expect(firstSelectable(none, 10)).toBeNull();
  });

  it("explains in the tooltip why a slot cannot be cast now", () => {
    expect(slotTooltipOf(fireball, 10)?.rule).toBeUndefined();
    expect(slotTooltipOf(fireball, 10)?.title).toBe(fireball.spell?.name);
    expect(slotTooltipOf(slotOf(slots, "ability2"), 10)?.rule).toBe("Reîncărcare: 2 ture");
    expect(slotTooltipOf(lance, 3)?.rule).toBe("Ai nevoie de 4 mană, ai 3.");
    expect(slotTooltipOf(slotOf(slots, "improvisation"), 10)).toEqual({
      title: ro.battle.slots.improvisation,
      body: ro.battle.slots.emptyImprovisation,
    });
    expect(slotTooltipOf(slotOf(slots, "grimoire2"), 10)).toBeUndefined();
  });
});

describe("failures", () => {
  const slots = battleSlots(loadout({ ability2: 1 }), "ashMage");

  it("says how much mana you need and keeps the spell in its slot", () => {
    expect(needManaFailure(4, 3)).toEqual({
      kind: "mana",
      message: "Ai nevoie de 4 mană, ai 3.",
      note: "Vraja rămâne în slot.",
    });
    expect(refusalFailure("notEnoughMana", slotOf(slots, "grimoire1"), 2)).toEqual(
      needManaFailure(4, 2),
    );
    expect(refusalFailure("notEnoughMana", undefined, 2).message).toBe(
      ro.battle.refused.notEnoughMana,
    );
  });

  it("writes every refusal by hand, with the turns left of a cooling slot", () => {
    expect(refusalFailure("onCooldown", slotOf(slots, "ability2"), 10)).toEqual({
      kind: "rejection",
      message: "Revine în 1 tură.",
    });
    expect(refusalFailure("onCooldown", slotOf(slots, "ability1"), 10).message).toBe(
      ro.battle.refused.onCooldown,
    );
    for (const reason of [
      "emptySlot",
      "notChoosing",
      "alreadyChosen",
      "matchFinished",
      "improvisationNotAllowed",
      "duplicateSpellId",
    ] as const) {
      expect(refusalFailure(reason, undefined, 0)).toEqual({
        kind: "rejection",
        message: ro.battle.refused[reason],
      });
    }
  });
});

describe("keys", () => {
  const press = (key: string, extra: Partial<KeyInput> = {}): KeyInput => ({
    key,
    code: key === " " ? "Space" : "",
    repeat: false,
    modified: false,
    target: "other",
    ...extra,
  });

  it("reads 1–7 from the top row and the numpad, nothing else", () => {
    expect(hotkeyIndex("1", "Digit1")).toBe(0);
    expect(hotkeyIndex("7", "Numpad7")).toBe(6);
    // A layout where the top row types symbols still has the digit's code.
    expect(hotkeyIndex("&", "Digit1")).toBe(0);
    expect(hotkeyIndex("8", "Digit8")).toBeNull();
    expect(hotkeyIndex("0", "Digit0")).toBeNull();
    expect(hotkeyIndex("a", "KeyA")).toBeNull();
  });

  it("selects with 1–7, deselects with a second press or Esc", () => {
    expect(keyAction(press("4"), "ability1")).toEqual({ kind: "select", slot: "grimoire1" });
    expect(keyAction(press("1"), "ability1")).toEqual({ kind: "deselect" });
    expect(keyAction(press("Escape"), "ability1")).toEqual({ kind: "deselect" });
    expect(keyAction(press("Escape"), null)).toBeNull();
    expect(keyAction(press("7"), null)).toEqual({ kind: "select", slot: "improvisation" });
  });

  it("confirms with Space, except where a focused button has its own Space", () => {
    expect(keyAction(press(" "), "ability1")).toEqual({ kind: "confirm" });
    expect(keyAction(press(" ", { target: "selectedSlot" }), "ability1")).toEqual({
      kind: "confirm",
    });
    expect(keyAction(press(" ", { target: "slot" }), "ability1")).toBeNull();
    expect(keyAction(press(" ", { target: "button" }), "ability1")).toBeNull();
    expect(keyAction(press(" ", { repeat: true }), "ability1")).toBeNull();
  });

  it("does nothing while you write, with Ctrl, Alt or Meta, and has no key for Pas or Enter", () => {
    expect(keyAction(press("1", { target: "text" }), null)).toBeNull();
    expect(keyAction(press(" ", { target: "text" }), "ability1")).toBeNull();
    expect(keyAction(press("Escape", { target: "text" }), "ability1")).toBeNull();
    expect(keyAction(press("2", { modified: true }), null)).toBeNull();
    expect(keyAction(press("Enter"), "ability1")).toBeNull();
    expect(keyAction(press("p"), "ability1")).toBeNull();
  });
});

describe("fighterStatuses", () => {
  const calm: StatusSource = {
    classId: "ashMage",
    shield: 0,
    iceShield: false,
    burn: 0,
    pool: 0,
    slowed: false,
    pulse: false,
    pulseDamage: 0,
  };

  it("shows nothing on a fighter without statuses", () => {
    expect(fighterStatuses(calm)).toEqual([]);
  });

  it("shows every status of the public state, in the design system's order", () => {
    const statuses = fighterStatuses({
      ...calm,
      classId: "frostKnight",
      shield: 25,
      iceShield: true,
      burn: 2,
      pool: 3,
      slowed: true,
    });
    expect(statuses.map((status) => [status.kind, status.element, status.value])).toEqual([
      ["burn", "fire", 2],
      ["pool", "fire", 3],
      ["slow", "frost", 1],
      ["iceShield", "frost", 25],
    ]);
    expect(statuses[0]?.label).toBe(
      `Arsură, ${catalog.effects.burn.damagePerTurn} damage pe tură, încă 2 ture`,
    );
    expect(statuses[2]?.tooltip.body).toContain(
      `+${catalog.rules.manaRegenPerTurn - catalog.effects.slow.manaPenalty} mană`,
    );
  });

  it("puts a shield and a pending Puls in the fighter's own element", () => {
    const statuses = fighterStatuses({ ...calm, shield: 25, pulse: true, pulseDamage: 24 });
    expect(statuses.map((status) => [status.kind, status.element, status.value])).toEqual([
      ["shield", "fire", 25],
      ["pulse", "fire", 24],
    ]);
    expect(statuses[1]?.tooltip.body).toBe("24 damage la faza de atac a turei următoare.");
  });
});
