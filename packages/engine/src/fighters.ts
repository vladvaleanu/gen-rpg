import {
  type BaseAbility,
  BOT_IDS,
  BOTS,
  type BotId,
  botHp,
  CLASS_IDS,
  CLASSES,
  type ClassId,
  classHp,
  type ElementId,
} from "@arena/runes";
import { z } from "zod";

/**
 * Who can fight: a player class or a test bot (docs/DESIGN.md, "Clase"). A bot has only its
 * fixed abilities: no Grimoire, no improvisation.
 */
export type FighterClass = ClassId | BotId;
export const FIGHTER_CLASSES = [...CLASS_IDS, ...BOT_IDS] as const;
export const fighterClassSchema = z.enum(FIGHTER_CLASSES);

export function isBot(id: FighterClass): id is BotId {
  return (BOT_IDS as readonly string[]).includes(id);
}

export function fighterHp(id: FighterClass): number {
  return isBot(id) ? botHp(id) : classHp(id);
}

export function fighterKit(id: FighterClass): {
  readonly element: ElementId;
  readonly baseAbilities: readonly [BaseAbility, BaseAbility, BaseAbility];
} {
  return isBot(id) ? BOTS[id] : CLASSES[id];
}
