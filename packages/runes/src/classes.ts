import {
  type BotId,
  type ClassId,
  catalog,
  type EffectId,
  type ElementId,
  type FormId,
} from "./catalog";

/**
 * Class structure: element, allowed runes and base abilities (docs/DESIGN.md, "Clase").
 * Numbers (HP) live in the catalog.
 */

export interface BaseAbility {
  readonly id: string;
  /** Hand-written name shown in the HUD. */
  readonly name: string;
  readonly form: FormId;
  readonly effects: readonly EffectId[];
}

export interface ClassDefinition {
  readonly id: ClassId;
  readonly label: string;
  /** One line for the class card. */
  readonly tagline: string;
  readonly element: ElementId;
  readonly forms: readonly FormId[];
  readonly effects: readonly EffectId[];
  readonly baseAbilities: readonly [BaseAbility, BaseAbility, BaseAbility];
}

export const CLASSES: Readonly<Record<ClassId, ClassDefinition>> = {
  ashMage: {
    id: "ashMage",
    label: "Mag de Cenușă",
    tagline: "Lovește tare și arde în timp.",
    element: "fire",
    forms: ["projectile", "wave", "pulse", "orbit"],
    effects: ["explosion", "burn", "pool", "volley", "shield", "dodge"],
    baseAbilities: [
      { id: "fireball", name: "Minge de foc", form: "projectile", effects: [] },
      { id: "ashShield", name: "Scut de cenușă", form: "orbit", effects: ["shield"] },
      { id: "slowFlame", name: "Flacără lentă", form: "pulse", effects: [] },
    ],
  },
  frostKnight: {
    id: "frostKnight",
    label: "Cavaler de Ger",
    tagline: "Îndură, încetinește și trece prin scuturi.",
    element: "frost",
    forms: ["projectile", "wave", "orbit"],
    effects: ["slow", "shield", "pierce", "volley", "dodge"],
    baseAbilities: [
      { id: "frostStrike", name: "Lovitură de gheață", form: "projectile", effects: [] },
      { id: "rimeWall", name: "Zid de brumă", form: "orbit", effects: ["shield"] },
      { id: "coldBlade", name: "Lamă rece", form: "wave", effects: ["pierce"] },
    ],
  },
};

export function getClass(id: ClassId): ClassDefinition {
  return CLASSES[id];
}

export function classHp(id: ClassId): number {
  return catalog.classStats[id].hp;
}

/** The runes of a base ability: its form, the class element and its effects. */
export function abilityRunes(
  classId: ClassId,
  ability: BaseAbility,
): { form: FormId; element: ElementId; effects: readonly EffectId[] } {
  return { form: ability.form, element: CLASSES[classId].element, effects: ability.effects };
}

/**
 * A test bot: fixed abilities, no Grimoire, no improvisation. Development only (docs/DESIGN.md,
 * "Clase"). Its HP lives in the catalog, like the classes'.
 */
export interface BotDefinition {
  readonly id: BotId;
  readonly label: string;
  readonly element: ElementId;
  readonly baseAbilities: readonly [BaseAbility, BaseAbility, BaseAbility];
}

export const BOTS: Readonly<Record<BotId, BotDefinition>> = {
  obsidianGolem: {
    id: "obsidianGolem",
    label: "Golem de Obsidian",
    element: "fire",
    baseAbilities: [
      { id: "obsidianFist", name: "Pumn de obsidian", form: "projectile", effects: [] },
      { id: "stoneSkin", name: "Piele de piatră", form: "orbit", effects: ["shield"] },
      { id: "quake", name: "Cutremur de piatră", form: "pulse", effects: ["explosion"] },
    ],
  },
};

export function botHp(id: BotId): number {
  return catalog.botStats[id].hp;
}
