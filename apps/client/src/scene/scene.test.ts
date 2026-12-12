import { describe, expect, it } from "vitest";
import { colors, motion } from "../theme/tokens";
import type { Shape } from "../vfx/display-list";
import { type Act, actEnd, castImpact, damageNumberLook, lookAt, TIMING } from "./animation";
import { clamp01, cubicBezier, ease, parseCubicBezier } from "./easing";
import { fightersOnStage } from "./fighters";
import { area, bounds, clipAtX, ellipsePoints, limb, pathPoints, pointList } from "./geometry";
import {
  anchor,
  DAMAGE_NUMBER,
  damageNumberAt,
  drawingToStage,
  FIGHTER_X,
  FIGHTERS_BAND,
  FLOOR,
  fitStage,
  GROUND_Y,
  HORIZON_Y,
  mirror,
  opposite,
  RECOIL_PX,
  SIDES,
  STAGE,
  spellFrom,
  spellTo,
} from "./layout";
import { elementTone, mixColor, tone } from "./palette";
import { lightRings, MAX_SHAPES, planFrame } from "./plan";
import { addPoses, drawOrder, mixPose, pieceAffine, scalePose, worldPoint } from "./pose";
import { BREATH, KNIGHT_RIG, MAGE_RIG, POSES, RIGS } from "./rigs";

const CLASS_IDS = ["ashMage", "frostKnight"] as const;

describe("geometry", () => {
  it("reads the drawings' paths: lines, flattened curves, no repeated start", () => {
    expect(pathPoints("M74 288 L88 162")).toEqual([74, 288, 88, 162]);
    const hood = pathPoints("M70 146 Q72 80 100 64 Q130 80 132 146 Q100 130 70 146Z");
    expect(hood.length).toBe(2 + 3 * 10 * 2 - 2);
    expect(hood.slice(0, 2)).toEqual([70, 146]);
    expect(hood.slice(20, 22)).toEqual([100, 64]);
    expect(() => pathPoints("M0 0 C1 1 2 2 3 3")).toThrow();
    expect(() => pathPoints("M0 0 L1 1 M2 2 L3 3")).toThrow();
    expect(() => pathPoints("M0 0 L1")).toThrow();
    expect(pointList("39,196 53,196 52,272")).toEqual([39, 196, 53, 196, 52, 272]);
  });

  it("builds a limb of the asked widths and ellipses of the asked size", () => {
    const arm = limb([0, 0], [0, 10], 4, 2);
    expect(Math.abs((arm[0] ?? 0) - (arm[6] ?? 0))).toBeCloseTo(4);
    expect(Math.abs((arm[2] ?? 0) - (arm[4] ?? 0))).toBeCloseTo(2);
    expect(limb([5, 5], [5, 5], 2)).toHaveLength(8);
    const round = ellipsePoints(10, 20, 4, 2, 8);
    expect(round).toHaveLength(16);
    expect(bounds(round)).toEqual({ minX: 6, minY: 18, maxX: 14, maxY: 22 });
  });

  it("cuts the shadow plane: the half of a plate away from the light", () => {
    const square = [0, 0, 10, 0, 10, 10, 0, 10];
    const right = clipAtX(square, 5, "right");
    expect(Math.abs(area(right))).toBeCloseTo(50);
    expect(bounds(right).minX).toBe(5);
    expect(Math.abs(area(clipAtX(square, 5, "left")))).toBeCloseTo(50);
    expect(clipAtX(square, 20, "right")).toEqual([]);
    expect(Math.abs(area(square))).toBe(100);
  });
});

describe("easing", () => {
  it("follows the design system's curves from 0 to 1", () => {
    for (const curve of Object.values(ease)) {
      expect(curve(0)).toBe(0);
      expect(curve(1)).toBe(1);
      let last = 0;
      for (let t = 0.05; t < 1; t += 0.05) {
        const value = curve(t);
        expect(value).toBeGreaterThanOrEqual(last - 1e-6);
        last = value;
      }
    }
    expect(cubicBezier(0, 0, 1, 1)(0.3)).toBeCloseTo(0.3, 4);
    // `standard` rises fast: most of the way by the middle.
    expect(ease.standard(0.5)).toBeGreaterThan(0.75);
    expect(parseCubicBezier(motion.easing.exit)(0.5)).toBeCloseTo(ease.exit(0.5));
    expect(() => parseCubicBezier("ease-in")).toThrow();
    expect(clamp01(-1)).toBe(0);
    expect(clamp01(2)).toBe(1);
  });
});

describe("rigs", () => {
  it("has the Mage in 4 pieces and the Knight in 10 (explorations, revision 2)", () => {
    expect(MAGE_RIG.pieces).toHaveLength(4);
    expect(KNIGHT_RIG.pieces).toHaveLength(10);
  });

  it.each(CLASS_IDS)("%s: one root, parents before children, every point on a piece", (id) => {
    const rig = RIGS[id];
    expect(rig.classId).toBe(id);
    expect(rig.pieces.filter((piece) => piece.parent === null)).toHaveLength(1);
    const seen = new Set<string>();
    for (const piece of rig.pieces) {
      if (piece.parent !== null) expect(seen.has(piece.parent), piece.id).toBe(true);
      seen.add(piece.id);
      expect(piece.shapes.length).toBeGreaterThan(0);
    }
    for (const point of [rig.foot, rig.weapon, rig.chest, rig.head]) {
      expect(seen.has(point.piece)).toBe(true);
    }
    for (const pose of [...Object.values(POSES[id]), BREATH[id]]) {
      for (const piece of Object.keys(pose)) expect(seen.has(piece), piece).toBe(true);
    }
  });

  it.each(CLASS_IDS)("%s: draws in colour tokens only, light only at the magic points", (id) => {
    for (const piece of RIGS[id].pieces) {
      for (const shape of piece.shapes) {
        if (shape.kind === "line" || shape.kind === "magic") {
          expect(Object.keys(colors)).toContain(shape.color);
        }
        if (shape.kind === "magic") expect(shape.color).toMatch(/^(fire|frost)/);
      }
    }
  });

  it("draws the pieces back to front as the exploration does", () => {
    expect(drawOrder(MAGE_RIG)).toEqual(["robe", "staff", "arm", "hood"]);
    expect(drawOrder(KNIGHT_RIG)).toEqual([
      "backShin",
      "backThigh",
      "frontShin",
      "frontThigh",
      "hip",
      "backArm",
      "torso",
      "helmet",
      "sword",
      "frontArm",
    ]);
  });
});

describe("pose", () => {
  it("turns a piece around its own pivot", () => {
    const arm = MAGE_RIG.pieces.find((piece) => piece.id === "arm");
    if (!arm) throw new Error("no arm");
    const m = pieceAffine(arm, { r: 90 });
    const [px, py] = arm.pivot;
    expect(m.a * px + m.c * py + m.tx).toBeCloseTo(px);
    expect(m.b * px + m.d * py + m.ty).toBeCloseTo(py);
    const moved = pieceAffine(arm, { x: 3, y: -2 });
    expect(moved.tx).toBeCloseTo(3);
    expect(moved.ty).toBeCloseTo(-2);
  });

  it("carries a child with its parent: the staff follows the arm", () => {
    const rest = worldPoint(MAGE_RIG, {}, MAGE_RIG.weapon);
    expect(rest.x).toBeCloseTo(MAGE_RIG.weapon.x);
    const armOnly = worldPoint(MAGE_RIG, { arm: { r: -93 } }, MAGE_RIG.weapon);
    const cast = worldPoint(MAGE_RIG, POSES.ashMage.cast, MAGE_RIG.weapon);
    expect(armOnly.y).not.toBeCloseTo(rest.y);
    expect(cast.y).toBeLessThan(rest.y);
    expect(() => worldPoint(MAGE_RIG, {}, { piece: "tail", x: 0, y: 0 })).toThrow();
  });

  it("mixes, scales and adds poses piece by piece", () => {
    const half = mixPose({}, POSES.frostKnight.cast, 0.5);
    expect(half.frontArm?.r).toBeCloseTo(52.5);
    expect(half.frontArm?.x).toBe(0);
    expect(scalePose({ hood: { r: 4, y: 2 } }, 0.25).hood).toEqual({ r: 1, x: 0, y: 0.5 });
    expect(addPoses({ hood: { r: 1 } }, { hood: { r: 2 }, arm: { x: 1 } })).toEqual({
      hood: { r: 3, x: 0, y: 0 },
      arm: { r: 0, x: 1, y: 0 },
    });
  });
});

describe("layout", () => {
  it("puts the fighters on the ground line, facing each other, on the floor", () => {
    expect(STAGE).toEqual({ width: 1280, height: 720 });
    expect(anchor("left")).toEqual({ x: 320, y: GROUND_Y });
    expect(FIGHTER_X.left + FIGHTER_X.right).toBe(STAGE.width);
    expect(GROUND_Y).toBeGreaterThan(HORIZON_Y);
    expect(Math.abs(GROUND_Y - FLOOR.y)).toBeLessThan(FLOOR.ry);
    expect(opposite("left")).toBe("right");
    expect(SIDES).toEqual(["left", "right"]);
  });

  it("mirrors a drawing that looks the wrong way", () => {
    expect(mirror("ashMage", "left")).toBe(1);
    expect(mirror("ashMage", "right")).toBe(-1);
    expect(mirror("frostKnight", "left")).toBe(-1);
    expect(mirror("frostKnight", "right")).toBe(1);
  });

  it.each(CLASS_IDS)("%s: the spell leaves the raised weapon and lands on the chest", (id) => {
    for (const side of SIDES) {
      const from = spellFrom(id, side);
      const to = spellTo(id, side);
      const toward = side === "left" ? 1 : -1;
      // In front of the fighter, above its chest, on the stage.
      expect((from.x - FIGHTER_X[side]) * toward).toBeGreaterThan(0);
      expect(from.y).toBeLessThan(to.y);
      expect(to.y).toBeLessThan(GROUND_Y - 80);
      expect(Math.abs(to.x - FIGHTER_X[side])).toBeLessThan(20);
      for (const p of [from, to]) {
        expect(p.x).toBeGreaterThan(0);
        expect(p.x).toBeLessThan(STAGE.width);
        expect(p.y).toBeGreaterThan(0);
      }
      const number = damageNumberAt(id, side);
      expect(number.y).toBeLessThan(to.y);
      expect(number.y - DAMAGE_NUMBER.rise).toBeGreaterThan(0);
    }
    // The two sides are mirror images.
    expect(spellFrom(id, "left").x - 320).toBeCloseTo(960 - spellFrom(id, "right").x);
  });

  it("moves a recoiling fighter away from its opponent, by 6–8 px", () => {
    expect(RECOIL_PX).toBeGreaterThanOrEqual(motion.recoilPx.min);
    expect(RECOIL_PX).toBeLessThanOrEqual(motion.recoilPx.max);
    const foot = MAGE_RIG.foot;
    expect(drawingToStage("ashMage", "left", foot, RECOIL_PX).x).toBe(320 - RECOIL_PX);
    expect(drawingToStage("ashMage", "right", foot, RECOIL_PX).x).toBe(960 + RECOIL_PX);
  });

  it("puts your fighter on the left and the opponent on the right", () => {
    expect(fightersOnStage({ classId: "frostKnight" }, { classId: "ashMage" })).toEqual([
      { classId: "frostKnight", side: "left" },
      { classId: "ashMage", side: "right" },
    ]);
    expect(fightersOnStage({ classId: "ashMage" }, undefined)).toEqual([
      { classId: "ashMage", side: "left" },
    ]);
    expect(fightersOnStage({ classId: "toString" }, { classId: "golem" })).toEqual([]);
  });
});

describe("animation", () => {
  const options = { reduced: false, breathPhase: 0 };
  const cast: Act = { kind: "cast", element: "fire", start: 1000, holdMs: 600 };
  const hit: Act = { kind: "hit", element: "frost", start: 1000, holdMs: 0 };

  it("breathes at rest, with no light", () => {
    const rest = lookAt("ashMage", [], 900, options);
    expect(rest.rim).toBe(0);
    expect(rest.rimElement).toBeNull();
    expect(rest.recoil).toBe(0);
    expect(rest.weaponGlow).toBe(0);
    expect(Math.abs(rest.pose.hood?.r ?? 0)).toBeLessThanOrEqual(BREATH.ashMage.hood?.r ?? 0);
    expect(lookAt("ashMage", [], 900, { reduced: true, breathPhase: 0 }).pose).toEqual({});
  });

  it("raises the weapon in the launch and lights the caster until the impact", () => {
    const launched = lookAt("ashMage", [cast], 1000 + TIMING.raiseMs, options);
    expect(Math.abs((launched.pose.arm?.r ?? 0) + 93)).toBeLessThan(3);
    expect(Math.abs((launched.pose.staff?.r ?? 0) - 110)).toBeLessThan(2);
    expect(launched.rim).toBe(1);
    expect(launched.rimElement).toBe("fire");
    expect(launched.weaponGlow).toBeCloseTo(1);
    expect(launched.glowElement).toBe("fire");
    expect(launched.pool).toBeGreaterThan(0);
    expect(TIMING.raiseMs).toBeGreaterThanOrEqual(motion.launchMs.min);
    expect(TIMING.raiseMs).toBeLessThanOrEqual(motion.launchMs.max);

    expect(castImpact(cast)).toBe(1000 + TIMING.raiseMs + 600);
    const flying = lookAt("ashMage", [cast], castImpact(cast) - 1, options);
    expect(flying.rim).toBe(1);
    const after = lookAt("ashMage", [cast], castImpact(cast) + TIMING.fadeMs, options);
    expect(after.rim).toBe(0);
    const done = lookAt("ashMage", [cast], actEnd(cast), { reduced: true, breathPhase: 0 });
    expect(done.pose).toEqual({});
  });

  it("throws the target back 6–8 px and brings it back in 300 ms, its outline flashing", () => {
    const out = lookAt("frostKnight", [hit], 1000 + TIMING.recoilOutMs, options);
    expect(out.recoil).toBeCloseTo(RECOIL_PX);
    expect(out.rim).toBeGreaterThan(0.5);
    expect(out.rimElement).toBe("frost");
    const first = lookAt("frostKnight", [hit], 1000, options);
    expect(first.rimHot).toBe(1);
    expect(first.rim).toBe(1);
    const back = lookAt("frostKnight", [hit], 1000 + 300 - 1, options);
    expect(back.recoil).toBeLessThan(0.1);
    expect(TIMING.recoilOutMs + TIMING.recoilBackMs).toBe(300);
    expect(actEnd(hit)).toBe(1300);
  });

  it("keeps the meaning and drops the movement with reduced motion", () => {
    const reduced = { reduced: true, breathPhase: 0 };
    const out = lookAt("frostKnight", [hit], 1000 + TIMING.recoilOutMs, reduced);
    expect(out.recoil).toBe(0);
    for (const piece of Object.values(out.pose)) expect(piece).toEqual({ r: 0, x: 0, y: 0 });
    expect(out.rim).toBeGreaterThan(0.5);
    // The weapon is up at once: no turning.
    const raised = lookAt("ashMage", [cast], 1001, reduced);
    expect(raised.pose.staff?.r).toBe(110);
  });

  it("lets the damage number rise 16 px and go out in 900 ms", () => {
    expect(TIMING.damageNumberMs).toBe(900);
    expect(damageNumberLook(0, false)).toEqual({ rise: 0, alpha: 1 });
    expect(damageNumberLook(900, false)).toEqual({ rise: DAMAGE_NUMBER.rise, alpha: 0 });
    expect(damageNumberLook(300, false).alpha).toBe(1);
    expect(damageNumberLook(600, true).rise).toBe(0);
  });
});

describe("plan (drawShapes)", () => {
  const fire = { color: 0xff9a4d, alpha: 1 } as const;

  it("puts the lights in the shared blur and keeps the other shapes in order", () => {
    const shapes: Shape[] = [
      { kind: "light", x: 1, y: 2, radius: 30, color: fire.color, alpha: 0.8 },
      { kind: "circle", x: 0, y: 0, radius: 4, fill: { ...fire, blend: "add" } },
      { kind: "polygon", points: [0, 0, 1, 0, 1, 1], fill: { ...fire, blend: "add" } },
      {
        kind: "polygon",
        points: [0, 0, 1, 0, 1, 1],
        fill: { ...fire, blend: "normal" },
        stroke: { ...fire, blend: "add", width: 2 },
      },
      { kind: "polyline", points: [0, 0, 5, 5], stroke: { ...fire, blend: "add", width: 1 } },
      { kind: "light", x: 3, y: 4, radius: 0, color: fire.color, alpha: 1 },
      { kind: "circle", x: 0, y: 0, radius: 4, fill: { ...fire, alpha: 0, blend: "normal" } },
    ];
    const plan = planFrame(shapes);
    expect(plan.lights).toEqual([{ x: 1, y: 2, radius: 30, color: fire.color, alpha: 0.8 }]);
    expect(plan.runs.map((run) => [run.blend, run.ops.length])).toEqual([
      ["add", 2],
      ["normal", 1],
      ["add", 2],
    ]);
    expect("stroke" in (plan.runs[2]?.ops[0] ?? {})).toBe(true);
    expect(plan.drawn).toBe(shapes.length);
    expect(plan.dropped).toBe(0);
  });

  it("draws at most ~300 shapes a frame and counts the rest", () => {
    const many: Shape[] = Array.from({ length: 350 }, (_, i) => ({
      kind: "circle",
      x: i,
      y: 0,
      radius: 1,
      fill: { ...fire, blend: "add" },
    }));
    const plan = planFrame(many);
    expect(MAX_SHAPES).toBe(300);
    expect(plan.drawn).toBe(300);
    expect(plan.dropped).toBe(50);
    expect(plan.runs).toHaveLength(1);
    expect(planFrame([]).runs).toEqual([]);
  });

  it("makes a soft light of rings that add up to its alpha", () => {
    const rings = lightRings({ x: 0, y: 0, radius: 30, color: 0, alpha: 0.9 });
    expect(rings.map((ring) => ring.radius)).toEqual([30, 20, 10]);
    expect(rings.reduce((sum, ring) => sum + ring.alpha, 0)).toBeCloseTo(0.9);
  });
});

describe("palette", () => {
  it("reads every colour from the tokens", () => {
    expect(tone("sky")).toBe(0x0e0c16);
    expect(elementTone("fire", "deep")).toBe(0xff7a3d);
    expect(elementTone("frost", "core")).toBe(0xe3f4ff);
    expect(mixColor(0x000000, 0xffffff, 0.5)).toBe(0x808080);
    expect(mixColor(0xff9a4d, 0xffe2a8, 0)).toBe(0xff9a4d);
    expect(mixColor(0xff9a4d, 0xffe2a8, 1)).toBe(0xffe2a8);
  });
});

describe("fitting the stage under a HUD", () => {
  it("without a HUD fits the whole stage, centred", () => {
    expect(fitStage(1440, 900)).toEqual({ scale: 1.125, x: 0, y: 45 });
  });

  it("keeps the fighters' band between the covered strips, never larger than the whole stage", () => {
    for (const [width, height] of [
      [1440, 900],
      [1280, 720],
      [1920, 1080],
    ] as const) {
      const reserve = { top: 188, bottom: 314 };
      const { scale, y } = fitStage(width, height, reserve);
      expect(scale).toBeLessThanOrEqual(Math.min(width / STAGE.width, height / STAGE.height));
      expect(y + FIGHTERS_BAND.top * scale).toBeGreaterThanOrEqual(reserve.top - 0.001);
      expect(y + FIGHTERS_BAND.bottom * scale).toBeLessThanOrEqual(height - reserve.bottom + 0.001);
    }
  });
});
