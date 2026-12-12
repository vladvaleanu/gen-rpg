import type { ClassId, ElementId } from "@arena/runes";
import { motion, reducedMotion } from "../theme/tokens";
import { clamp01, ease } from "./easing";
import { DAMAGE_NUMBER, RECOIL_PX } from "./layout";
import { addPoses, mixPose, scalePose } from "./pose";
import { BREATH, POSES, type Pose } from "./rigs";

/**
 * What a fighter looks like at a moment: its pose, its recoil and the light on it, from the acts it
 * plays (cast, hit) and the time. Pure: the scene asks every frame, the tests ask once.
 *
 * Timings follow docs/design-system/motion.md: the weapon rises in the launch (150–300 ms) and stays
 * up until the impact; the lit outline of the caster holds from the launch to the impact; the target
 * recoils 6–8 px and comes back in 300 ms, its outline lit for the flash. With reduced motion nothing
 * moves: the poses do not turn, there is no recoil and no breath; the lights still appear and fade.
 */

export const TIMING = {
  /** The weapon rises: the launch. */
  raiseMs: 240,
  /** After the impact, back to rest. */
  lowerMs: 320,
  /** The target is thrown back, then returns: 300 ms in all. */
  recoilOutMs: 70,
  recoilBackMs: 230,
  /** The target's lit outline, from the impact. */
  flashMs: 300,
  /** The flash starts in the element's core tone. */
  flashHotMs: 90,
  /** The caster's outline lights up this fast. */
  rimInMs: 120,
  /** One breath at rest. */
  breathMs: 3600,
  /** The weapon's pulse while the spell leaves. */
  pulseMs: 420,
  /** Every light that fades does it in this time (the one transition kept with reduced motion). */
  fadeMs: reducedMotion.fadeMs,
  /** The damage number rises and goes out. */
  damageNumberMs: motion.ui.damageNumberMs,
} as const;

export interface Act {
  readonly kind: "cast" | "hit";
  readonly element: ElementId;
  /** Scene time, ms. */
  readonly start: number;
  /** Cast only: how long the weapon stays up after the launch, until the impact. */
  readonly holdMs: number;
}

export interface FighterLook {
  readonly pose: Pose;
  /** Stage px, away from the opponent. */
  readonly recoil: number;
  /** The lit outline, 0–1, and its element. */
  readonly rim: number;
  readonly rimElement: ElementId | null;
  /** How much of the core tone the outline has (the first instant of the flash). */
  readonly rimHot: number;
  /** The pulse on the weapon, 0–1. */
  readonly weaponGlow: number;
  readonly glowElement: ElementId | null;
  /** The light on the ground under the fighter, 0–1. */
  readonly pool: number;
  readonly poolElement: ElementId | null;
}

/** When an act has nothing more to show. */
export function actEnd(act: Act): number {
  return act.kind === "cast"
    ? act.start + TIMING.raiseMs + act.holdMs + Math.max(TIMING.lowerMs, TIMING.fadeMs)
    : act.start + Math.max(TIMING.recoilOutMs + TIMING.recoilBackMs, TIMING.flashMs);
}

/** The impact of a cast: the end of the launch plus the flight it was given. */
export const castImpact = (act: Act): number => act.start + TIMING.raiseMs + act.holdMs;

interface ActLook {
  readonly weight: number;
  readonly recoil: number;
  readonly rim: number;
  readonly rimHot: number;
  readonly glow: number;
  readonly pool: number;
}

function castLook(act: Act, now: number, reduced: boolean): ActLook {
  const t = now - act.start;
  const impact = TIMING.raiseMs + act.holdMs;
  let weight: number;
  if (t < TIMING.raiseMs) weight = reduced ? 1 : ease.standard(t / TIMING.raiseMs);
  else if (t < impact) weight = 1;
  else weight = reduced ? 0 : 1 - ease.standard((t - impact) / TIMING.lowerMs);
  const rimIn = clamp01(t / (reduced ? TIMING.fadeMs : TIMING.rimInMs));
  const rimOut = t < impact ? 1 : 1 - clamp01((t - impact) / TIMING.fadeMs);
  const rim = rimIn * rimOut;
  // The pulse peaks when the spell leaves (the end of the launch), then breathes while it flies.
  const phase = ((t - TIMING.raiseMs) / TIMING.pulseMs) * Math.PI * 2;
  const pulse = 0.65 + 0.35 * (0.5 + 0.5 * Math.cos(phase));
  const glow = clamp01(t / TIMING.raiseMs) * rimOut * pulse;
  return { weight: clamp01(weight), recoil: 0, rim, rimHot: 0, glow, pool: rim * 0.7 };
}

function hitLook(act: Act, now: number, reduced: boolean): ActLook {
  const t = now - act.start;
  let curve: number;
  if (t < TIMING.recoilOutMs) curve = ease.enter(t / TIMING.recoilOutMs);
  else curve = 1 - ease.standard((t - TIMING.recoilOutMs) / TIMING.recoilBackMs);
  curve = reduced ? 0 : clamp01(curve);
  const rim = 1 - ease.exit(clamp01(t / TIMING.flashMs));
  const rimHot = 1 - clamp01(t / TIMING.flashHotMs);
  return { weight: curve, recoil: RECOIL_PX * curve, rim, rimHot, glow: 0, pool: rim * 0.85 };
}

export interface LookOptions {
  readonly reduced: boolean;
  /** Where in its breath the fighter is (0–1), so the two do not breathe together. */
  readonly breathPhase: number;
}

/** The fighter at scene time `now`, after its acts (later acts win where they overlap). */
export function lookAt(
  classId: ClassId,
  acts: readonly Act[],
  now: number,
  options: LookOptions,
): FighterLook {
  const breath = options.reduced
    ? {}
    : scalePose(
        BREATH[classId],
        Math.sin((now / TIMING.breathMs + options.breathPhase) * Math.PI * 2),
      );
  let pose: Pose = POSES[classId].idle;
  let recoil = 0;
  let rim = 0;
  let rimElement: ElementId | null = null;
  let rimHot = 0;
  let weaponGlow = 0;
  let glowElement: ElementId | null = null;
  let pool = 0;
  let poolElement: ElementId | null = null;
  for (const act of acts) {
    if (now < act.start || now >= actEnd(act)) continue;
    const look =
      act.kind === "cast"
        ? castLook(act, now, options.reduced)
        : hitLook(act, now, options.reduced);
    pose = mixPose(pose, POSES[classId][act.kind], look.weight);
    recoil = Math.max(recoil, look.recoil);
    if (look.rim >= rim) {
      rim = look.rim;
      rimElement = act.element;
      rimHot = look.rimHot;
    }
    if (look.glow > weaponGlow) {
      weaponGlow = look.glow;
      glowElement = act.element;
    }
    if (look.pool > pool) {
      pool = look.pool;
      poolElement = act.element;
    }
  }
  return {
    pose: addPoses(pose, breath),
    recoil,
    rim,
    rimElement: rim > 0 ? rimElement : null,
    rimHot,
    weaponGlow,
    glowElement: weaponGlow > 0 ? glowElement : null,
    pool,
    poolElement: pool > 0 ? poolElement : null,
  };
}

/** The damage number `t` ms after it appeared: how far it has risen and how visible it is. */
export function damageNumberLook(t: number, reduced: boolean): { rise: number; alpha: number } {
  const p = clamp01(t / TIMING.damageNumberMs);
  const fadeFrom = 0.55;
  const alpha = p < fadeFrom ? 1 : 1 - ease.exit((p - fadeFrom) / (1 - fadeFrom));
  return { rise: reduced ? 0 : DAMAGE_NUMBER.rise * ease.enter(p), alpha: clamp01(alpha) };
}
