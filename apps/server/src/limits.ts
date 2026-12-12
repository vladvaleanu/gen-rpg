import { randomInt } from "node:crypto";

/**
 * Anti-abuse limits (docs/DESIGN.md, "Multiplayer" → "Reguli"): interpretations per player per
 * hour, messages per client, and the 5-letter room codes.
 */

/** At most 30 interpretations by the language model per player per hour; cached ones are free. */
export const INTERPRETATIONS_PER_HOUR = 30;
export const HOUR_MS = 60 * 60 * 1000;

/** Messages a client may send in a window; beyond that they are ignored. */
export const MESSAGES_PER_WINDOW = 20;
export const MESSAGE_WINDOW_MS = 5_000;

export interface RateLimiter {
  /** Counts one use for the key; false when the key is over its limit. */
  take(key: string): boolean;
}

/** A sliding window per key: `limit` uses in any `windowMs`. In memory, like the rooms. */
export function createRateLimiter(
  limit: number,
  windowMs: number,
  now: () => number = Date.now,
): RateLimiter {
  const uses = new Map<string, number[]>();
  return {
    take(key) {
      const time = now();
      const recent = (uses.get(key) ?? []).filter((at) => at > time - windowMs);
      if (recent.length >= limit) {
        uses.set(key, recent);
        return false;
      }
      recent.push(time);
      uses.set(key, recent);
      return true;
    },
  };
}

/** Room codes: 5 letters, without O and I, which read like 0 and 1. */
export const ROOM_CODE_LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
export const ROOM_CODE_LENGTH = 5;

export function createRoomCode(taken: (code: string) => boolean): string {
  for (;;) {
    let code = "";
    for (let i = 0; i < ROOM_CODE_LENGTH; i++) {
      code += ROOM_CODE_LETTERS[randomInt(ROOM_CODE_LETTERS.length)];
    }
    if (!taken(code)) return code;
  }
}
