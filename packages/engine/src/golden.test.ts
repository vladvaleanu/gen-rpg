import { defaultVisuals, type EffectId, type ElementId, type FormId } from "@arena/runes";
import { describe, expect, it } from "vitest";
import type { MatchRecord, TurnInput } from "./actions";
import { type Match, replayMatch, TIMED_OUT } from "./match";
import type { MatchSpell } from "./spells";
import { PLAYER_IDS, type SlotId } from "./state";

/**
 * Golden tests: scripted matches played from start to end. The expected events live in
 * `__golden__/<match>.json`. Same log, same events: any change in the rules or the catalog shows up
 * here as a diff. After a deliberate change, update them with `pnpm test -u` and review the diff.
 */

function spell(
  id: string,
  name: string,
  element: ElementId,
  form: FormId,
  effects: EffectId[] = [],
): MatchSpell {
  const shape = { form, element, effects };
  return { id, name, ...shape, visual: defaultVisuals(shape), seed: `seed-${id}` };
}

const MAGE = {
  burningLance: spell("lance-arzatoare", "Lance arzătoare", "fire", "projectile", ["burn"]),
  lavaSphere: spell("sfera-de-lava", "Sferă de lavă", "fire", "projectile", ["explosion", "pool"]),
  wanderingEmber: spell("jar-ratacitor", "Jar rătăcitor", "fire", "projectile", ["dodge"]),
  pizza: spell("pizza-in-flacari", "Pizza în flăcări", "fire", "projectile"),
  emberWave: spell("val-de-jar", "Val de jar", "fire", "wave", ["volley"]),
};
const KNIGHT = {
  rimeFang: spell("colt-de-bruma", "Colț de brumă", "frost", "projectile", ["slow"]),
  iceThorn: spell("spin-de-gheata", "Spin de gheață", "frost", "projectile", ["volley"]),
  fogWall: spell("zid-de-ceata", "Zid de ceață", "frost", "orbit", ["dodge"]),
  frozenLance: spell("lance-inghetata", "Lance înghețată", "frost", "projectile", ["pierce"]),
};

const mage = {
  classId: "ashMage" as const,
  grimoire: [MAGE.burningLance, MAGE.lavaSphere, MAGE.wanderingEmber],
};
const knight = {
  classId: "frostKnight" as const,
  grimoire: [KNIGHT.rimeFang, KNIGHT.iceThorn, KNIGHT.fogWall],
};

type Choice = SlotId | "pass" | "timeout" | { improvise: MatchSpell };

function input(choice: Choice): TurnInput {
  if (choice === "pass") return { action: { kind: "pass", timedOut: false } };
  if (choice === "timeout") return TIMED_OUT;
  if (typeof choice === "object") {
    return { improvisation: choice.improvise, action: { kind: "cast", slot: "improvisation" } };
  }
  return { action: { kind: "cast", slot: choice } };
}

function record(
  seed: string,
  players: MatchRecord["setup"]["players"],
  script: [Choice, Choice][],
): MatchRecord {
  return {
    setup: { seed, players },
    turns: script.map(([p1, p2]) => ({ p1: input(p1), p2: input(p2) })),
  };
}

const imp = (spell: MatchSpell) => ({ improvise: spell });

interface Golden {
  readonly record: MatchRecord;
  readonly expected: { winner: "p1" | "p2" | null; reason: "knockout" | "turnLimit"; turn: number };
  /** Event types the script is meant to show. */
  readonly shows: readonly string[];
}

const GOLDEN: Record<string, Golden> = {
  // Mage against Knight, all the interactions, a knockout in turn 8 with the Knight at 1 HP.
  "duel-mag-cavaler": {
    record: record("duel-mag-cavaler", { p1: mage, p2: knight }, [
      ["ability3", "ability2"],
      ["grimoire1", "grimoire3"],
      ["grimoire2", "grimoire1"],
      [imp(MAGE.pizza), imp(KNIGHT.frozenLance)],
      ["ability2", "ability2"],
      ["grimoire1", "ability1"],
      ["ability3", "grimoire2"],
      ["ability1", "improvisation"],
    ]),
    expected: { winner: "p2", reason: "knockout", turn: 8 },
    shows: ["pulsePending", "dodged", "slowApplied", "shieldEnded", "statusApplied", "statusTick"],
  },
  // A careful match: automatic passes, an extinguished burn, a Val against a shield, a
  // Străpungere through one, a third cast, and the end after turn 12 by share of HP.
  "limita-de-ture": {
    record: record("limita-de-ture", { p1: mage, p2: knight }, [
      ["grimoire1", "timeout"],
      ["pass", "ability2"],
      [imp(MAGE.emberWave), "pass"],
      ["ability2", imp(KNIGHT.frozenLance)],
      ["ability1", "timeout"],
      ["pass", "ability1"],
      ["ability1", "ability2"],
      ["grimoire1", "timeout"],
      ["pass", "grimoire1"],
      ["pass", "pass"],
      ["ability1", "pass"],
      ["pass", "pass"],
    ]),
    expected: { winner: "p1", reason: "turnLimit", turn: 12 },
    shows: ["statusEnded", "shieldApplied", "favor"],
  },
  // Two Mages playing the same spells: both fall in the same turn, a draw.
  "oglinda-egal": {
    record: record("oglinda-egal", { p1: mage, p2: mage }, [
      ["grimoire2", "grimoire2"],
      ["ability1", "ability1"],
      ["grimoire1", "grimoire1"],
      [imp(MAGE.pizza), imp(MAGE.pizza)],
    ]),
    expected: { winner: null, reason: "knockout", turn: 4 },
    shows: ["matchEnded"],
  },
};

function summary(match: Match) {
  return {
    result: match.state.result,
    fighters: Object.fromEntries(
      PLAYER_IDS.map((player) => {
        const { hp, mana, favor, favorSources } = match.state.fighters[player];
        return [player, { hp, mana, favor, favorSources }];
      }),
    ),
    turns: match.turns,
  };
}

describe("golden matches", () => {
  for (const [name, golden] of Object.entries(GOLDEN)) {
    it(`${name} plays exactly as recorded`, async () => {
      const match = replayMatch(golden.record);
      expect(match.state.result).toEqual(golden.expected);
      const types = new Set(match.turns.flatMap((turn) => turn.events.map((event) => event.type)));
      for (const type of golden.shows) expect(types, type).toContain(type);
      await expect(`${JSON.stringify(summary(match), null, 2)}\n`).toMatchFileSnapshot(
        `./__golden__/${name}.json`,
      );
    });
  }

  it("the log survives being stored as JSON", () => {
    for (const golden of Object.values(GOLDEN)) {
      const stored = JSON.parse(JSON.stringify(golden.record)) as MatchRecord;
      expect(replayMatch(stored)).toEqual(replayMatch(golden.record));
    }
  });
});
