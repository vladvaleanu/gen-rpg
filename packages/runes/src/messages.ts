import type { ClassId } from "./catalog";
import type { RejectionCategory } from "./schemas";

/**
 * Hand-written rejection messages (docs/DESIGN.md, "Eșecuri" → "Categorii de respingere").
 * The interpreter only picks the category; the text always comes from here.
 */
export const REJECTION_MESSAGES: Readonly<
  Record<RejectionCategory, Readonly<Record<ClassId, string>>>
> = {
  healing: {
    ashMage: "Focul nu știe să vindece. Încearcă un scut de cenușă.",
    frostKnight: "Gerul nu vindecă. Încearcă un zid de brumă.",
  },
  foreign_element: {
    ashMage: "Grimoarul tău vorbește doar limba focului.",
    frostKnight: "Grimoarul tău vorbește doar limba gerului.",
  },
  control: {
    ashMage: "Focul nu poate ține pe nimeni pe loc.",
    frostKnight: "Gerul nu oprește pe nimeni de tot. Încearcă să-l încetinești.",
  },
  summon: {
    ashMage: "În arenă nu intră alți luptători.",
    frostKnight: "În arenă nu intră alți luptători.",
  },
  no_spell: {
    ashMage: "Grimoarul nu vede o vrajă aici. Spune ce arunci și cum lovește.",
    frostKnight: "Grimoarul nu vede o vrajă aici. Spune ce arunci și cum lovește.",
  },
  moderation: {
    ashMage: "Grimoarul refuză aceste cuvinte.",
    frostKnight: "Grimoarul refuză aceste cuvinte.",
  },
};

export function rejectionMessage(category: RejectionCategory, classId: ClassId): string {
  return REJECTION_MESSAGES[category][classId];
}
