import { isSpellAllowed, STRATEGY_IDS } from "@arena/engine";
import { describe, expect, it } from "vitest";
import { DEFAULT_CONFIG, type SimConfig } from "./config";
import {
  type DuelOutcome,
  duelStats,
  onTarget,
  playDuels,
  sampleGrimoires,
  spellImpact,
} from "./duels";
import { duelSection, renderReport, targetMisses } from "./report";

const SMALL: SimConfig = { ...DEFAULT_CONFIG, duelGrimoires: 2 };

function outcome(winner: DuelOutcome["winner"], turns: number, byTurnLimit = false): DuelOutcome {
  return {
    mage: "aggressive",
    knight: "mixed",
    winner,
    turns,
    byTurnLimit,
    grimoires: { ashMage: ["Proiectil + Foc"], frostKnight: ["Val + Ger"] },
    spells: { ashMage: { "Minge de foc": { casts: 2, damage: 30 } }, frostKnight: {} },
  };
}

describe("sampleGrimoires", () => {
  it("samples Grimoires of 3 different spells the class can cast, the same each time", () => {
    for (const classId of ["ashMage", "frostKnight"] as const) {
      const grimoires = sampleGrimoires(classId, 5, "seed");
      expect(grimoires).toHaveLength(5);
      for (const grimoire of grimoires) {
        expect(new Set(grimoire.map((spell) => spell.name)).size).toBe(3);
        for (const spell of grimoire) expect(isSpellAllowed(classId, spell)).toBe(true);
      }
      expect(sampleGrimoires(classId, 5, "seed")).toEqual(grimoires);
      expect(sampleGrimoires(classId, 5, "other")).not.toEqual(grimoires);
    }
  });
});

describe("playDuels", () => {
  it("plays every pair of Grimoires with every pair of strategies, deterministically", () => {
    const outcomes = playDuels(SMALL);
    expect(outcomes).toHaveLength(2 * 2 * STRATEGY_IDS.length ** 2);
    expect(playDuels(SMALL)).toEqual(outcomes);
    for (const o of outcomes) {
      expect(o.turns).toBeGreaterThan(0);
      expect(o.turns).toBeLessThanOrEqual(12);
      expect(o.grimoires.ashMage).toHaveLength(3);
      const casts = Object.values(o.spells.ashMage).reduce((sum, use) => sum + use.casts, 0);
      expect(casts).toBeGreaterThan(0);
    }
  });
});

describe("duelStats and the targets", () => {
  const outcomes = [
    outcome("ashMage", 6),
    outcome("frostKnight", 6),
    outcome(null, 12, true),
    outcome("ashMage", 4),
  ];

  it("counts wins, draws, the score with a draw as half, and the length", () => {
    const stats = duelStats(outcomes, DEFAULT_CONFIG);
    expect(stats.matches).toBe(4);
    expect(stats.wins).toEqual({ ashMage: 0.5, frostKnight: 0.25 });
    expect(stats.draws).toBe(0.25);
    expect(stats.score).toEqual({ ashMage: 0.625, frostKnight: 0.375 });
    expect(stats.averageTurns).toBe(7);
    expect(stats.withinTarget).toBe(0.5);
    expect(stats.byTurnLimit).toBe(0.25);
    expect(duelStats([], DEFAULT_CONFIG).averageTurns).toBe(0);
  });

  it("checks the score of each class and the average length", () => {
    const even = [outcome("ashMage", 6), outcome("frostKnight", 6)];
    expect(onTarget(duelStats(even, DEFAULT_CONFIG), DEFAULT_CONFIG)).toBe(true);
    expect(targetMisses(duelStats(even, DEFAULT_CONFIG), DEFAULT_CONFIG)).toEqual([]);
    const misses = targetMisses(duelStats(outcomes, DEFAULT_CONFIG), DEFAULT_CONFIG);
    expect(misses).toHaveLength(2);
    const long = [outcome("ashMage", 10), outcome("frostKnight", 10)];
    expect(onTarget(duelStats(long, DEFAULT_CONFIG), DEFAULT_CONFIG)).toBe(false);
    expect(targetMisses(duelStats(long, DEFAULT_CONFIG), DEFAULT_CONFIG)[0]).toContain("10,0 ture");
  });

  it("measures the win share of each Grimoire spell", () => {
    const impact = spellImpact(outcomes);
    expect(impact.find((i) => i.classId === "ashMage")).toEqual({
      classId: "ashMage",
      label: "Proiectil + Foc",
      matches: 4,
      winRate: 0.5,
    });
  });
});

describe("the duels section of the report", () => {
  it("says whether the duels are on target and lists every pair of strategies", () => {
    const section = duelSection(playDuels(SMALL), SMALL);
    expect(section).toContain("## Dueluri");
    expect(section).toMatch(/\*\*(În țintă\.|În afara țintei:)/);
    expect(section).toContain("| **Total** |");
    expect(section.match(/^\| (agresivă|defensivă|mixtă) \//gm)).toHaveLength(9);
    expect(section).toContain("### Vrăjile aruncate (Mag de Cenușă)");
    const even = duelSection([outcome("ashMage", 6), outcome("frostKnight", 6)], SMALL);
    expect(even).toContain("**În țintă.**");
  });

  it("is left out when there are no duels", () => {
    expect(renderReport([], DEFAULT_CONFIG)).not.toContain("## Dueluri");
  });
});
