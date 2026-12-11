import {
  catalog,
  classHp,
  defaultVisuals,
  type EffectId,
  type ElementId,
  type FormId,
  resolveStats,
} from "@arena/runes";
import { describe, expect, it } from "vitest";
import type { TurnInput } from "./actions";
import { type EventType, type MatchEvent, type MatchEventOf, matchEventSchema } from "./events";
import { checkInput, InvalidInputError, resolveTurn, type TurnResolution } from "./resolve";
import type { MatchSpell } from "./spells";
import {
  createMatch,
  type FighterState,
  type MatchState,
  type PlayerId,
  type SlotId,
} from "./state";

const { rules, forms, effects } = catalog;

function spell(id: string, element: ElementId, form: FormId, runes: EffectId[] = []): MatchSpell {
  const shape = { form, element, effects: runes };
  return { id, name: "Lance de jar", ...shape, visual: defaultVisuals(shape), seed: id };
}

const MAGE = {
  burnBolt: spell("burnBolt", "fire", "projectile", ["burn"]),
  lava: spell("lava", "fire", "projectile", ["explosion", "pool"]),
  searingWave: spell("searingWave", "fire", "wave"),
  mist: spell("mist", "fire", "projectile", ["dodge"]),
  spark: spell("spark", "fire", "projectile"),
};
const KNIGHT = {
  numb: spell("numb", "frost", "projectile", ["slow"]),
  hail: spell("hail", "frost", "projectile", ["volley"]),
  evade: spell("evade", "frost", "projectile", ["dodge"]),
};

/** Mage (p1): fireball, ashShield, slowFlame | burnBolt, lava, searingWave. */
/** Knight (p2): frostStrike, rimeWall, coldBlade | numb, hail, evade. */
function start(): MatchState {
  return createMatch({
    seed: "test",
    players: {
      p1: { classId: "ashMage", grimoire: [MAGE.burnBolt, MAGE.lava, MAGE.searingWave] },
      p2: { classId: "frostKnight", grimoire: [KNIGHT.numb, KNIGHT.hail, KNIGHT.evade] },
    },
  });
}

type Choice = SlotId | "pass" | { improvise: MatchSpell; cast?: boolean };

function input(choice: Choice): TurnInput {
  if (choice === "pass") return { action: { kind: "pass", timedOut: false } };
  if (typeof choice === "object") {
    return {
      improvisation: choice.improvise,
      action:
        choice.cast === false
          ? { kind: "pass", timedOut: false }
          : { kind: "cast", slot: "improvisation" },
    };
  }
  return { action: { kind: "cast", slot: choice } };
}

/** Resolves a turn and checks every event against the contract. */
function play(state: MatchState, p1: Choice, p2: Choice): TurnResolution {
  const result = resolveTurn(state, { p1: input(p1), p2: input(p2) });
  for (const event of result.events) expect(matchEventSchema.parse(event)).toEqual(event);
  return result;
}

function only<T extends EventType>(events: readonly MatchEvent[], type: T): MatchEventOf<T>[] {
  return events.filter((event): event is MatchEventOf<T> => event.type === type);
}

function types(events: readonly MatchEvent[]): string[] {
  return events.map((event) => event.type);
}

function withFighter(
  state: MatchState,
  player: PlayerId,
  patch: Partial<FighterState>,
): MatchState {
  return {
    ...state,
    fighters: { ...state.fighters, [player]: { ...state.fighters[player], ...patch } },
  };
}

const mageHp = classHp("ashMage");
const knightHp = classHp("frostKnight");
const ASH_SHIELD = forms.orbit.selfShield + effects.shield.absorb;

describe("reveal", () => {
  it("shows both choices first and takes the mana", () => {
    const { events, state } = play(start(), "ability1", "pass");
    expect(events[0]).toMatchObject({
      type: "cast",
      phase: "reveal",
      player: "p1",
      slot: "ability1",
      manaSpent: 2,
      manaAfter: rules.startingMana - 2,
    });
    expect(events[1]).toEqual({ type: "pass", phase: "reveal", player: "p2", timedOut: false });
    expect(state.fighters.p1.casts).toEqual({ fireball: 1 });
  });

  it("marks an automatic pass", () => {
    const { events } = resolveTurn(start(), {
      p1: { action: { kind: "pass", timedOut: true } },
      p2: { action: { kind: "pass", timedOut: false } },
    });
    expect(only(events, "pass").map((event) => event.timedOut)).toEqual([true, false]);
  });

  it("runs the phases in order", () => {
    const { events } = play(start(), "ability2", "ability2");
    const order = ["reveal", "defense", "attack", "end"];
    const phases = events.map((event) => order.indexOf(event.phase));
    expect(phases).toEqual([...phases].sort((a, b) => a - b));
  });
});

describe("input checks", () => {
  it("accepts a valid choice", () => {
    expect(checkInput(start(), "p1", input("ability1"))).toBeNull();
    expect(checkInput(start(), "p1", input("pass"))).toBeNull();
  });

  it("refuses an empty slot, a slot on cooldown and a spell without mana", () => {
    const state = start();
    expect(checkInput(state, "p1", input("improvisation"))).toBe("emptySlot");
    const cooling = withFighter(state, "p1", {
      cooldowns: { ...state.fighters.p1.cooldowns, ability1: 1 },
    });
    expect(checkInput(cooling, "p1", input("ability1"))).toBe("onCooldown");
    expect(checkInput(withFighter(state, "p1", { mana: 1 }), "p1", input("ability1"))).toBe(
      "notEnoughMana",
    );
  });

  it("refuses an improvisation the class cannot cast or with a taken id", () => {
    expect(checkInput(start(), "p2", input({ improvise: MAGE.spark }))).toBe(
      "improvisationNotAllowed",
    );
    const clash = spell("fireball", "fire", "projectile");
    expect(checkInput(start(), "p1", input({ improvise: clash }))).toBe("duplicateSpellId");
  });

  it("refuses any input once the match is finished", () => {
    const done = { ...start(), result: { winner: null, reason: "knockout" as const, turn: 3 } };
    expect(checkInput(done, "p1", input("pass"))).toBe("matchFinished");
  });

  it("throws on an invalid input, naming the player and the problem", () => {
    const run = () => play(start(), "pass", "improvisation");
    expect(run).toThrow(InvalidInputError);
    try {
      run();
    } catch (error) {
      expect(error).toMatchObject({ player: "p2", problem: "emptySlot" });
    }
  });
});

describe("determinism", () => {
  it("gives the same result for the same state and inputs, without touching the input", () => {
    const state = start();
    const before = JSON.stringify(state);
    const first = play(state, "grimoire2", "ability2");
    const second = play(state, "grimoire2", "ability2");
    expect(second).toEqual(first);
    expect(JSON.stringify(state)).toBe(before);
  });
});

describe("direct hits", () => {
  it("a Proiectil hits for its damage this turn", () => {
    const { events, state } = play(start(), "ability1", "pass");
    const [hit] = only(events, "hit");
    expect(hit).toMatchObject({
      attacker: "p1",
      target: "p2",
      amount: forms.projectile.damage,
      absorbed: 0,
      damage: forms.projectile.damage,
      pierced: false,
      hpAfter: knightHp - forms.projectile.damage,
      shieldAfter: 0,
    });
    expect(state.fighters.p2.hp).toBe(knightHp - forms.projectile.damage);
  });

  it("both new spells hit, simultaneously", () => {
    const { state } = play(start(), "ability1", "ability1");
    expect(state.fighters.p1.hp).toBe(mageHp - forms.projectile.damage);
    expect(state.fighters.p2.hp).toBe(knightHp - forms.projectile.damage);
  });

  it("HP never goes below 0", () => {
    const { events } = play(withFighter(start(), "p2", { hp: 5 }), "ability1", "pass");
    expect(only(events, "hit")[0]?.hpAfter).toBe(0);
  });
});

describe("shields", () => {
  it("Orbită and Scut add up, on the caster, until the end of the next turn", () => {
    const first = play(start(), "ability2", "pass");
    expect(only(first.events, "shieldApplied")[0]).toEqual({
      type: "shieldApplied",
      phase: "defense",
      player: "p1",
      spellId: "ashShield",
      value: ASH_SHIELD,
      ice: false,
      turnsLeft: rules.shieldDurationTurns,
    });
    expect(first.state.fighters.p1.shield).toMatchObject({ value: ASH_SHIELD, turnsLeft: 1 });
    const second = play(first.state, "pass", "pass");
    expect(only(second.events, "shieldEnded")).toEqual([
      { type: "shieldEnded", phase: "end", player: "p1", reason: "expired" },
    ]);
    expect(second.state.fighters.p1.shield).toBeNull();
  });

  it("absorbs direct hits, applied before the attack of the same turn", () => {
    const { events, state } = play(start(), "ability1", "ability2");
    const [mageHit] = only(events, "hit").filter((hit) => hit.attacker === "p1");
    expect(mageHit).toMatchObject({
      absorbed: forms.projectile.damage,
      damage: 0,
      shieldAfter: ASH_SHIELD - forms.projectile.damage,
    });
    expect(state.fighters.p2.shield?.ice).toBe(true);
  });

  it("keeps the larger of the old and the new shield and refreshes the duration", () => {
    const strong = withFighter(start(), "p1", { shield: { value: 40, ice: false, turnsLeft: 1 } });
    expect(only(play(strong, "ability2", "pass").events, "shieldApplied")[0]?.value).toBe(40);
    const weak = withFighter(start(), "p1", { shield: { value: 5, ice: false, turnsLeft: 1 } });
    const { events } = play(weak, "ability2", "pass");
    expect(only(events, "shieldApplied")[0]).toMatchObject({ value: ASH_SHIELD, turnsLeft: 2 });
  });

  it("is depleted by hits, each hit of a Rafală absorbed separately", () => {
    const shielded = withFighter(start(), "p1", {
      shield: { value: 22, ice: false, turnsLeft: 2 },
    });
    const { events, state } = play(shielded, "pass", "grimoire2");
    const hits = only(events, "hit");
    expect(hits.map((hit) => [hit.index, hit.amount, hit.absorbed, hit.damage])).toEqual([
      [0, forms.projectile.damage, 20, 0],
      [1, effects.volley.secondHitDamage, 2, effects.volley.secondHitDamage - 2],
    ]);
    expect(types(events)).toContain("shieldEnded");
    expect(only(events, "shieldEnded")[0]?.reason).toBe("depleted");
    expect(state.fighters.p1.shield).toBeNull();
  });

  it("counts only half (rounded down) against a Val", () => {
    const shielded = withFighter(start(), "p2", { shield: { value: 25, ice: true, turnsLeft: 2 } });
    const { events } = play(shielded, "grimoire3", "pass");
    expect(only(events, "hit")[0]).toMatchObject({
      amount: forms.wave.damage,
      absorbed: 12,
      damage: forms.wave.damage - 12,
      shieldAfter: 13,
    });
  });

  it("is ignored completely by Străpungere", () => {
    const shielded = withFighter(start(), "p1", {
      shield: { value: 25, ice: false, turnsLeft: 2 },
    });
    const { events } = play(shielded, "pass", "ability3");
    expect(only(events, "hit")[0]).toMatchObject({
      amount: forms.wave.damage,
      absorbed: 0,
      damage: forms.wave.damage,
      pierced: true,
      shieldAfter: 25,
    });
  });

  it("does not stop Arsura and Bazinul", () => {
    const state = withFighter(start(), "p2", {
      shield: { value: 25, ice: true, turnsLeft: 2 },
      pool: { damagePerTurn: 4, turnsLeft: 2, by: "p1", spellId: "lava" },
    });
    const { events } = play(state, "pass", "pass");
    expect(only(events, "statusTick")[0]).toMatchObject({ damage: 4, hpAfter: knightHp - 4 });
  });
});

describe("interactions between elements", () => {
  it("an explosion breaks an ice shield before the impact", () => {
    const { events, state } = play(start(), "grimoire2", "ability2");
    const order = types(events);
    expect(order.indexOf("shieldEnded")).toBeLessThan(order.indexOf("hit"));
    expect(only(events, "shieldEnded")[0]).toMatchObject({ player: "p2", reason: "broken" });
    const firstHit = forms.projectile.damage + effects.explosion.bonusDamage;
    expect(only(events, "hit")[0]).toMatchObject({
      amount: firstHit,
      absorbed: 0,
      damage: firstHit,
    });
    // The pool of the same spell ticks at the end of the turn.
    expect(state.fighters.p2.hp).toBe(knightHp - firstHit - effects.pool.damagePerTurn);
    const favor = only(events, "favor").filter((event) => event.player === "p1");
    expect(favor.map((event) => event.reason)).toEqual(["newSpell", "interaction"]);
  });

  it("a received ice shield puts out the burn, but not the pool", () => {
    const burning = withFighter(start(), "p2", {
      burn: { damagePerTurn: 6, turnsLeft: 2, by: "p1", spellId: "burnBolt" },
      pool: { damagePerTurn: 4, turnsLeft: 3, by: "p1", spellId: "lava" },
    });
    const { events, state } = play(burning, "pass", "ability2");
    expect(only(events, "statusEnded")[0]).toEqual({
      type: "statusEnded",
      phase: "defense",
      player: "p2",
      status: "burn",
      reason: "extinguished",
    });
    expect(state.fighters.p2.burn).toBeNull();
    expect(state.fighters.p2.pool).not.toBeNull();
    expect(only(events, "favor").map((event) => event.reason)).toEqual(["newSpell", "interaction"]);
  });

  it("a shield that is not ice does not put out a burn", () => {
    const burning = withFighter(start(), "p1", {
      burn: { damagePerTurn: 6, turnsLeft: 2, by: "p2", spellId: "x" },
    });
    expect(play(burning, "ability2", "pass").state.fighters.p1.burn).not.toBeNull();
  });
});

describe("effects over time", () => {
  it("Arsura hits first at the end of the turn it is applied, for its duration", () => {
    let { events, state } = play(start(), "grimoire1", "pass");
    expect(only(events, "statusApplied")[0]).toMatchObject({
      player: "p2",
      by: "p1",
      status: "burn",
      damagePerTurn: effects.burn.damagePerTurn,
      turnsLeft: effects.burn.durationTurns,
      refreshed: false,
    });
    const ticks = [only(events, "statusTick").length];
    for (let turn = 1; turn < effects.burn.durationTurns; turn++) {
      ({ events, state } = play(state, "pass", "pass"));
      ticks.push(only(events, "statusTick").length);
    }
    expect(ticks).toEqual(Array.from({ length: effects.burn.durationTurns }, () => 1));
    expect(only(events, "statusEnded")[0]).toMatchObject({ status: "burn", reason: "expired" });
    expect(state.fighters.p2.burn).toBeNull();
    const total = effects.burn.damagePerTurn * effects.burn.durationTurns;
    expect(state.fighters.p2.hp).toBe(knightHp - forms.projectile.damage - total);
  });

  it("Arsura and Bazinul can be active together", () => {
    const first = play(start(), "grimoire2", "pass");
    const second = play(first.state, "grimoire1", "pass");
    expect(only(second.events, "statusTick").map((tick) => tick.status)).toEqual(["burn", "pool"]);
  });

  it("applied again, refreshes the duration instead of adding up", () => {
    const burning = withFighter(start(), "p2", {
      burn: { damagePerTurn: 6, turnsLeft: 1, by: "p1", spellId: "burnBolt" },
    });
    const { events, state } = play(burning, "grimoire1", "pass");
    expect(only(events, "statusApplied")[0]?.refreshed).toBe(true);
    expect(only(events, "statusTick")).toHaveLength(1);
    expect(state.fighters.p2.burn?.turnsLeft).toBe(effects.burn.durationTurns - 1);
  });
});

describe("Puls", () => {
  it("waits on its caster and hits in the next turn's attack, before the new spells", () => {
    const first = play(start(), "ability3", "pass");
    expect(only(first.events, "pulsePending")).toEqual([
      { type: "pulsePending", phase: "attack", player: "p1", spellId: "slowFlame" },
    ]);
    expect(only(first.events, "hit")).toHaveLength(0);
    expect(first.state.fighters.p1.pendingPulse).toMatchObject({ castTurn: 1 });
    const second = play(first.state, "ability1", "ability1");
    const hits = only(second.events, "hit");
    expect(hits.map((hit) => hit.spellId)).toEqual(["slowFlame", "fireball", "frostStrike"]);
    expect(hits[0]?.amount).toBe(forms.pulse.damage);
    expect(second.state.fighters.p1.pendingPulse).toBeNull();
  });
});

describe("Eschiva", () => {
  it("cancels every hit of the first spell that reaches you; a waiting Puls is first", () => {
    const first = play(start(), "ability3", "pass");
    const { events, state } = play(first.state, "ability1", "grimoire3");
    expect(only(events, "dodgeReady")).toHaveLength(1);
    expect(only(events, "dodged")).toEqual([
      { type: "dodged", phase: "attack", player: "p2", attacker: "p1", spellId: "slowFlame" },
    ]);
    const hits = only(events, "hit");
    expect(hits.map((hit) => hit.spellId)).toEqual(["fireball", "evade"]);
    expect(state.fighters.p2.hp).toBe(knightHp - forms.projectile.damage);
  });

  it("lets Arsura through", () => {
    const { events } = play(start(), "grimoire1", "grimoire3");
    expect(types(events)).toContain("dodged");
    expect(only(events, "hit").filter((hit) => hit.target === "p2")).toHaveLength(0);
    expect(only(events, "statusApplied")[0]?.status).toBe("burn");
  });

  it("lets Încetinirea through", () => {
    const { events } = play(start(), { improvise: MAGE.mist }, "grimoire1");
    expect(only(events, "dodged")[0]?.player).toBe("p1");
    expect(only(events, "slowApplied")).toHaveLength(1);
  });
});

describe("mana", () => {
  it("regenerates at the end of the turn, up to the maximum", () => {
    let state = start();
    const gains: number[] = [];
    for (let turn = 0; turn < 3; turn++) {
      const result = play(state, "pass", "pass");
      gains.push(only(result.events, "manaRegen")[0]?.amount ?? -1);
      state = result.state;
    }
    expect(gains).toEqual([3, 3, rules.maxMana - rules.startingMana - 6]);
    expect(state.fighters.p1.mana).toBe(rules.maxMana);
  });

  it("Încetinirea takes 1 mana from the target's next regeneration, at most 1", () => {
    const slowed = withFighter(start(), "p1", { slowPenalty: effects.slow.manaPenalty });
    const { events, state } = play(slowed, "ability1", "grimoire1");
    expect(only(events, "slowApplied")[0]).toMatchObject({
      player: "p1",
      by: "p2",
      manaPenalty: 1,
    });
    const [mage] = only(events, "manaRegen");
    expect(mage).toMatchObject({ penalty: 1, amount: rules.manaRegenPerTurn - 1 });
    expect(state.fighters.p1.slowPenalty).toBe(0);
  });
});

describe("cooldowns", () => {
  it("block a spell of cost 2 for 1 turn and of cost 3–5 for 2 turns", () => {
    const blocked = (state: MatchState, slot: SlotId) => checkInput(state, "p1", input(slot));
    let state = withFighter(start(), "p1", { mana: rules.maxMana });
    state = play(state, "ability1", "pass").state;
    expect(blocked(state, "ability1")).toBe("onCooldown");
    state = play(state, "ability2", "pass").state;
    expect(blocked(state, "ability1")).toBeNull();
    expect(blocked(state, "ability2")).toBe("onCooldown");
    state = play(state, "pass", "pass").state;
    expect(blocked(state, "ability2")).toBe("onCooldown");
    state = play(state, "pass", "pass").state;
    expect(blocked(state, "ability2")).toBeNull();
    expect(resolveStats(MAGE.spark).cooldownTurns).toBe(1);
  });
});

describe("the improvisation slot", () => {
  it("a new improvisation replaces the old one and can be cast at once", () => {
    const rich = withFighter(start(), "p1", { mana: rules.maxMana });
    const first = play(rich, { improvise: MAGE.mist }, "pass");
    expect(first.state.fighters.p1.cooldowns.improvisation).toBeGreaterThan(0);
    const second = play(first.state, { improvise: MAGE.spark }, "pass");
    expect(only(second.events, "cast")[0]?.spell.id).toBe("spark");
    expect(second.state.fighters.p1.slots.improvisation?.id).toBe("spark");
  });

  it("can be committed without being cast; the opponent sees nothing of it", () => {
    const { events, state } = play(start(), { improvise: MAGE.spark, cast: false }, "pass");
    expect(types(events)).not.toContain("cast");
    expect(state.fighters.p1.slots.improvisation?.id).toBe("spark");
  });
});

describe("the crowd's favor", () => {
  it("rises for the first cast of a spell and of a new improvisation, not for a pass", () => {
    const first = play(start(), "ability1", "pass");
    expect(only(first.events, "favor")).toEqual([
      { type: "favor", phase: "end", player: "p1", change: 1, reason: "newSpell", favorAfter: 1 },
    ]);
    const second = play(first.state, { improvise: MAGE.spark }, "pass");
    expect(only(second.events, "favor").map((event) => event.reason)).toEqual(["improvisation"]);
  });

  it("an improvisation brings favor only on its first cast and costs it on the third", () => {
    let state = withFighter(start(), "p1", { mana: rules.maxMana });
    const reasons: string[][] = [];
    state = play(state, { improvise: MAGE.spark }, "pass").state;
    for (const choice of ["pass", "improvisation", "pass", "improvisation"] as const) {
      const result = play(state, choice, "pass");
      reasons.push(only(result.events, "favor").map((event) => event.reason));
      state = result.state;
    }
    expect(reasons).toEqual([[], [], [], ["repeat"]]);
    expect(state.fighters.p1.favor).toBe(0);
    expect(state.fighters.p1.favorSources).toMatchObject({
      improvisation: { count: 1, total: 1 },
      repeat: { count: 1, total: -1 },
    });
  });

  it("stays within 0–5, while the sources keep the full sum", () => {
    const full = withFighter(start(), "p1", { favor: rules.maxFavor });
    const { state, events } = play(full, "ability1", "pass");
    expect(only(events, "favor")[0]).toMatchObject({ change: 1, favorAfter: rules.maxFavor });
    expect(state.fighters.p1.favorSources.newSpell).toEqual({ count: 1, total: 1 });
    const empty = withFighter(start(), "p1", { casts: { fireball: 2 } });
    expect(only(play(empty, "ability1", "pass").events, "favor")[0]?.favorAfter).toBe(0);
  });
});

describe("the end of the match", () => {
  it("a knockout in the attack phase ends it: of the final phase, only the favor runs", () => {
    const state = withFighter(start(), "p2", {
      hp: 10,
      burn: { damagePerTurn: 6, turnsLeft: 2, by: "p1", spellId: "x" },
    });
    const { events, state: after } = play(state, "ability1", "pass");
    expect(types(events).slice(-2)).toEqual(["favor", "matchEnded"]);
    expect(types(events)).not.toContain("statusTick");
    expect(types(events)).not.toContain("manaRegen");
    expect(events.at(-1)).toEqual({
      type: "matchEnded",
      phase: "end",
      winner: "p1",
      reason: "knockout",
    });
    expect(after.result).toEqual({ winner: "p1", reason: "knockout", turn: 1 });
    expect(after.turn).toBe(1);
  });

  it("all attacks of the phase land: a Puls that knocks you out does not stop your spell", () => {
    const first = play(withFighter(start(), "p2", { hp: forms.pulse.damage }), "ability3", "pass");
    const { state } = play(withFighter(first.state, "p1", { hp: 5 }), "pass", "ability1");
    expect(state.result).toEqual({ winner: null, reason: "knockout", turn: 2 });
  });

  it("both at 0 HP is a draw", () => {
    const low = withFighter(withFighter(start(), "p1", { hp: 5 }), "p2", { hp: 5 });
    expect(play(low, "ability1", "ability1").state.result?.winner).toBeNull();
  });

  it("a knockout by Arsura or Bazin ends it at the end of the turn", () => {
    const state = withFighter(start(), "p2", {
      hp: 3,
      burn: { damagePerTurn: 6, turnsLeft: 2, by: "p1", spellId: "burnBolt" },
    });
    const { events, state: after } = play(state, "pass", "pass");
    expect(types(events)).toContain("manaRegen");
    expect(events.at(-1)).toMatchObject({ type: "matchEnded", winner: "p1", reason: "knockout" });
    expect(after.result?.turn).toBe(1);
  });

  it("after the last turn, the higher share of HP wins; an equal share is a draw", () => {
    const last = { ...start(), turn: rules.turnLimit };
    const knightAhead = withFighter(withFighter(last, "p1", { hp: mageHp / 2 }), "p2", {
      hp: knightHp / 2 + 1,
    });
    expect(play(knightAhead, "pass", "pass").state.result).toEqual({
      winner: "p2",
      reason: "turnLimit",
      turn: rules.turnLimit,
    });
    const mageAhead = withFighter(withFighter(last, "p1", { hp: mageHp / 2 + 1 }), "p2", {
      hp: knightHp / 2,
    });
    expect(play(mageAhead, "pass", "pass").state.result?.winner).toBe("p1");
    const even = withFighter(withFighter(last, "p1", { hp: mageHp / 2 }), "p2", {
      hp: knightHp / 2,
    });
    expect(play(even, "pass", "pass").state.result?.winner).toBeNull();
  });

  it("otherwise the match goes on to the next turn", () => {
    const { state } = play(start(), "pass", "pass");
    expect(state.turn).toBe(2);
    expect(state.result).toBeNull();
  });
});
