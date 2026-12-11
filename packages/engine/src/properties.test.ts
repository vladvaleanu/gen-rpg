import {
  CLASS_IDS,
  CLASSES,
  type ClassId,
  catalog,
  defaultVisuals,
  type EffectId,
  validateSpell,
} from "@arena/runes";
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import type { MatchRecord, TurnInput } from "./actions";
import { EVENT_PHASES, EVENT_TYPES, type MatchEvent, matchEventSchema, PHASES } from "./events";
import { isBot } from "./fighters";
import { type Match, playTurn, replayMatch, startMatch } from "./match";
import { checkInput } from "./resolve";
import type { MatchSpell } from "./spells";
import { type MatchSetup, type MatchState, PLAYER_IDS, type PlayerId, SLOT_IDS } from "./state";

/**
 * Property tests: thousands of generated matches, with legal but arbitrary choices, must keep the
 * engine's invariants. The seed is fixed so CI always plays the same matches; on a failure,
 * fast-check prints the seed and the smallest match that breaks the property.
 */

const { rules } = catalog;
const SEED = 20261212;
const RUNS = 2000;
/** Thousands of matches take a few seconds, more under coverage. */
const TIMEOUT = 60_000;

/** Every valid spell of a class: its runes, without id or name. */
function validSpells(classId: ClassId): Omit<MatchSpell, "id" | "name" | "seed">[] {
  const { forms, effects, element } = CLASSES[classId];
  const subsets: EffectId[][] = [[]];
  for (const [i, first] of effects.entries()) {
    subsets.push([first]);
    for (const second of effects.slice(i + 1)) subsets.push([first, second]);
  }
  return forms.flatMap((form) =>
    subsets
      .filter((runes) => validateSpell(classId, [form, element, ...runes]).ok)
      .map((runes) => {
        const shape = { form, element, effects: runes };
        return { ...shape, visual: defaultVisuals(shape) };
      }),
  );
}

const SPELLS = Object.fromEntries(CLASS_IDS.map((id) => [id, validSpells(id)])) as Record<
  ClassId,
  ReturnType<typeof validSpells>
>;

const spellArb = (classId: ClassId) => fc.constantFrom(...SPELLS[classId]);

/** A player class with up to 3 Grimoire spells, or the test bot with none. */
const classFighterArb = fc.constantFrom(...CLASS_IDS).chain((classId) =>
  fc.record({
    classId: fc.constant(classId),
    grimoire: fc.array(spellArb(classId), { maxLength: 3 }).map((spells) =>
      spells.map((spell, index) => ({
        ...spell,
        id: `grimoire-${index}`,
        name: "Lance de jar",
        seed: `g${index}`,
      })),
    ),
  }),
);
const fighterArb = fc.oneof(
  { weight: 4, arbitrary: classFighterArb },
  {
    weight: 1,
    arbitrary: fc.constant<MatchSetup["players"]["p1"]>({ classId: "obsidianGolem", grimoire: [] }),
  },
);

/** A player's intent for a turn, turned into a legal input against the current state. */
interface Intent {
  readonly pick: number;
  readonly timedOut: boolean;
  /** Index into the class's valid spells, for a new improvisation. */
  readonly improvise: number | null;
}

const intentArb = fc.record({
  pick: fc.nat(),
  timedOut: fc.boolean(),
  improvise: fc.option(fc.nat(), { nil: null, freq: 4 }),
});

const matchArb = fc.record({
  seed: fc.string({ minLength: 1, maxLength: 12 }),
  p1: fighterArb,
  p2: fighterArb,
  script: fc.array(fc.tuple(intentArb, intentArb), {
    minLength: rules.turnLimit,
    maxLength: rules.turnLimit,
  }),
});

function legalInput(state: MatchState, player: PlayerId, intent: Intent): TurnInput {
  const fighter = state.fighters[player];
  const spells = isBot(fighter.classId) ? [] : SPELLS[fighter.classId];
  const improvisation =
    intent.improvise === null || spells.length === 0
      ? undefined
      : {
          ...(spells[intent.improvise % spells.length] as (typeof spells)[number]),
          id: `imp-${state.turn}`,
          name: "Jar rătăcitor",
          seed: `i${state.turn}`,
        };
  const options: TurnInput[] = [
    { improvisation, action: { kind: "pass", timedOut: intent.timedOut } },
  ];
  for (const slot of SLOT_IDS) {
    const input: TurnInput = { improvisation, action: { kind: "cast", slot } };
    if (checkInput(state, player, input) === null) options.push(input);
  }
  return options[intent.pick % options.length] as TurnInput;
}

type Sample = typeof matchArb extends fc.Arbitrary<infer T> ? T : never;

/** Plays the sample; states[i] is the state before turn i + 1, the last one the final state. */
function playWithStates(sample: Sample): { match: Match; states: MatchState[] } {
  const setup: MatchSetup = { seed: sample.seed, players: { p1: sample.p1, p2: sample.p2 } };
  let match = startMatch(setup);
  const states = [match.state];
  for (const [first, second] of sample.script) {
    if (match.state.result) break;
    match = playTurn(match, {
      p1: legalInput(match.state, "p1", first),
      p2: legalInput(match.state, "p2", second),
    });
    states.push(match.state);
  }
  return { match, states };
}

const play = (sample: Sample): Match => playWithStates(sample).match;

function sum(events: readonly MatchEvent[], pick: (event: MatchEvent) => number): number {
  return events.reduce((total, event) => total + pick(event), 0);
}

/** Checks every invariant of one turn, from the state before to the state after. */
function checkTurn(before: MatchState, after: MatchState, events: readonly MatchEvent[]): void {
  // Every event follows the contract, in phase order; the end comes last, once.
  for (const event of events) {
    expect(matchEventSchema.safeParse(event).success).toBe(true);
    expect(EVENT_PHASES[event.type] as readonly string[]).toContain(event.phase);
  }
  const phases = events.map((event) => PHASES.indexOf(event.phase));
  expect(phases).toEqual([...phases].sort((a, b) => a - b));
  const ends = events.filter((event) => event.type === "matchEnded");
  expect(ends.length).toBe(after.result ? 1 : 0);
  if (after.result) expect(events.at(-1)?.type).toBe("matchEnded");

  for (const player of PLAYER_IDS) {
    const was = before.fighters[player];
    const is = after.fighters[player];
    const mine = (event: MatchEvent) => ("player" in event && event.player === player ? 1 : 0);

    // HP stays within 0..max and never goes up; it drops by exactly the damage in the events.
    expect(is.hp).toBeGreaterThanOrEqual(0);
    expect(is.hp).toBeLessThanOrEqual(is.maxHp);
    expect(is.hp).toBeLessThanOrEqual(was.hp);
    const damage =
      sum(events, (e) => (e.type === "hit" && e.target === player ? e.damage : 0)) +
      sum(events, (e) => (e.type === "statusTick" && mine(e) ? e.damage : 0));
    expect(is.hp).toBe(Math.max(0, was.hp - damage));

    // Mana stays within 0..max; it moves by exactly what was paid and regenerated.
    expect(is.mana).toBeGreaterThanOrEqual(0);
    expect(is.mana).toBeLessThanOrEqual(rules.maxMana);
    const spent = sum(events, (e) => (e.type === "cast" && mine(e) ? e.manaSpent : 0));
    const gained = sum(events, (e) => (e.type === "manaRegen" && mine(e) ? e.amount : 0));
    expect(is.mana).toBe(was.mana - spent + gained);

    // Shields, effects and cooldowns are never negative or empty.
    if (is.shield) {
      expect(is.shield.value).toBeGreaterThan(0);
      expect(is.shield.turnsLeft).toBeGreaterThan(0);
    }
    for (const effect of [is.burn, is.pool]) {
      if (effect) expect(effect.turnsLeft).toBeGreaterThan(0);
    }
    expect(Object.values(is.cooldowns).every((turns) => turns >= 0)).toBe(true);
    expect(is.slowPenalty).toBeLessThanOrEqual(catalog.effects.slow.manaPenalty);

    // Favor stays within 0..5, and its sources add up the favor events.
    expect(is.favor).toBeGreaterThanOrEqual(0);
    expect(is.favor).toBeLessThanOrEqual(rules.maxFavor);
    const favor = events.filter((e) => e.type === "favor" && e.player === player);
    const changes = sum(favor, (e) => (e.type === "favor" ? e.change : 0));
    const totals = (state: MatchState) =>
      Object.values(state.fighters[player].favorSources).reduce((t, s) => t + s.total, 0);
    expect(totals(after) - totals(before)).toBe(changes);
  }
}

const params = { seed: SEED, numRuns: RUNS };

describe("engine invariants over generated matches", () => {
  it(
    "every turn keeps HP, mana, shields, cooldowns and favor in bounds and matches its events",
    () => {
      fc.assert(
        fc.property(matchArb, (sample) => {
          const { match, states } = playWithStates(sample);
          match.turns.forEach((turn, index) => {
            checkTurn(states[index] as MatchState, states[index + 1] as MatchState, turn.events);
          });
        }),
        params,
      );
    },
    TIMEOUT,
  );

  it(
    "every match ends by the turn limit, with a result that fits the final HP",
    () => {
      fc.assert(
        fc.property(matchArb, (sample) => {
          const { state } = play(sample);
          expect(state.result).not.toBeNull();
          const result = state.result as NonNullable<MatchState["result"]>;
          expect(result.turn).toBeLessThanOrEqual(rules.turnLimit);
          const { p1, p2 } = state.fighters;
          if (result.reason === "knockout") {
            expect(p1.hp === 0 || p2.hp === 0).toBe(true);
            const winner = p1.hp > 0 ? "p1" : p2.hp > 0 ? "p2" : null;
            expect(result.winner).toBe(winner);
          } else {
            expect(result.turn).toBe(rules.turnLimit);
            expect(p1.hp > 0 && p2.hp > 0).toBe(true);
          }
        }),
        params,
      );
    },
    TIMEOUT,
  );

  it(
    "the same log always gives the same match, also after being stored as JSON",
    () => {
      fc.assert(
        fc.property(matchArb, (sample) => {
          const match = play(sample);
          const stored = JSON.parse(JSON.stringify(match.record)) as MatchRecord;
          expect(replayMatch(stored)).toEqual(match);
        }),
        { ...params, numRuns: RUNS / 4 },
      );
    },
    TIMEOUT,
  );

  it("reach every event type and both ways of ending, so the properties cover every rule", () => {
    const types = new Set<string>();
    const endings = new Set<string>();
    for (const sample of fc.sample(matchArb, { seed: SEED, numRuns: 300 })) {
      const match = play(sample);
      for (const turn of match.turns) for (const event of turn.events) types.add(event.type);
      endings.add(`${match.state.result?.reason}:${match.state.result?.winner ?? "draw"}`);
    }
    expect([...types].sort()).toEqual([...EVENT_TYPES].sort());
    expect(endings).toContain("knockout:p1");
    expect(endings).toContain("knockout:p2");
    expect(endings).toContain("turnLimit:p1");
    expect(endings).toContain("turnLimit:p2");
  });
});
