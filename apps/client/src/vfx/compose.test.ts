import {
  type EffectId,
  type ElementId,
  type FormId,
  isAllowedVisual,
  type VisualLayers,
} from "@arena/runes";
import { describe, expect, it } from "vitest";
import { motion } from "../theme/tokens";
import { capPieces, MAX_SHAPES } from "./budget";
import { spellCombinations } from "./combinations";
import {
  type CastContext,
  composeFrame,
  mergeCues,
  pulseWaitPieces,
  type SpellLike,
  spellFrame,
  spellPieces,
  spellTimeline,
  type VfxEffect,
} from "./compose";
import { bodyUnit, dodgeFighterAlpha, type Fighter } from "./derived";
import type { Shape } from "./display-list";
import { RANK } from "./draw";
import { delayedApex } from "./motions";
import { PALETTES, tones } from "./palette";
import { spellSeed } from "./random";
import { colorsOf, MIRRORED, PATH, shapeProblems, within } from "./test-support";

/**
 * The composer: every look a valid spell can have composes, stays in the budget and is
 * deterministic; the rhythm and the scene cue follow docs/DESIGN.md ("VFX procedural"); and each
 * rune leaves its mark ("Nicio mecanică fără imagine, nicio imagine fără mecanică").
 */

const combos = spellCombinations();
/** The sweeps over every combination take a few seconds. */
const SLOW = 30_000;
const other = (element: ElementId): ElementId => (element === "fire" ? "frost" : "fire");
const h = bodyUnit({ x: PATH.to.x, y: PATH.to.y, groundY: PATH.groundY });
const casterAt = PATH.caster ?? PATH.from;

function spell(
  form: FormId,
  element: ElementId,
  effects: readonly EffectId[],
  visual: VisualLayers,
): SpellLike {
  const s = { form, element, effects, visual, seed: "test" };
  if (!isAllowedVisual(s, visual)) throw new Error(`not allowed: ${JSON.stringify(s)}`);
  return s;
}

/** Times that matter for a spell: every phase edge, and a step through the whole of it. */
function sampleTimes(s: SpellLike, context: CastContext = {}, step = 40): number[] {
  const tl = spellTimeline(s, spellSeed(s), context);
  const keys = [
    0,
    tl.launchMs - 1,
    tl.launchMs,
    tl.impactAt - 1,
    ...tl.hits.flatMap((hit) => [hit, hit + 30, hit + tl.hitStopMs, hit + 150]),
    ...(tl.hold ? [tl.hold.start, tl.hold.end] : []),
    tl.durationMs,
    tl.durationMs + 1,
    tl.durationMs + 2000,
  ];
  for (let t = 0; t <= tl.durationMs + 400; t += step) keys.push(t);
  return keys;
}

describe("every combination of shape × motion × impact the runes allow", () => {
  it("covers every class, form, valid effect set and allowed look", () => {
    expect(combos.length).toBeGreaterThan(1000);
    for (const c of combos) expect(isAllowedVisual(c, c.visual)).toBe(true);
    const looks = new Set(
      combos.map((c) => `${c.visual.shape}/${c.visual.motion}/${c.visual.impact}`),
    );
    expect(looks.size).toBeGreaterThan(40);
  });

  const contexts: readonly (readonly [string, (c: SpellLike) => CastContext])[] = [
    ["a plain hit", () => ({})],
    ["a dodged spell", () => ({ dodged: true })],
    ["a target behind a shield", (c) => ({ targetShield: other(c.element) })],
  ];

  it.each(contexts)(
    "composes within the budget, with sane shapes: %s",
    (_, contextOf) => {
      let worst = 0;
      const problems: string[] = [];
      for (const c of combos) {
        const seed = spellSeed(c);
        const context = contextOf(c);
        const colors = [
          ...tones(PALETTES[c.element]),
          ...(context.targetShield ? tones(PALETTES[context.targetShield]) : []),
        ];
        sampleTimes(c, context).forEach((t, i) => {
          const frame = spellFrame(c, PATH, seed, t, context);
          worst = Math.max(worst, frame.shapes.length);
          if (i % 3 === 0) {
            for (const problem of shapeProblems(frame.shapes, colors))
              problems.push(`${c.seed} @${t}: ${problem}`);
          }
        });
      }
      expect(problems.slice(0, 10)).toEqual([]);
      expect(worst).toBeLessThanOrEqual(MAX_SHAPES);
      // Far from the cap: one spell leaves room for the other and for what lingers.
      expect(worst).toBeLessThan(MAX_SHAPES / 2);
    },
    SLOW,
  );

  it(
    "is deterministic, and the seed changes the details",
    () => {
      const unstable: string[] = [];
      const unseeded: string[] = [];
      for (const c of combos) {
        const seed = spellSeed(c);
        const tl = spellTimeline(c, seed);
        const mid = tl.launchMs + Math.round(tl.flightMs / 2);
        for (const t of [mid, tl.impactAt, tl.impactAt + 150]) {
          const a = JSON.stringify(spellFrame(c, PATH, seed, t));
          if (a !== JSON.stringify(spellFrame(c, PATH, seed, t))) unstable.push(`${c.seed} @${t}`);
        }
        const twin = JSON.stringify(spellFrame(c, PATH, seed ^ 0x5bd1e995, mid));
        if (twin === JSON.stringify(spellFrame(c, PATH, seed, mid))) unseeded.push(c.seed);
      }
      expect(unstable).toEqual([]);
      expect(unseeded).toEqual([]);
    },
    SLOW,
  );

  it("works with the caster on the right", () => {
    const problems: string[] = [];
    for (const c of combos.filter((_, i) => i % 5 === 0)) {
      const seed = spellSeed(c);
      for (const t of sampleTimes(c, {}, 80)) {
        const frame = spellFrame(c, MIRRORED, seed, t);
        if (frame.shapes.length > MAX_SHAPES) problems.push(`${c.seed} @${t}: over budget`);
        for (const problem of shapeProblems(frame.shapes, tones(PALETTES[c.element]))) {
          problems.push(`${c.seed} @${t}: ${problem}`);
        }
      }
    }
    expect(problems.slice(0, 10)).toEqual([]);
  });
});

describe("rhythm (spellTimeline)", () => {
  it("keeps launch, flight, hit-stop and impact in the design's ranges", () => {
    const launches = new Set<number>();
    for (const c of combos) {
      const tl = spellTimeline(c, spellSeed(c));
      launches.add(tl.launchMs);
      expect(tl.launchMs).toBeGreaterThanOrEqual(motion.launchMs.min);
      expect(tl.launchMs).toBeLessThanOrEqual(motion.launchMs.max);
      expect(tl.flightMs).toBeGreaterThanOrEqual(motion.flightMs.min);
      expect(tl.flightMs).toBeLessThanOrEqual(motion.flightMs.max);
      expect(tl.impactAt).toBe(tl.launchMs + tl.flightMs);
      expect(tl.hitStopMs).toBe(motion.hitStopMs);
      expect(tl.impactMs).toBe(motion.impactMs);
      expect(tl.hits[0]).toBe(tl.impactAt);
      expect(tl.hits.length).toBe(c.effects.includes("volley") ? 2 : 1);
      expect(tl.durationMs).toBeGreaterThanOrEqual((tl.hits.at(-1) ?? 0) + tl.impactMs);
      expect(tl.hold !== undefined).toBe(c.visual.motion === "delayed");
      if (tl.hold) {
        expect(tl.hold.start).toBeGreaterThan(tl.launchMs);
        expect(tl.hold.end).toBeGreaterThan(tl.hold.start);
        expect(tl.hold.end).toBeLessThan(tl.impactAt);
      }
    }
    // The seed varies the rhythm.
    expect(launches.size).toBeGreaterThan(20);
  });

  it("a fast shot flies shorter than a slow one", () => {
    const fast = combos.filter((c) => c.visual.motion === "fastStraight");
    const slow = combos.filter((c) => c.visual.motion === "slowAccelerating");
    const longest = Math.max(...fast.map((c) => spellTimeline(c, spellSeed(c)).flightMs));
    const shortest = Math.min(...slow.map((c) => spellTimeline(c, spellSeed(c)).flightMs));
    expect(longest).toBeLessThanOrEqual(shortest);
  });

  it("a dodged spell has no contact and no hit-stop", () => {
    const c = combos[0];
    if (!c) throw new Error("no combinations");
    const tl = spellTimeline(c, spellSeed(c), { dodged: true });
    expect(tl.hits).toEqual([]);
    expect(tl.hitStopMs).toBe(0);
  });
});

describe("the scene cue", () => {
  const fireball = spell("projectile", "fire", [], {
    shape: "sphere",
    motion: "fastStraight",
    impact: "shockwave",
  });
  const seed = spellSeed(fireball);
  const tl = spellTimeline(fireball, seed);
  const at = (t: number, context?: CastContext) => spellFrame(fireball, PATH, seed, t, context).cue;

  it("lights the caster's contour from the launch until the contact", () => {
    expect(at(0).flash).toEqual({ side: "caster", color: PALETTES.fire.main, alpha: 0 });
    expect(at(tl.launchMs).flash).toMatchObject({ side: "caster", alpha: 0.8 });
    expect(at(tl.impactAt - 1).flash?.side).toBe("caster");
  });

  it("at the contact: hit-stop for 60 ms, a 2–4 px shake, the target's flash", () => {
    const contact = at(tl.impactAt);
    expect(contact.hitStop).toBe(true);
    expect(contact.flash).toEqual({ side: "target", color: PALETTES.fire.main, alpha: 1 });
    const shake = contact.shake ?? { x: 0, y: 0 };
    const size = Math.hypot(shake.x, shake.y);
    expect(size).toBeGreaterThanOrEqual(motion.screenShakePx.min - 0.02);
    expect(size).toBeLessThanOrEqual(motion.screenShakePx.max + 0.02);
    expect(at(tl.impactAt + motion.hitStopMs - 1).hitStop).toBe(true);
    expect(at(tl.impactAt + motion.hitStopMs).hitStop).toBeUndefined();
    expect(at(tl.impactAt + 400).flash).toBeUndefined();
    expect(at(tl.impactAt + 400).shake).toBeUndefined();
  });

  it(
    "never shakes more than 4 px, and the spell holds still during the hit-stop",
    () => {
      for (const c of combos.filter((_, i) => i % 5 === 0)) {
        const s = spellSeed(c);
        const timeline = spellTimeline(c, s);
        for (const t of sampleTimes(c, {}, 10)) {
          const shake = spellFrame(c, PATH, s, t).cue.shake;
          if (shake)
            expect(Math.hypot(shake.x, shake.y)).toBeLessThanOrEqual(
              motion.screenShakePx.max + 0.02,
            );
        }
        const frozen = spellFrame(c, PATH, s, timeline.impactAt).shapes;
        expect(spellFrame(c, PATH, s, timeline.impactAt + 30).shapes).toEqual(frozen);
        expect(spellFrame(c, PATH, s, timeline.impactAt + 59).shapes).toEqual(frozen);
      }
    },
    SLOW,
  );

  it("puts a ground light in the element's deep tone under the spell, gone after the impact", () => {
    const mid = at(tl.launchMs + tl.flightMs / 2).groundLight;
    expect(mid?.color).toBe(PALETTES.fire.deep);
    expect(mid?.x).toBeGreaterThan(PATH.from.x);
    expect(mid?.x).toBeLessThan(PATH.to.x);
    expect(at(tl.impactAt).groundLight?.x).toBe(PATH.to.x);
    expect(at(tl.durationMs + 10).groundLight).toBeUndefined();
    const frost = spell("projectile", "frost", [], {
      shape: "lance",
      motion: "arc",
      impact: "freeze",
    });
    const frostLight = spellFrame(frost, PATH, 1, 300).cue.groundLight;
    expect(frostLight?.color).toBe(PALETTES.frost.deep);
  });

  it("has no hit-stop, shake or target flash when the target dodged", () => {
    for (let t = 0; t < tl.durationMs + 300; t += 10) {
      const cue = at(t, { dodged: true });
      expect(cue.hitStop).toBeUndefined();
      expect(cue.shake).toBeUndefined();
      expect(cue.flash?.side ?? "caster").toBe("caster");
    }
  });

  it("puts light only on the cores: additive shapes are drawn in the core tone or as lights", () => {
    for (const c of combos.filter((_, i) => i % 9 === 0)) {
      const s = spellSeed(c);
      const p = PALETTES[c.element];
      for (const t of sampleTimes(c, {}, 120)) {
        for (const shape of spellFrame(c, PATH, s, t).shapes) {
          if (shape.kind === "light") expect(shape.color).toBe(p.main);
          if (shape.kind !== "light" && shape.kind !== "polyline" && shape.fill?.blend === "add") {
            expect(shape.fill.color).toBe(p.core);
          }
        }
      }
    }
  });
});

describe("every rune leaves its mark", () => {
  const plain = spell("projectile", "fire", [], {
    shape: "sphere",
    motion: "fastStraight",
    impact: "shockwave",
  });
  const seed = 77;
  const later = (s: SpellLike, context?: CastContext) =>
    spellTimeline(s, seed, context).durationMs + 900;
  const frame = (s: SpellLike, t: number, context?: CastContext) =>
    spellFrame(s, PATH, seed, t, context).shapes;
  const target = {
    minX: PATH.to.x - 1.3 * h,
    maxX: PATH.to.x + 1.3 * h,
    minY: PATH.to.y - 1.6 * h,
    maxY: PATH.groundY + 30,
  };
  const casterBox = {
    minX: casterAt.x - 1.3 * h,
    maxX: casterAt.x + 1.3 * h,
    minY: casterAt.y - 1.6 * h,
    maxY: PATH.groundY + 30,
  };

  it("a spell without lingering runes leaves nothing once it is over", () => {
    expect(frame(plain, later(plain))).toEqual([]);
  });

  it("Bazin: a pool stays on the ground under the target", () => {
    for (const impact of ["shockwave", "lingeringPool"] as const) {
      const pool = spell("projectile", "fire", ["pool"], {
        shape: "sphere",
        motion: "fastStraight",
        impact,
      });
      const ground = within(frame(pool, later(pool)), {
        minX: PATH.to.x - 130,
        maxX: PATH.to.x + 130,
        minY: PATH.groundY - 40,
        maxY: PATH.groundY + 25,
      });
      expect(ground.length).toBeGreaterThan(3);
      expect(frame(pool, later(pool) + 60_000).length).toBeGreaterThan(3);
    }
  });

  it("Rafală: a second, visible hit", () => {
    const volley = spell("projectile", "fire", ["volley"], {
      shape: "lance",
      motion: "arc",
      impact: "shatter",
    });
    const tl = spellTimeline(volley, seed);
    expect(tl.hits).toHaveLength(2);
    const second = tl.hits[1] ?? 0;
    expect(second - tl.impactAt).toBeGreaterThan(tl.hitStopMs);
    // Both shots in the air at once.
    const lights = (s: SpellLike, t: number) =>
      frame(s, t).filter((x) => x.kind === "light").length;
    const both = tl.launchMs + tl.volleyGapMs + 100;
    expect(lights(volley, both)).toBe(2);
    expect(spellFrame(volley, PATH, seed, second).cue.flash).toMatchObject({ side: "target" });
    expect(spellFrame(volley, PATH, seed, second + 40).cue.shake).toBeDefined();
    expect(within(frame(volley, second + 60), target).length).toBeGreaterThan(0);
  });

  it("Scut: a shield on the caster, in the element's tones, that stays", () => {
    for (const element of ["fire", "frost"] as const) {
      const shielded = spell("projectile", element, ["shield"], {
        shape: "lance",
        motion: "fastStraight",
        impact: "shockwave",
      });
      const near = within(frame(shielded, later(shielded)), casterBox);
      expect(near.length).toBeGreaterThan(2);
      expect([...colorsOf(near)].every((c) => tones(PALETTES[element]).includes(c))).toBe(true);
      expect(within(frame(plain, later(plain)), casterBox)).toEqual([]);
      // The scene may draw it in the defence phase instead.
      expect(frame(shielded, later(shielded), { casterMarks: false })).toEqual([]);
    }
  });

  it("Orbită: an orbital ring and a visible shield on the caster", () => {
    const orbit = spell("orbit", "frost", [], {
      shape: "orbitalRing",
      motion: "spiral",
      impact: "freeze",
    });
    const near = within(frame(orbit, later(orbit)), casterBox);
    expect(
      near.filter((s) => s.kind === "polygon" && s.stroke && !s.fill).length,
    ).toBeGreaterThanOrEqual(2);
    expect(near.filter((s) => s.kind === "circle").length).toBeGreaterThanOrEqual(4);
  });

  it("Eschivă: the caster comes apart in motes and comes back", () => {
    const dodge = spell("projectile", "frost", ["dodge"], {
      shape: "lance",
      motion: "fastStraight",
      impact: "shatter",
    });
    const tl = spellTimeline(dodge, seed);
    const motes = within(frame(dodge, tl.launchMs + 250), {
      ...casterBox,
      minX: casterBox.minX - 80,
      maxX: casterBox.maxX + 80,
    });
    expect(motes.length).toBeGreaterThanOrEqual(18);
    expect(dodgeFighterAlpha(250)).toBeLessThan(0.3);
    expect(within(frame(dodge, later(dodge)), casterBox)).toEqual([]);
  });

  it("Arsură: small flames on the target, that stay", () => {
    const burn = spell("projectile", "fire", ["burn"], {
      shape: "lance",
      motion: "arc",
      impact: "shatter",
    });
    const marks = within(frame(burn, later(burn)), target);
    expect(marks.filter((s) => s.kind === "polygon").length).toBeGreaterThanOrEqual(6);
    expect(colorsOf(marks).has(PALETTES.fire.main)).toBe(true);
    expect(within(frame(plain, later(plain)), target)).toEqual([]);
  });

  it("Încetinire: rime on the target, that stays", () => {
    const slow = spell("wave", "frost", ["slow"], {
      shape: "wave",
      motion: "slowAccelerating",
      impact: "freeze",
    });
    const marks = within(frame(slow, later(slow)), target);
    expect(marks.filter((s) => s.kind === "polygon").length).toBeGreaterThanOrEqual(6);
    expect([...colorsOf(marks)].every((c) => tones(PALETTES.frost).includes(c))).toBe(true);
  });

  it("Străpungere: the hit comes out behind the target, and through its shield", () => {
    const visual: VisualLayers = { shape: "lance", motion: "fastStraight", impact: "shockwave" };
    const pierce = spell("projectile", "frost", ["pierce"], visual);
    const blunt = spell("projectile", "frost", [], visual);
    const behind = {
      minX: PATH.to.x + 1.2 * h,
      maxX: 1500,
      minY: PATH.to.y - 60,
      maxY: PATH.to.y + 60,
    };
    const t = spellTimeline(pierce, seed).impactAt + motion.hitStopMs + 160;
    expect(within(frame(pierce, t), behind).length).toBeGreaterThan(0);
    expect(
      within(frame(blunt, spellTimeline(blunt, seed).impactAt + motion.hitStopMs + 160), behind),
    ).toEqual([]);
    const through = frame(pierce, t, { targetShield: "fire" });
    expect(colorsOf(through).has(PALETTES.fire.main)).toBe(true);
  });

  it("a shield that holds takes the hit on its surface; an explosion breaks an ice shield", () => {
    const visual: VisualLayers = { shape: "sphere", motion: "fastStraight", impact: "explosion" };
    const boom = spell("projectile", "fire", ["explosion"], visual);
    const tl = spellTimeline(boom, seed);
    const onIce = frame(boom, tl.impactAt, { targetShield: "frost" });
    expect([...colorsOf(onIce)].some((c) => tones(PALETTES.frost).includes(c))).toBe(true);
    // Against a fire shield (not ice) the explosion stops at the shield's surface.
    const onFire = spellPieces(boom, PATH, seed, tl.impactAt + 100, {
      targetShield: "fire",
    }).pieces;
    const light = onFire.map((p) => p.shape).find((s) => s.kind === "light");
    expect(light && light.kind === "light" ? light.x : 0).toBeLessThan(PATH.to.x - 0.8 * h);
  });

  it("a dodged spell crosses the empty spot: no impact, nothing lingers", () => {
    const burn = spell("projectile", "fire", ["burn", "pool"], {
      shape: "sphere",
      motion: "arc",
      impact: "shockwave",
    });
    const tl = spellTimeline(burn, seed, { dodged: true });
    const past = frame(burn, tl.impactAt + 120, { dodged: true });
    expect(past.some((s) => s.kind === "light" && s.x > PATH.to.x + 20)).toBe(true);
    expect(frame(burn, tl.durationMs + 5, { dodged: true })).toEqual([]);
    expect(frame(burn, later(burn), { dodged: true })).toEqual([]);
  });

  it("Puls: it hangs over its caster while it waits for next turn", () => {
    const pulse = spell("pulse", "fire", [], {
      shape: "column",
      motion: "delayed",
      impact: "shockwave",
    });
    const apex = delayedApex(PATH, seed);
    const waiting = pulseWaitPieces(pulse, PATH, seed, 1234).map((p) => p.shape);
    expect(waiting.length).toBeGreaterThan(5);
    const light = waiting.find((s) => s.kind === "light");
    expect(
      light?.kind === "light" && Math.abs(light.x - apex.x) < 1 && light.y < casterAt.y - 100,
    ).toBe(true);
    const tl = spellTimeline(pulse, seed);
    const hold = tl.hold ?? { start: 0, end: 0 };
    const hanging = frame(pulse, Math.round((hold.start + hold.end) / 2)).find(
      (s) => s.kind === "light",
    );
    expect(hanging?.kind === "light" && Math.abs(hanging.x - apex.x) < 1).toBe(true);
  });
});

describe("composeFrame: the whole VFX layer under one budget", () => {
  const knight: Fighter = { x: PATH.to.x, y: PATH.to.y, groundY: PATH.groundY };
  const mage: Fighter = { x: casterAt.x, y: casterAt.y, groundY: PATH.groundY };
  const heavy = combos.filter((c) => c.effects.length === 2);
  const busy = (t: number): VfxEffect[] => {
    const a = heavy[t % heavy.length];
    const b = heavy[(t * 7 + 3) % heavy.length];
    const effects: VfxEffect[] = [
      { kind: "pool", start: 0, element: "fire", fighter: knight, seed: 1 },
      { kind: "shield", start: 0, element: "frost", fighter: knight, seed: 2, ring: true },
      {
        kind: "shield",
        start: 0,
        element: "fire",
        fighter: mage,
        seed: 3,
        strength: "light",
        ring: true,
      },
      { kind: "burn", start: 0, element: "fire", fighter: knight, seed: 4 },
      { kind: "slow", start: 0, element: "frost", fighter: mage, seed: 5 },
      { kind: "dodge", start: 100, element: "frost", fighter: knight, seed: 6, away: 1 },
      { kind: "shieldBreak", start: 200, element: "frost", fighter: knight, seed: 7 },
    ];
    if (a) effects.push({ kind: "spell", start: 0, spell: a, path: PATH, seed: spellSeed(a) });
    if (b) effects.push({ kind: "spell", start: 50, spell: b, path: MIRRORED, seed: spellSeed(b) });
    if (a?.form === "pulse")
      effects.push({ kind: "pulseWait", start: 0, spell: a, path: PATH, seed: 8 });
    return effects;
  };

  it("stays within ~300 shapes with two spells and everything that lingers", () => {
    for (let t = 0; t < 1600; t += 15) {
      const frame = composeFrame(busy(t), t);
      expect(frame.shapes.length).toBeLessThanOrEqual(MAX_SHAPES);
    }
  });

  it("caps a tight budget by dropping the least important first", () => {
    for (let t = 0; t < 1600; t += 50) {
      const all = composeFrame(busy(t), t, 10_000).shapes;
      const capped = composeFrame(busy(t), t, 40).shapes;
      expect(capped.length).toBe(Math.min(40, all.length));
    }
  });

  it("is deterministic and starts each effect at its own time", () => {
    expect(composeFrame(busy(300), 300)).toEqual(composeFrame(busy(300), 300));
    const late: VfxEffect = { kind: "burn", start: 500, element: "fire", fighter: knight, seed: 1 };
    expect(composeFrame([late], 499).shapes).toEqual([]);
    expect(composeFrame([late], 900).shapes.length).toBeGreaterThan(0);
  });

  it("merges the cues: any hit-stop, the strongest shake, flash and light", () => {
    const merged = mergeCues([
      { shake: { x: 1, y: 0 }, flash: { side: "caster", color: 1, alpha: 0.5 } },
      { shake: { x: 0, y: -3 }, hitStop: true, groundLight: { x: 10, color: 2, alpha: 0.2 } },
      {
        flash: { side: "target", color: 3, alpha: 0.5 },
        groundLight: { x: 20, color: 4, alpha: 0.4 },
      },
    ]);
    expect(merged).toEqual({
      shake: { x: 0, y: -3 },
      hitStop: true,
      flash: { side: "target", color: 3, alpha: 0.5 },
      groundLight: { x: 20, color: 4, alpha: 0.4 },
    });
    expect(mergeCues([])).toEqual({});
  });
});

describe("capPieces", () => {
  const dot = (x: number): Shape => ({
    kind: "circle",
    x,
    y: 0,
    radius: 1,
    fill: { color: 1, alpha: 1, blend: "normal" },
  });

  it("keeps everything under the budget, in order", () => {
    const pieces = [0, 1, 2].map((x) => ({ shape: dot(x), rank: RANK.particle }));
    expect(capPieces(pieces, 3)).toEqual([dot(0), dot(1), dot(2)]);
  });

  it("over the budget, drops the lowest rank first, then the last drawn, and keeps the order", () => {
    const pieces = [
      { shape: dot(0), rank: RANK.particle },
      { shape: dot(1), rank: RANK.core },
      { shape: dot(2), rank: RANK.detail },
      { shape: dot(3), rank: RANK.particle },
      { shape: dot(4), rank: RANK.form },
    ];
    expect(capPieces(pieces, 3)).toEqual([dot(1), dot(2), dot(4)]);
    expect(capPieces(pieces, 4)).toEqual([dot(0), dot(1), dot(2), dot(4)]);
    expect(capPieces(pieces, 0)).toEqual([]);
  });
});
