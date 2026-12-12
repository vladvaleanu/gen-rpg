import { CLASSES, type ElementId } from "@arena/runes";
import {
  Application,
  Container,
  type FillGradient,
  Sprite,
  Text,
  Texture,
  type Ticker,
  UPDATE_PRIORITY,
} from "pixi.js";
import { ro } from "../copy/ro";
import { fonts, typeScale } from "../theme/tokens";
import type { Frame, Point } from "../vfx/display-list";
import { type Act, actEnd, damageNumberLook, type FighterLook, lookAt, TIMING } from "./animation";
import { drawBackdrop } from "./backdrop";
import { drawShapes, ShapeLayers } from "./draw-shapes";
import { FighterView, rimGradient } from "./fighter";
import {
  damageNumberAt,
  drawingToStage,
  type FighterSpec,
  fitStage,
  GROUND_LIGHT,
  GROUND_Y,
  opposite,
  type Reserve,
  type Side,
} from "./layout";
import { elementTone, tone } from "./palette";
import type { LightOp } from "./plan";
import { worldPoint } from "./pose";
import { RIGS } from "./rigs";

/**
 * The arena scene (PR 7.1, issue #26): the backdrop, the two fighters as cut-out rigs, the light of
 * magic and the target's reaction, in PixiJS. The scene only shows: it is told to cast, to be hit, to
 * show a number or a VFX frame, and animates it (docs/design-system/motion.md). It never decides
 * anything about a turn.
 *
 * The stage is 1280 × 720 (src/vfx/display-list.ts), fitted whole into the host element and centred;
 * the backdrop runs past it. The scene pauses while the page or the element is hidden.
 */

export interface SceneStats {
  /** Frames drawn since the scene started. */
  readonly frames: number;
  readonly fps: number;
  /** Time between two frames, over the window: average and worst. */
  readonly frameAvgMs: number;
  readonly frameWorstMs: number;
  /** The scene's own time in a frame (update and draw calls, on the main thread). */
  readonly workAvgMs: number;
  readonly workWorstMs: number;
  /** Shapes of the current VFX frame drawn, and past the budget. */
  readonly shapes: number;
  readonly dropped: number;
  readonly windowMs: number;
}

export interface SceneOptions {
  readonly fighters: readonly FighterSpec[];
  /** Overrides the system's `prefers-reduced-motion` (the lab's toggle); null follows the system. */
  readonly reducedMotion?: boolean | null;
}

const STATS_WINDOW_MS = 5000;
/** The Cinzel damage number's outline, in px: dark, so it reads on any light. */
const DAMAGE_OUTLINE = 6;

interface DamageNumber {
  readonly text: Text;
  readonly start: number;
  readonly at: Point;
}

/** A soft white disc, transparent at its edge: the light on the ground, tinted by the element. */
function groundLightTexture(): Texture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (context) {
    // White mask only: the colour comes from the tint (an element's deep tone).
    const gradient = context.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2,
    );
    gradient.addColorStop(0, "rgba(255, 255, 255, 1)");
    gradient.addColorStop(0.45, "rgba(255, 255, 255, 0.55)");
    gradient.addColorStop(1, "rgba(255, 255, 255, 0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
  }
  return Texture.from(canvas);
}

export class ArenaScene {
  private readonly app: Application;
  private readonly host: HTMLElement;
  private readonly world = new Container({ label: "world" });
  private readonly shadows = new Container({ label: "shadows" });
  private readonly groundLights = new Container({ label: "ground-lights" });
  private readonly fighterLayer = new Container({ label: "fighters" });
  private readonly numbers = new Container({ label: "damage-numbers" });
  private readonly vfx = new ShapeLayers();
  private readonly lightTexture: Texture;
  private readonly spellLight: Sprite;
  private readonly gradients: Record<1 | -1, FillGradient>;
  private readonly fighters = new Map<Side, FighterView>();
  private readonly acts = new Map<Side, Act[]>();
  private readonly damageNumbers: DamageNumber[] = [];
  private readonly cleanups: (() => void)[] = [];

  private sceneTime = 0;
  private frame: Frame | null = null;
  private frameCaster: Side = "left";
  private frameDirty = true;
  private lastLights = 0;
  private forcedReduced: boolean | null;
  private systemReduced = false;
  private pageVisible = true;
  private onScreen = true;
  private scale = 1;
  private offset: Point = { x: 0, y: 0 };
  private reserve: Reserve = { top: 0, bottom: 0 };
  private destroyed = false;

  private frameCount = 0;
  private workStart = 0;
  private samples: { at: number; interval: number; work: number }[] = [];
  private lastPlan = { drawn: 0, dropped: 0 };

  /** Creates the PixiJS application inside `host` and starts the scene. Rejects without WebGL. */
  static async create(host: HTMLElement, options: SceneOptions): Promise<ArenaScene> {
    const app = new Application();
    await app.init({
      background: tone("sky"),
      antialias: true,
      autoDensity: true,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
      width: Math.max(1, host.clientWidth),
      height: Math.max(1, host.clientHeight),
      preference: "webgl",
    });
    // The damage number is in Cinzel: make sure the face is there before the first one is drawn.
    await document.fonts
      ?.load(`700 ${typeScale.damage.size}px "${fonts.display.family}"`)
      .catch(() => []);
    try {
      return new ArenaScene(app, host, options);
    } catch (error) {
      app.destroy({ removeView: true }, { children: true });
      throw error;
    }
  }

  private constructor(app: Application, host: HTMLElement, options: SceneOptions) {
    this.app = app;
    this.host = host;
    this.forcedReduced = options.reducedMotion ?? null;
    this.lightTexture = groundLightTexture();
    this.gradients = { 1: rimGradient(1), [-1]: rimGradient(-1) } as Record<1 | -1, FillGradient>;

    const canvas = app.canvas;
    canvas.style.display = "block";
    canvas.setAttribute("aria-hidden", "true");
    host.appendChild(canvas);

    this.spellLight = new Sprite({
      texture: this.lightTexture,
      anchor: 0.5,
      blendMode: "add",
      visible: false,
    });
    this.spellLight.width = GROUND_LIGHT.rx * 2;
    this.spellLight.height = GROUND_LIGHT.ry * 2;
    this.groundLights.addChild(this.spellLight);

    this.world.addChild(
      drawBackdrop(),
      this.shadows,
      this.groundLights,
      this.fighterLayer,
      this.vfx.lights,
      this.vfx.shapes,
      this.numbers,
    );
    app.stage.addChild(this.world);

    this.setFighters(options.fighters);
    this.watch();
    this.fit();

    app.ticker.add(this.beginFrame, this, UPDATE_PRIORITY.HIGH);
    app.ticker.add(this.update, this, UPDATE_PRIORITY.NORMAL);
    app.ticker.add(this.endFrame, this, UPDATE_PRIORITY.UTILITY);
  }

  /** The fighters on stage; a fighter whose class and side stay the same is kept as it is. */
  setFighters(specs: readonly FighterSpec[]): void {
    const wanted = new Map(specs.map((spec) => [spec.side, spec]));
    for (const [side, view] of this.fighters) {
      const spec = wanted.get(side);
      if (!spec || spec.classId !== view.spec.classId) {
        view.destroy();
        this.fighters.delete(side);
        this.acts.delete(side);
      }
    }
    for (const spec of specs) {
      if (this.fighters.has(spec.side)) continue;
      const layers = {
        shadows: this.shadows,
        groundLights: this.groundLights,
        fighters: this.fighterLayer,
      };
      const gradient = this.gradients[RIGS[spec.classId].faces];
      this.fighters.set(spec.side, new FighterView(spec, layers, gradient, this.lightTexture));
    }
    // The fighter on the left is drawn first, so the order never depends on who arrived first.
    const ordered = [...this.fighterLayer.children].sort((a, b) => (a.label < b.label ? -1 : 1));
    if (ordered.length > 0) {
      this.fighterLayer.removeChildren();
      this.fighterLayer.addChild(...ordered);
    }
  }

  /** The element a fighter's own spells are in, from its class. */
  elementOf(side: Side): ElementId {
    const view = this.fighters.get(side);
    return view ? CLASSES[view.spec.classId].element : "fire";
  }

  /**
   * The fighter on `side` raises its weapon and holds it for `flightMs`, until the impact; its
   * outline is lit the whole time and its weapon pulses. Returns the time to the impact, in ms.
   */
  cast(side: Side, element: ElementId = this.elementOf(side), flightMs = 600): number {
    this.play(side, { kind: "cast", element, start: this.sceneTime, holdMs: flightMs });
    return TIMING.raiseMs + flightMs;
  }

  /** The fighter on `side` is hit: it recoils and its outline flashes in the element's colour. */
  hit(side: Side, element: ElementId): void {
    this.play(side, { kind: "hit", element, start: this.sceneTime, holdMs: 0 });
  }

  /** The damage number over the fighter on `side`, in Cinzel with a dark outline. */
  damage(side: Side, amount: number, element: ElementId): void {
    const view = this.fighters.get(side);
    if (!view) return;
    const text = new Text({
      text: ro.battle.damageNumber(amount),
      anchor: { x: 0.5, y: 1 },
      resolution: this.textResolution(),
      style: {
        fontFamily: [fonts.display.family, "Georgia", "serif"],
        fontSize: typeScale.damage.size,
        fontWeight: String(typeScale.damage.weight) as "700",
        fill: elementTone(element, "core"),
        stroke: { color: tone("bg"), width: DAMAGE_OUTLINE, join: "round" },
      },
    });
    const at = damageNumberAt(view.spec.classId, side);
    text.position.set(at.x, at.y);
    this.numbers.addChild(text);
    this.damageNumbers.push({ text, start: this.sceneTime, at });
  }

  /**
   * A VFX frame to show until the next one (null clears it). `caster` names the side the frame's
   * spell comes from, for its cue: the flash on the "target" lands on the other side.
   */
  showFrame(frame: Frame | null, caster: Side = "left"): void {
    if (frame === null && this.frame === null) return;
    this.frame = frame;
    this.frameCaster = caster;
    this.frameDirty = true;
  }

  /** Every fighter back to rest, every number gone. */
  rest(): void {
    this.acts.clear();
    for (const number of this.damageNumbers) number.text.destroy();
    this.damageNumbers.length = 0;
  }

  /** Forces reduced motion on or off; null follows the system's setting. */
  setReducedMotion(value: boolean | null): void {
    this.forcedReduced = value;
  }

  get reducedMotion(): boolean {
    return this.forcedReduced ?? this.systemReduced;
  }

  /** Scene time, in ms: it stops during a hit-stop and while the scene is paused. */
  get time(): number {
    return this.sceneTime;
  }

  get running(): boolean {
    return this.app.ticker.started;
  }

  stats(): SceneStats {
    const samples = this.samples;
    const count = samples.length;
    let intervalSum = 0;
    let intervalWorst = 0;
    let workSum = 0;
    let workWorst = 0;
    for (const sample of samples) {
      intervalSum += sample.interval;
      intervalWorst = Math.max(intervalWorst, sample.interval);
      workSum += sample.work;
      workWorst = Math.max(workWorst, sample.work);
    }
    const frameAvgMs = count ? intervalSum / count : 0;
    return {
      frames: this.frameCount,
      fps: frameAvgMs > 0 ? 1000 / frameAvgMs : 0,
      frameAvgMs,
      frameWorstMs: intervalWorst,
      workAvgMs: count ? workSum / count : 0,
      workWorstMs: workWorst,
      shapes: this.lastPlan.drawn,
      dropped: this.lastPlan.dropped,
      windowMs: STATS_WINDOW_MS,
    };
  }

  /** Clears the measurement window. */
  resetStats(): void {
    this.samples = [];
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    for (const cleanup of this.cleanups) cleanup();
    this.app.ticker.stop();
    for (const view of this.fighters.values()) view.destroy();
    this.fighters.clear();
    this.vfx.destroy();
    this.app.destroy({ removeView: true }, { children: true });
    this.lightTexture.destroy(true);
    this.gradients[1].destroy();
    this.gradients[-1].destroy();
  }

  private play(side: Side, act: Act): void {
    if (!this.fighters.has(side)) return;
    const list = (this.acts.get(side) ?? []).filter((old) => actEnd(old) > this.sceneTime);
    // A new act of the same kind replaces the old one: a second cast does not stack on the first.
    this.acts.set(side, [...list.filter((old) => old.kind !== act.kind), act]);
  }

  private textResolution(): number {
    return Math.max(1, Math.ceil(this.app.renderer.resolution * this.scale * 2) / 2);
  }

  /** Listens to the window, the page and the element: size, visibility, reduced motion. */
  private watch(): void {
    const resize = new ResizeObserver(() => this.fit());
    resize.observe(this.host);
    this.cleanups.push(() => resize.disconnect());

    const onVisibility = () => {
      this.pageVisible = document.visibilityState !== "hidden";
      this.syncRunning();
    };
    document.addEventListener("visibilitychange", onVisibility);
    this.cleanups.push(() => document.removeEventListener("visibilitychange", onVisibility));
    onVisibility();

    if ("IntersectionObserver" in window) {
      const seen = new IntersectionObserver((entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        this.onScreen = entry.isIntersecting;
        this.syncRunning();
      });
      seen.observe(this.host);
      this.cleanups.push(() => seen.disconnect());
    }

    const query = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (query) {
      this.systemReduced = query.matches;
      const onChange = (event: MediaQueryListEvent) => {
        this.systemReduced = event.matches;
      };
      query.addEventListener("change", onChange);
      this.cleanups.push(() => query.removeEventListener("change", onChange));
    }
  }

  private syncRunning(): void {
    if (this.destroyed) return;
    const run = this.pageVisible && this.onScreen;
    if (run && !this.app.ticker.started) this.app.ticker.start();
    if (!run && this.app.ticker.started) this.app.ticker.stop();
  }

  /** The strips of the host a HUD covers: the fighters are framed between them (layout.ts). */
  setReserve(reserve: Reserve): void {
    if (reserve.top === this.reserve.top && reserve.bottom === this.reserve.bottom) return;
    this.reserve = reserve;
    this.fit();
  }

  /** Fits the stage in the host: whole and centred, or the fighters between the HUD's strips. */
  private fit(): void {
    const width = this.host.clientWidth;
    const height = this.host.clientHeight;
    if (width < 1 || height < 1) return;
    if (this.app.renderer.width !== width || this.app.renderer.height !== height) {
      this.app.renderer.resize(width, height);
    }
    const fitted = fitStage(width, height, this.reserve);
    this.scale = fitted.scale;
    this.offset = { x: fitted.x, y: fitted.y };
    this.world.scale.set(this.scale);
    this.place({ x: 0, y: 0 });
    // A resize while paused still shows the right picture.
    if (!this.app.ticker.started) this.app.render();
  }

  private place(shake: Point): void {
    this.world.position.set(
      this.offset.x + shake.x * this.scale,
      this.offset.y + shake.y * this.scale,
    );
  }

  private beginFrame(): void {
    this.workStart = performance.now();
  }

  private endFrame(ticker: Ticker): void {
    const now = performance.now();
    this.frameCount++;
    const interval = ticker.elapsedMS;
    // The first frame after a pause measures the pause, not a frame.
    if (interval > 0 && interval < 1000) {
      this.samples.push({ at: now, interval, work: now - this.workStart });
    }
    while (this.samples.length > 0 && (this.samples[0]?.at ?? now) < now - STATS_WINDOW_MS) {
      this.samples.shift();
    }
  }

  private update(ticker: Ticker): void {
    const reduced = this.reducedMotion;
    const cue = this.frame?.cue ?? {};
    const holding = cue.hitStop === true && !reduced;
    if (!holding) this.sceneTime += ticker.deltaMS;
    const now = this.sceneTime;

    this.place(reduced ? { x: 0, y: 0 } : (cue.shake ?? { x: 0, y: 0 }));

    const extraLights: LightOp[] = [];
    const flashSide = cue.flash
      ? cue.flash.side === "caster"
        ? this.frameCaster
        : opposite(this.frameCaster)
      : null;
    for (const [side, view] of this.fighters) {
      const acts = (this.acts.get(side) ?? []).filter((act) => actEnd(act) > now);
      this.acts.set(side, acts);
      // The two fighters breathe out of step.
      const breathPhase = side === "left" ? 0 : 0.37;
      const look = lookAt(view.spec.classId, acts, now, { reduced, breathPhase });
      view.apply(look, flashSide === side ? cue.flash : undefined);
      if (look.weaponGlow > 0 && look.glowElement) {
        extraLights.push(this.weaponLight(side, look));
      }
    }

    const ground = cue.groundLight;
    if (ground && ground.alpha > 0) {
      this.spellLight.visible = true;
      this.spellLight.position.set(ground.x, GROUND_Y);
      this.spellLight.tint = ground.color;
      this.spellLight.alpha = Math.min(1, ground.alpha);
    } else {
      this.spellLight.visible = false;
    }

    if (this.frameDirty || extraLights.length > 0 || this.lastLights > 0) {
      const plan = drawShapes(this.vfx, this.frame?.shapes ?? [], extraLights);
      this.lastPlan = { drawn: plan.drawn, dropped: plan.dropped };
      this.lastLights = extraLights.length;
      this.frameDirty = false;
    }

    for (let i = this.damageNumbers.length - 1; i >= 0; i--) {
      const number = this.damageNumbers[i];
      if (!number) continue;
      const t = now - number.start;
      if (t >= TIMING.damageNumberMs) {
        number.text.destroy();
        this.damageNumbers.splice(i, 1);
        continue;
      }
      const look = damageNumberLook(t, reduced);
      number.text.position.set(number.at.x, number.at.y - look.rise);
      number.text.alpha = look.alpha;
    }
  }

  /** The pulse on the weapon: a light at the crystal or the sword's tip, as it is posed now. */
  private weaponLight(side: Side, look: FighterLook): LightOp {
    const classId = this.fighters.get(side)?.spec.classId ?? "ashMage";
    const rig = RIGS[classId];
    const at = drawingToStage(classId, side, worldPoint(rig, look.pose, rig.weapon), look.recoil);
    const element = look.glowElement ?? "fire";
    return {
      x: at.x,
      y: at.y,
      radius: 30 + 16 * look.weaponGlow,
      color: elementTone(element, "main"),
      alpha: 0.85 * look.weaponGlow,
    };
  }
}
