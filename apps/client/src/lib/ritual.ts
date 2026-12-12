import { motion } from "../theme/tokens";

/**
 * The ritual's clock (docs/screens/06-ritual.md, "Stări"): the ink runs for `inkMs` before any
 * rune settles; the runes then settle one by one while the name writes itself and the balance
 * fills; and the whole ritual never ends before `ritual.min`, even when the answer comes from the
 * cache. Times are in ms since the incantation left.
 */

/** When the runes may start settling, for an answer that came at `answeredAt`. */
export function settleAt(answeredAt: number): number {
  return Math.max(answeredAt, motion.inkMs);
}

/** How long the settling takes: every rune after the one before it, the name, the balance. */
export function settleMs(runeCount: number, nameLength: number): number {
  return Math.max(
    (runeCount + 1) * motion.runePlacementStaggerMs,
    nameLength * motion.ui.nameLetterMs,
    motion.ui.balanceFillMs,
  );
}

/** When the card is ready, for runes that started settling at `settlingFrom`. */
export function readyAt(settlingFrom: number, runeCount: number, nameLength: number): number {
  return Math.max(settlingFrom + settleMs(runeCount, nameLength), motion.ritual.min);
}
