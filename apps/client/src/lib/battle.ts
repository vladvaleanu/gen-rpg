import { CLASSES, type ClassId, catalog, type ElementId } from "@arena/runes";
import { ro } from "../copy/ro";
import type { ChoiceRefusal, FighterView, Loadout, MatchSpellView } from "./game.svelte";
import {
  abilityView,
  type SpellView,
  type StatusView,
  slotTooltip,
  spellView,
  statusView,
  type TooltipContent,
} from "./view";

/**
 * The battle HUD's rules of display (docs/screens/05-lupta.md): what each slot shows and whether
 * it can be selected or cast, what the keys do, which failure to show and which statuses sit on a
 * plate. Pure: the screen gives it the server's data (public state, `loadout`, `choice.refused`)
 * and draws the answer. Nothing here decides a turn; the server checks every choice again.
 */

/** The 7 slots in key order (@arena/engine, SLOT_IDS): 3 abilities, 3 Grimoire spells, 1 improvisation. */
export const SLOT_IDS = [
  "ability1",
  "ability2",
  "ability3",
  "grimoire1",
  "grimoire2",
  "grimoire3",
  "improvisation",
] as const;
export type SlotId = (typeof SLOT_IDS)[number];

export type SlotType = "ability" | "grimoire" | "improvisation";

/** The slot groups of the bottom bar, with their labels. */
export const SLOT_GROUPS: readonly { readonly type: SlotType; readonly label: string }[] = [
  { type: "ability", label: ro.battle.slots.abilities },
  { type: "grimoire", label: ro.battle.slots.grimoire },
  { type: "improvisation", label: ro.battle.slots.improvisation },
];

export function slotType(slot: SlotId): SlotType {
  if (slot.startsWith("ability")) return "ability";
  return slot === "improvisation" ? "improvisation" : "grimoire";
}

export interface BattleSlot {
  readonly id: SlotId;
  readonly type: SlotType;
  /** 1–7. */
  readonly hotkey: number;
  readonly spell: SpellView | null;
  /** Turns before it can be cast again; 0 = ready. */
  readonly cooldown: number;
}

function viewOf(spell: MatchSpellView): SpellView {
  const { name, form, element, effects } = spell;
  return spellView({ name, form, element, effects });
}

/**
 * Your 7 slots, from the server's `loadout`. Before it arrives: the class abilities, the other
 * slots empty.
 */
export function battleSlots(loadout: Loadout | null, classId: ClassId): BattleSlot[] {
  return SLOT_IDS.map((id, index) => {
    const entry = loadout?.slots.find((slot) => slot.slot === id);
    const ability = index < 3 ? abilityView(classId, index as 0 | 1 | 2) : null;
    const spell = entry ? (entry.spell ? viewOf(entry.spell) : null) : ability;
    return { id, type: slotType(id), hotkey: index + 1, spell, cooldown: entry?.cooldown ?? 0 };
  });
}

/** empty: nothing to cast; cooldown: not this turn; noMana: selectable, not castable; ready. */
export type SlotCondition = "empty" | "cooldown" | "noMana" | "ready";

export function slotCondition(slot: BattleSlot, mana: number): SlotCondition {
  if (!slot.spell) return "empty";
  if (slot.cooldown > 0) return "cooldown";
  return mana < slot.spell.mana ? "noMana" : "ready";
}

/**
 * A slot you can select to read its card: ready, or short of mana (docs/design-system/components.md,
 * AbilitySlot). Empty and cooling slots cannot be selected.
 */
export function canSelect(condition: SlotCondition): boolean {
  return condition === "ready" || condition === "noMana";
}

/** The slot selected when a turn starts: the first one you can select, in key order. */
export function firstSelectable(slots: readonly BattleSlot[], mana: number): SlotId | null {
  return slots.find((slot) => canSelect(slotCondition(slot, mana)))?.id ?? null;
}

/** The slot's tooltip: the spell, and why it cannot be cast now; the empty improvisation invites. */
export function slotTooltipOf(slot: BattleSlot, mana: number): TooltipContent | undefined {
  if (!slot.spell) {
    return slot.type === "improvisation"
      ? { title: ro.battle.slots.improvisation, body: ro.battle.slots.emptyImprovisation }
      : undefined;
  }
  const tooltip = slotTooltip(slot.spell);
  const condition = slotCondition(slot, mana);
  if (condition === "cooldown")
    return { ...tooltip, rule: ro.battle.slots.cooldown(slot.cooldown) };
  if (condition === "noMana")
    return { ...tooltip, rule: ro.failures.needMana(slot.spell.mana, mana) };
  return tooltip;
}

/** One pattern for every failure (FailureMessage): the mana kind draws its numbers in `mana`. */
export interface FailureView {
  readonly kind: "mana" | "rejection";
  readonly message: string;
  readonly note?: string;
}

export function needManaFailure(need: number, have: number): FailureView {
  return {
    kind: "mana",
    message: ro.failures.needMana(need, have),
    note: ro.failures.needManaNote,
  };
}

/** The hand-written reason of a `choice.refused`, with the numbers of the slot you chose. */
export function refusalFailure(
  reason: ChoiceRefusal,
  slot: BattleSlot | undefined,
  mana: number,
): FailureView {
  if (reason === "notEnoughMana") {
    return slot?.spell
      ? needManaFailure(slot.spell.mana, mana)
      : { kind: "mana", message: ro.battle.refused.notEnoughMana, note: ro.failures.needManaNote };
  }
  if (reason === "onCooldown" && slot && slot.cooldown > 0) {
    return { kind: "rejection", message: ro.battle.slots.onCooldown(slot.cooldown) };
  }
  return { kind: "rejection", message: ro.battle.refused[reason] };
}

/** Where a key was pressed: in a text field, on a slot (selected or not), on another button. */
export type KeyTarget = "text" | "slot" | "selectedSlot" | "button" | "other";

export type KeyAction =
  | { readonly kind: "select"; readonly slot: SlotId }
  | { readonly kind: "deselect" }
  | { readonly kind: "confirm" };

export interface KeyInput {
  readonly key: string;
  readonly code: string;
  readonly repeat: boolean;
  /** Ctrl, Alt or Meta: shortcuts of the browser, never the game's. */
  readonly modified: boolean;
  readonly target: KeyTarget;
}

/** Keys 1–7, from the top row or the numpad, as a slot index 0–6. */
export function hotkeyIndex(key: string, code: string): number | null {
  const digit = /^[1-7]$/.test(key) ? key : /^(?:Digit|Numpad)([1-7])$/.exec(code)?.[1];
  return digit === undefined ? null : Number(digit) - 1;
}

/**
 * The game's keys (docs/screens/05-lupta.md, "Interacțiuni și tastatură"): 1–7 select a slot and
 * a second press deselects it; Esc deselects; Space confirms the selected slot. A focused button
 * keeps its own Space (a slot selects itself first; Pas and „Aruncă” act). No key acts while you
 * write, and Pas has no key.
 */
export function keyAction(input: KeyInput, selected: SlotId | null): KeyAction | null {
  if (input.modified || input.target === "text") return null;
  const index = hotkeyIndex(input.key, input.code);
  if (index !== null) {
    const slot = SLOT_IDS[index] as SlotId;
    return slot === selected ? { kind: "deselect" } : { kind: "select", slot };
  }
  if (input.key === "Escape") return selected === null ? null : { kind: "deselect" };
  if (input.key === " " || input.code === "Space") {
    if (input.repeat || input.target === "slot" || input.target === "button") return null;
    return { kind: "confirm" };
  }
  return null;
}

/** What a plate needs to show its statuses, all from the public state. */
export type StatusSource = Pick<
  FighterView,
  "classId" | "shield" | "iceShield" | "burn" | "pool" | "slowed" | "pulse" | "pulseDamage"
>;

/**
 * The statuses on a fighter (docs/design-system/components.md, StatusChip), in the order of the
 * design system: burn, pool, slow, shield, pending Puls. Burn and pool are fire, slow is frost;
 * a shield and a Puls take the element of their own fighter, an ice shield is frost.
 */
export function fighterStatuses(fighter: StatusSource): StatusView[] {
  const own: ElementId = CLASSES[fighter.classId as ClassId]?.element ?? "fire";
  const { burn, pool, slow } = catalog.effects;
  const regen = catalog.rules.manaRegenPerTurn;
  const statuses: StatusView[] = [];
  if (fighter.burn > 0) {
    statuses.push(
      statusView({
        kind: "burn",
        element: "fire",
        damage: burn.damagePerTurn,
        turnsLeft: fighter.burn,
      }),
    );
  }
  if (fighter.pool > 0) {
    statuses.push(
      statusView({
        kind: "pool",
        element: "fire",
        damage: pool.damagePerTurn,
        turnsLeft: fighter.pool,
      }),
    );
  }
  if (fighter.slowed) {
    statuses.push(
      statusView({
        kind: "slow",
        element: "frost",
        turnsLeft: 1,
        gain: regen - slow.manaPenalty,
        usual: regen,
      }),
    );
  }
  if (fighter.shield > 0) {
    statuses.push(
      fighter.iceShield
        ? statusView({ kind: "iceShield", element: "frost", absorb: fighter.shield })
        : statusView({ kind: "shield", element: own, absorb: fighter.shield }),
    );
  }
  if (fighter.pulse && fighter.pulseDamage > 0) {
    statuses.push(statusView({ kind: "pulse", element: own, damage: fighter.pulseDamage }));
  }
  return statuses;
}
