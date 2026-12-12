import {
  catalog,
  type EffectId,
  type ElementId,
  type FormId,
  type Motion,
  type VisualLayers,
} from "@arena/runes";
import { motion } from "../theme/tokens";
import { capPieces, MAX_SHAPES } from "./budget";
import {
  bodyUnit,
  burnPieces,
  DODGE_MS,
  dodgePieces,
  type Fighter,
  launchPieces,
  piercePieces,
  shieldBreakPieces,
  shieldPieces,
  slowPieces,
} from "./derived";
import type { Frame, Point, SceneCue } from "./display-list";
import {
  clamp,
  core,
  direction,
  lerp,
  type Piece,
  RANK,
  roundPoint,
  Sketch,
  stroke,
  TAU,
} from "./draw";
import { IMPACT_LAYERS, IMPACT_MS, POOL_GROW_MS, poolPieces } from "./impacts";
import {
  DELAYED_PHASES,
  delayedApex,
  extendTrack,
  motionTrack,
  type SpellPath,
  stillTrack,
} from "./motions";
import { palette } from "./palette";
import { mixSeed, rng, type Seed } from "./random";
import { SHAPE_LAYERS } from "./shapes";

/**
 * The composer (docs/DESIGN.md, "VFX procedural"): a spell's three chosen layers plus every mark
 * its runes impose, on the rhythm of the document. Launch 150–300 ms, flight 400–700 ms, contact
 * with a 60 ms hit-stop, impact 300 ms with a short shake and the target's flash, then the
 * lingering effects. The spell's seed fixes the small variations inside those ranges.
 */

/** What the composer reads from a spell: a final spell (runes) or a match spell (engine). */
export interface SpellLike {
  readonly form: FormId;
  readonly element: ElementId;
  readonly effects: readonly EffectId[];
  readonly visual: VisualLayers;
  /** The spell's stored seed; the visual seed is `spellSeed(spell)`. */
  readonly seed: string;
}

/** What the scene knows about the turn that changes the picture (from the turn's events). */
export interface CastContext {
  /** The target dodged (event `dodged`): the spell crosses the empty spot; no impact, no marks. */
  readonly dodged?: boolean;
  /** The element of the target's shield when the spell lands, if it has one. */
  readonly targetShield?: ElementId;
  /** Draw the caster's own marks (shield, Orbită's ring, the dodge). Default true; turn off when
   * the scene shows them in the defence phase on their own (`composeFrame`). */
  readonly casterMarks?: boolean;
  /** Draw what lingers on the target (pool, flames, rime). Default true. */
  readonly lingering?: boolean;
  /** Shapes allowed for this spell's frame. Default MAX_SHAPES; share it when several effects
   * play at once, or draw them together with `composeFrame`. */
  readonly budget?: number;
}

export interface SpellTimeline {
  readonly launchMs: number;
  readonly flightMs: number;
  /** The first contact: the target's flash, recoil and damage number start here. */
  readonly impactAt: number;
  /** The hold at the first contact (0 when the target dodged). */
  readonly hitStopMs: number;
  readonly impactMs: number;
  /** Rafală: the second shot leaves this long after the first (0 without Rafală). */
  readonly volleyGapMs: number;
  /** Every contact, in ms from the launch (Rafală adds the second); none when dodged. */
  readonly hits: readonly number[];
  /** Puls: where it hangs over its caster. Split here when the hit comes next turn. */
  readonly hold?: { readonly start: number; readonly end: number };
  /** When the moving part is over: after it, only the lingering effects are drawn. */
  readonly durationMs: number;
}

/** Rafală: the second shot leaves this long after the first. */
const VOLLEY_GAP_MS = { min: 140, max: 200 } as const;
const SECOND_SCALE = 0.65;
/** A dodged spell fades out past the target in this time. */
const PASS_MS = 240;
const SHAKE_MS = 180;
const FLASH_MS = 150;
/** The lingering marks start a little after the contact. */
const BURN_AFTER_MS = 80;
const SLOW_AFTER_MS = 60;
const POOL_AFTER_MS = 150;
/** An explosion breaks an ice shield just before the contact. */
const BREAK_BEFORE_MS = 40;
/** The caster's contour lights up from the launch; the ground light under the spell. */
const CASTER_GLOW = 0.8;
const GROUND_LIGHT = 0.5;

/** Where each motion sits inside the flight range: a fast shot short, a slow one long. */
const FLIGHT_SHARE: Readonly<Record<Motion, readonly [number, number]>> = {
  fastStraight: [0, 0.4],
  arc: [0.2, 0.7],
  spiral: [0.4, 0.9],
  slowAccelerating: [0.6, 1],
  delayed: [0.5, 1],
};

export function spellTimeline(
  spell: SpellLike,
  seed: Seed,
  context: CastContext = {},
): SpellTimeline {
  const r = rng(mixSeed(seed, "rhythm"));
  const launchMs = Math.round(r.range(motion.launchMs.min, motion.launchMs.max));
  const [lo, hi] = FLIGHT_SHARE[spell.visual.motion];
  const flightMs = Math.round(lerp(motion.flightMs.min, motion.flightMs.max, r.range(lo, hi)));
  const gap = spell.effects.includes("volley")
    ? Math.round(r.range(VOLLEY_GAP_MS.min, VOLLEY_GAP_MS.max))
    : 0;
  const dodged = context.dodged === true;
  const hitStopMs = dodged ? 0 : motion.hitStopMs;
  const impactAt = launchMs + flightMs;
  const hits = dodged ? [] : gap > 0 ? [impactAt, impactAt + hitStopMs + gap] : [impactAt];
  const last = hits.at(-1);
  let durationMs =
    last === undefined ? impactAt + gap + PASS_MS : last + (gap > 0 ? 0 : hitStopMs) + IMPACT_MS;
  if (spell.effects.includes("dodge") && context.casterMarks !== false) {
    durationMs = Math.max(durationMs, launchMs + DODGE_MS);
  }
  const hold =
    spell.visual.motion === "delayed"
      ? {
          start: Math.round(launchMs + flightMs * DELAYED_PHASES.rise),
          end: Math.round(launchMs + flightMs * DELAYED_PHASES.hold),
        }
      : undefined;
  return {
    launchMs,
    flightMs,
    impactAt,
    hitStopMs,
    impactMs: IMPACT_MS,
    volleyGapMs: gap,
    hits,
    ...(hold ? { hold } : {}),
    durationMs,
  };
}

/** The spell's own clock: it stands still during the hit-stop. */
function spellClock(t: number, timeline: SpellTimeline): number {
  if (t < timeline.impactAt) return t;
  if (t < timeline.impactAt + timeline.hitStopMs) return timeline.impactAt;
  return t - timeline.hitStopMs;
}

export interface Drawn {
  readonly pieces: readonly Piece[];
  readonly cue: SceneCue;
}

const EMPTY: Drawn = { pieces: [], cue: {} };

/**
 * Every piece of a spell at time `t` (ms from its launch), ranked, before the budget.
 * `spellFrame` is the same, capped and ready to draw.
 */
export function spellPieces(
  spell: SpellLike,
  path: SpellPath,
  seed: Seed,
  t: number,
  context: CastContext = {},
): Drawn {
  if (t < 0) return EMPTY;
  const timeline = spellTimeline(spell, seed, context);
  const { launchMs, flightMs, impactAt } = timeline;
  const p = palette(spell.element);
  const c = spellClock(t, timeline);
  const effects = new Set(spell.effects);
  const dodged = context.dodged === true;
  const lingering = context.lingering !== false && !dodged;
  const casterMarks = context.casterMarks !== false;
  const volley = effects.has("volley");
  const secondGap = timeline.volleyGapMs;

  const shield = dodged ? undefined : context.targetShield;
  const breaksShield =
    shield !== undefined && effects.has("explosion") && catalog.elements[shield].iceShields;
  const pierce = effects.has("pierce");
  const stopsAtShield = shield !== undefined && !pierce && !breaksShield;
  const target: Fighter = { x: path.to.x, y: path.to.y, groundY: path.groundY };
  const casterAt = path.caster ?? path.from;
  const caster: Fighter = { x: casterAt.x, y: casterAt.y, groundY: path.groundY };
  const d = direction(path.from, path.to);
  const reach = 0.9 * bodyUnit(target);
  // A shield that holds takes the hit on its surface.
  const contact: Point = stopsAtShield
    ? { x: path.to.x - d.dx * reach, y: path.to.y - d.dy * reach }
    : path.to;
  const flightPath: SpellPath = { ...path, to: contact };
  const params = { path: flightPath, durationMs: flightMs };
  const shapeLayer = SHAPE_LAYERS[spell.visual.shape];
  const impactLayer = IMPACT_LAYERS[spell.visual.impact];
  const pass = (f: number) => (dodged ? 1 - clamp((f - flightMs) / PASS_MS) : 1);
  const arrive = dodged ? Number.POSITIVE_INFINITY : flightMs;
  const track = (s: Seed) => {
    const base = motionTrack(spell.visual.motion, params, s);
    return dodged ? extendTrack(base, flightMs, path.groundY) : base;
  };
  const mainTrack = track(seed);
  const seed2 = mixSeed(seed, "second");

  const back = new Sketch();
  const middle = new Sketch();
  const front = new Sketch();
  const marks = new Sketch();

  // Bazin: the pool under the target, behind everything else.
  const tau1 = c - impactAt;
  if (lingering && effects.has("pool")) {
    const pool = { palette: p, x: path.to.x, groundY: path.groundY };
    if (spell.visual.impact === "lingeringPool") {
      // The impact draws the pool while it forms; it lingers from the impact's end.
      if (tau1 > IMPACT_MS) back.add(poolPieces(pool, seed, tau1));
    } else if (tau1 >= POOL_AFTER_MS) {
      back.add(poolPieces(pool, seed, tau1 - POOL_AFTER_MS));
    }
  }

  // The launch, then the shots: Rafală's second one behind the first.
  middle.add(launchPieces({ palette: p, at: path.from, durationMs: launchMs }, seed, c));
  if (volley) {
    middle.add(
      launchPieces(
        { palette: p, at: path.from, durationMs: launchMs, scale: SECOND_SCALE },
        seed2,
        c - secondGap,
      ),
    );
    const f2 = c - launchMs - secondGap;
    if (!dodged || f2 <= flightMs + PASS_MS) {
      middle.add(
        shapeLayer(
          {
            palette: p,
            track: track(seed2),
            arriveMs: arrive,
            scale: SECOND_SCALE,
            alpha: pass(f2),
          },
          seed2,
          f2,
        ),
      );
    }
  }
  const f1 = c - launchMs;
  if (!dodged || f1 <= flightMs + PASS_MS) {
    middle.add(
      shapeLayer({ palette: p, track: mainTrack, arriveMs: arrive, alpha: pass(f1) }, seed, f1),
    );
  }

  if (!dodged) {
    if (breaksShield && shield) {
      front.add(
        shieldBreakPieces(
          { palette: palette(shield), fighter: target },
          seed,
          c - (impactAt - BREAK_BEFORE_MS),
        ),
      );
    }
    const angle = mainTrack(flightMs).angle;
    const impact = { palette: p, at: contact, groundY: path.groundY, angle };
    const pierceParams = {
      palette: p,
      from: path.from,
      to: path.to,
      groundY: path.groundY,
      ...(shield ? { shield: palette(shield) } : {}),
    };
    front.add(impactLayer(impact, seed, tau1));
    if (pierce) front.add(piercePieces(pierceParams, seed, tau1));
    if (volley) {
      const tau2 = c - impactAt - secondGap;
      front.add(impactLayer({ ...impact, scale: SECOND_SCALE }, seed2, tau2));
      if (pierce) front.add(piercePieces({ ...pierceParams, scale: SECOND_SCALE }, seed2, tau2));
    }
  }

  // Arsură and Încetinire: the states the hit leaves on the target.
  if (lingering && effects.has("burn"))
    marks.add(burnPieces({ palette: p, fighter: target }, seed, tau1 - BURN_AFTER_MS));
  if (lingering && effects.has("slow"))
    marks.add(slowPieces({ palette: p, fighter: target }, seed, tau1 - SLOW_AFTER_MS));

  // The caster's own marks: Scut and Orbită's shield, Eschivă's dodge.
  if (casterMarks && (effects.has("shield") || spell.form === "orbit")) {
    marks.add(
      shieldPieces(
        {
          palette: p,
          fighter: caster,
          strength: effects.has("shield") ? "full" : "light",
          ring: spell.form === "orbit",
        },
        seed,
        c - launchMs / 2,
      ),
    );
  }
  if (casterMarks && effects.has("dodge")) {
    marks.add(
      dodgePieces(
        { palette: p, fighter: caster, away: -(Math.sign(d.dx) || 1) },
        seed,
        c - launchMs,
      ),
    );
  }

  const pose = mainTrack(clamp(f1, 0, dodged ? flightMs + PASS_MS : flightMs));
  return {
    pieces: [...back.pieces, ...middle.pieces, ...front.pieces, ...marks.pieces],
    cue: spellCue(spell, path, seed, t, c, timeline, pose, dodged),
  };
}

function spellCue(
  spell: SpellLike,
  path: SpellPath,
  seed: Seed,
  t: number,
  c: number,
  timeline: SpellTimeline,
  pose: Point,
  dodged: boolean,
): SceneCue {
  const p = palette(spell.element);
  const { launchMs, flightMs, impactAt, hitStopMs } = timeline;
  const r = rng(mixSeed(seed, "shake"));
  const amplitude = r.range(motion.screenShakePx.min, motion.screenShakePx.max);
  const heading = r.range(0, TAU);
  const cue: {
    shake?: Point;
    hitStop?: boolean;
    flash?: SceneCue["flash"];
    groundLight?: SceneCue["groundLight"];
  } = {};

  // Shake and flash at each contact; the first one also holds the scene still.
  let shake: Point | undefined;
  let flash = 0;
  timeline.hits.forEach((hit, i) => {
    const since = t - hit;
    if (since < 0) return;
    const peak = i === 0 ? amplitude : motion.screenShakePx.min;
    if (since < SHAKE_MS) {
      const m = peak * (1 - since / SHAKE_MS) ** 2 * Math.cos(since * 0.11);
      const a = heading + i * 1.3 + since * 0.02;
      const candidate = { x: Math.cos(a) * m, y: Math.sin(a) * m };
      if (!shake || Math.hypot(candidate.x, candidate.y) > Math.hypot(shake.x, shake.y))
        shake = candidate;
    }
    const hold = i === 0 ? hitStopMs : 0;
    const strength = i === 0 ? 1 : 0.7;
    const alpha = since < hold ? strength : strength * (1 - (since - hold) / FLASH_MS);
    if (alpha > flash) flash = alpha;
  });
  if (shake) cue.shake = roundPoint(shake);
  if (hitStopMs > 0 && t >= impactAt && t < impactAt + hitStopMs) cue.hitStop = true;
  if (flash > 0) {
    cue.flash = { side: "target", color: p.main, alpha: round3(flash) };
  } else if (t < impactAt + (dodged ? PASS_MS : 0)) {
    cue.flash = { side: "caster", color: p.main, alpha: round3(CASTER_GLOW * clamp(t / 80)) };
  }

  // The light on the ground goes with the spell and dies out with the impact.
  const tau = c - impactAt;
  if (c < launchMs) {
    cue.groundLight = {
      x: round2(path.from.x),
      color: p.deep,
      alpha: round3((GROUND_LIGHT * c) / launchMs),
    };
  } else if (c <= impactAt || dodged) {
    const fade = dodged ? 1 - clamp((c - launchMs - flightMs) / PASS_MS) : 1;
    if (fade > 0)
      cue.groundLight = { x: round2(pose.x), color: p.deep, alpha: round3(GROUND_LIGHT * fade) };
  } else if (tau <= IMPACT_MS) {
    cue.groundLight = {
      x: round2(path.to.x),
      color: p.deep,
      alpha: round3(0.6 * (1 - tau / IMPACT_MS)),
    };
  }
  return cue;
}

const round2 = (v: number) => Math.round(v * 100) / 100;
const round3 = (v: number) => Math.round(clamp(v) * 1000) / 1000;

/** A spell's frame at time `t` (ms from its launch): its three layers, its runes' marks, the cue. */
export function spellFrame(
  spell: SpellLike,
  path: SpellPath,
  seed: Seed,
  t: number,
  context: CastContext = {},
): Frame {
  const drawn = spellPieces(spell, path, seed, t, context);
  return { shapes: capPieces(drawn.pieces, context.budget ?? MAX_SHAPES), cue: drawn.cue };
}

/**
 * A Puls between turns: the shape hangs over its caster and gathers, the target sees it coming.
 * `t` from when it started waiting; loops for as long as it is drawn.
 */
export function pulseWaitPieces(spell: SpellLike, path: SpellPath, seed: Seed, t: number): Piece[] {
  if (t < 0) return [];
  const r = rng(mixSeed(seed, "pulseWait"));
  const turn = r.range(0, TAU);
  const p = palette(spell.element);
  const apex = delayedApex(path, seed);
  const bob = 5 * Math.sin(t * 0.004 + turn);
  const pose = { x: apex.x, y: apex.y - bob, angle: Math.PI / 2 };
  const sketch = new Sketch();
  sketch.add(
    SHAPE_LAYERS[spell.visual.shape](
      {
        palette: p,
        track: stillTrack(pose),
        arriveMs: Number.POSITIVE_INFINITY,
        scale: 0.9 + 0.08 * Math.sin(t * 0.006 + turn),
      },
      seed,
      t,
    ),
  );
  // A slow ring of sparks gathering round it, and short rays pointing at the ground.
  const dots = 8;
  for (let i = 0; i < dots; i++) {
    const a = turn + (TAU * i) / dots + t * 0.002;
    sketch.circle(
      pose.x + Math.cos(a) * 42,
      pose.y + Math.sin(a) * 10,
      3,
      { fill: core(p, 0.5 + 0.4 * Math.sin(a)) },
      RANK.detail,
    );
  }
  for (const dx of [-22, 0, 22]) {
    sketch.polyline(
      [pose.x + dx, pose.y + 34, pose.x + dx * 0.7, pose.y + 26],
      stroke(p.core, 0.8, 1.6, "add"),
      RANK.detail,
    );
  }
  return sketch.pieces;
}

/** Everything the VFX library can show, placed in time (`start`, ms on the scene's clock). */
export type VfxEffect =
  | {
      readonly kind: "spell";
      readonly start: number;
      readonly spell: SpellLike;
      readonly path: SpellPath;
      readonly seed: Seed;
      readonly context?: CastContext;
    }
  | {
      readonly kind: "pulseWait";
      readonly start: number;
      readonly spell: SpellLike;
      readonly path: SpellPath;
      readonly seed: Seed;
    }
  | {
      readonly kind: "shield";
      readonly start: number;
      readonly element: ElementId;
      readonly fighter: Fighter;
      readonly seed: Seed;
      /** full = Scut (default); light = Orbită's own shield. */
      readonly strength?: "full" | "light";
      /** Orbită's ring around the fighter. */
      readonly ring?: boolean;
    }
  | {
      readonly kind: "shieldBreak" | "burn" | "slow" | "pool";
      readonly start: number;
      readonly element: ElementId;
      readonly fighter: Fighter;
      readonly seed: Seed;
    }
  | {
      readonly kind: "dodge";
      readonly start: number;
      readonly element: ElementId;
      readonly fighter: Fighter;
      readonly seed: Seed;
      /** −1 or 1: the side away from the attack. */
      readonly away: number;
    };

function effectPieces(effect: VfxEffect, t: number): Drawn {
  const local = t - effect.start;
  if (local < 0) return EMPTY;
  switch (effect.kind) {
    case "spell":
      return spellPieces(effect.spell, effect.path, effect.seed, local, effect.context);
    case "pulseWait":
      return { pieces: pulseWaitPieces(effect.spell, effect.path, effect.seed, local), cue: {} };
    case "shield":
      return {
        pieces: shieldPieces(
          {
            palette: palette(effect.element),
            fighter: effect.fighter,
            strength: effect.strength ?? "full",
            ring: effect.ring ?? false,
          },
          effect.seed,
          local,
        ),
        cue: {},
      };
    case "shieldBreak":
      return {
        pieces: shieldBreakPieces(
          { palette: palette(effect.element), fighter: effect.fighter },
          effect.seed,
          local,
        ),
        cue: {},
      };
    case "burn":
      return {
        pieces: burnPieces(
          { palette: palette(effect.element), fighter: effect.fighter },
          effect.seed,
          local,
        ),
        cue: {},
      };
    case "slow":
      return {
        pieces: slowPieces(
          { palette: palette(effect.element), fighter: effect.fighter },
          effect.seed,
          local,
        ),
        cue: {},
      };
    case "pool":
      return {
        pieces: poolPieces(
          {
            palette: palette(effect.element),
            x: effect.fighter.x,
            groundY: effect.fighter.groundY,
          },
          effect.seed,
          // A pool placed on its own is already spread out.
          local + POOL_GROW_MS,
        ),
        cue: {},
      };
    case "dodge":
      return {
        pieces: dodgePieces(
          { palette: palette(effect.element), fighter: effect.fighter, away: effect.away },
          effect.seed,
          local,
        ),
        cue: {},
      };
  }
}

/** One cue for the scene: the strongest shake, flash and ground light; any hit-stop holds. */
export function mergeCues(cues: readonly SceneCue[]): SceneCue {
  const out: {
    shake?: Point;
    hitStop?: boolean;
    flash?: SceneCue["flash"];
    groundLight?: SceneCue["groundLight"];
  } = {};
  for (const cue of cues) {
    if (
      cue.shake &&
      (!out.shake || Math.hypot(cue.shake.x, cue.shake.y) > Math.hypot(out.shake.x, out.shake.y))
    ) {
      out.shake = cue.shake;
    }
    if (cue.hitStop) out.hitStop = true;
    if (
      cue.flash &&
      (!out.flash ||
        cue.flash.alpha > out.flash.alpha ||
        (cue.flash.alpha === out.flash.alpha && cue.flash.side === "target"))
    ) {
      out.flash = cue.flash;
    }
    if (cue.groundLight && (!out.groundLight || cue.groundLight.alpha > out.groundLight.alpha)) {
      out.groundLight = cue.groundLight;
    }
  }
  return out;
}

/**
 * The whole VFX layer of the scene at time `t`: every active effect, in the given order (back to
 * front), under one budget. This is what the scene draws each tick.
 */
export function composeFrame(
  effects: readonly VfxEffect[],
  t: number,
  budget: number = MAX_SHAPES,
): Frame {
  const drawn = effects.map((effect) => effectPieces(effect, t));
  return {
    shapes: capPieces(
      drawn.flatMap((d) => d.pieces),
      budget,
    ),
    cue: mergeCues(drawn.map((d) => d.cue)),
  };
}
