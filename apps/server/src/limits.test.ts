import { describe, expect, it } from "vitest";
import { createRateLimiter, createRoomCode, ROOM_CODE_LENGTH, ROOM_CODE_LETTERS } from "./limits";

describe("createRateLimiter", () => {
  it("allows the limit in any window, per key", () => {
    let time = 0;
    const limiter = createRateLimiter(2, 1_000, () => time);
    expect([limiter.take("a"), limiter.take("a"), limiter.take("a")]).toEqual([true, true, false]);
    expect(limiter.take("b")).toBe(true);
    time = 999;
    expect(limiter.take("a")).toBe(false);
    time = 1_001;
    expect(limiter.take("a")).toBe(true);
  });
});

describe("createRoomCode", () => {
  it("makes 5 letters without O and I, and never a code in use", () => {
    expect(ROOM_CODE_LETTERS).not.toMatch(/[OI0-9]/);
    for (let i = 0; i < 200; i++) {
      const code = createRoomCode(() => false);
      expect(code).toHaveLength(ROOM_CODE_LENGTH);
      expect(code).toMatch(/^[A-HJ-NP-Z]{5}$/);
    }
    const taken = new Set<string>();
    let calls = 0;
    const code = createRoomCode((candidate) => {
      calls += 1;
      if (calls < 3) {
        taken.add(candidate);
        return true;
      }
      return taken.has(candidate);
    });
    expect(calls).toBeGreaterThanOrEqual(3);
    expect(taken.has(code)).toBe(false);
  });
});
