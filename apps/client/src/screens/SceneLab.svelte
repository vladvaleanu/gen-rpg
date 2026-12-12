<script lang="ts">
/**
 * /scena-lab (PR 7.1, #26): the arena with both classes on stage, to judge the drawing and to measure
 * the frame time. Buttons play each part of the scene alone (rest, cast, hit, a light travelling from
 * the caster to the target, a dense test display list through `drawShapes`); the readout shows the
 * frame times of the last 5 s. The spell drawn here is a stand-in: the effects come in 7.2.
 */
import { CLASSES, type ClassId, catalog, type ElementId } from "@arena/runes";
import { onMount } from "svelte";
import Button from "../components/Button.svelte";
import Panel from "../components/Panel.svelte";
import { ro } from "../copy/ro";
import Arena from "../scene/Arena.svelte";
import { TIMING } from "../scene/animation";
import type { ArenaScene, SceneStats } from "../scene/arena-scene";
import { type FighterSpec, opposite, type Side, spellFrom, spellTo } from "../scene/layout";
import { motion } from "../theme/tokens";
import type { Frame } from "../vfx/display-list";
import {
  flightFrame,
  impactFrame,
  LAB_FLIGHT_MS,
  mergeFrames,
  testFrame,
} from "./scene-lab/frames";

let swapped = $state(false);
let reduced = $state(false);
let testOn = $state(false);
let scene: ArenaScene | null = $state.raw(null);
let stats: SceneStats | null = $state.raw(null);

const fighters: readonly FighterSpec[] = $derived(
  swapped
    ? [
        { classId: "frostKnight", side: "left" },
        { classId: "ashMage", side: "right" },
      ]
    : [
        { classId: "ashMage", side: "left" },
        { classId: "frostKnight", side: "right" },
      ],
);

const classOn = (side: Side): ClassId =>
  fighters.find((fighter) => fighter.side === side)?.classId ?? "ashMage";
/** The side of the fighter whose element this is: fire is the Mage's, frost the Knight's. */
const sideOf = (element: ElementId): Side =>
  fighters.find((fighter) => CLASSES[fighter.classId].element === element)?.side ?? "left";

/** A sample number, from the catalog: a projectile's damage. */
const sampleDamage = catalog.forms.projectile.damage;

interface Travel {
  readonly element: ElementId;
  readonly caster: Side;
  readonly start: number;
  landed: boolean;
}
let travel: Travel | null = null;

function frameAt(now: number, current: ArenaScene): Frame | null {
  let frame = testOn ? testFrame(now) : null;
  if (!travel) return frame;
  const flight = current.reducedMotion ? 0 : LAB_FLIGHT_MS;
  const t = now - travel.start - TIMING.raiseMs;
  const target = opposite(travel.caster);
  const to = spellTo(classOn(target), target);
  if (t >= 0 && t < flight) {
    const from = spellFrom(classOn(travel.caster), travel.caster);
    frame = mergeFrames(frame, flightFrame(from, to, travel.element, t));
  } else if (t >= flight) {
    if (!travel.landed) {
      travel.landed = true;
      current.hit(target, travel.element);
      current.damage(target, sampleDamage, travel.element);
    }
    const since = t - flight;
    if (since < motion.impactMs) frame = mergeFrames(frame, impactFrame(to, travel.element, since));
    else travel = null;
  }
  return frame;
}

onMount(() => {
  let raf = requestAnimationFrame(function step(now) {
    raf = requestAnimationFrame(step);
    if (scene) scene.showFrame(frameAt(now, scene), travel?.caster ?? "left");
  });
  const poll = setInterval(() => {
    stats = scene ? scene.stats() : null;
  }, 250);
  return () => {
    cancelAnimationFrame(raf);
    clearInterval(poll);
  };
});

function cast(element: ElementId) {
  scene?.cast(sideOf(element), element, LAB_FLIGHT_MS);
}

function hit(element: ElementId) {
  const target = opposite(sideOf(element));
  scene?.hit(target, element);
  scene?.damage(target, sampleDamage, element);
}

function fly(element: ElementId) {
  if (!scene) return;
  const caster = sideOf(element);
  scene.cast(caster, element, scene.reducedMotion ? 0 : LAB_FLIGHT_MS);
  travel = { element, caster, start: performance.now(), landed: false };
}

function rest() {
  travel = null;
  testOn = false;
  scene?.rest();
}

function swap() {
  travel = null;
  swapped = !swapped;
}

const number = new Intl.NumberFormat("ro-RO", { maximumFractionDigits: 1 });
const ms = (value: number | undefined) => ro.sceneLab.ms(number.format(value ?? 0));

function readoutOf(current: SceneStats | null): [string, string][] {
  if (!current) return [];
  return [
    [ro.sceneLab.fps, number.format(Math.round(current.fps))],
    [ro.sceneLab.frameAvg, ms(current.frameAvgMs)],
    [ro.sceneLab.frameWorst, ms(current.frameWorstMs)],
    [ro.sceneLab.workAvg, ms(current.workAvgMs)],
    [ro.sceneLab.workWorst, ms(current.workWorstMs)],
    [ro.sceneLab.shapes, ro.sceneLab.shapesValue(current.shapes, current.dropped)],
  ];
}
const readout = $derived(readoutOf(stats));
</script>

<main class="lab" data-screen="scena-lab">
  <header class="intro">
    <h1>{ro.sceneLab.title}</h1>
    <p>{ro.sceneLab.intro}</p>
    <p>
      {ro.sceneLab.sides(CLASSES[classOn("left")].label, CLASSES[classOn("right")].label)}
    </p>
  </header>

  <div class="stage">
    <Arena
      {fighters}
      reducedMotion={reduced ? true : null}
      onready={(created) => {
        scene = created;
      }}
    />
  </div>

  <div class="panels">
    <Panel title={ro.sceneLab.controls}>
      <div class="buttons">
        <Button label={ro.sceneLab.rest} onclick={rest} />
        <Button label={ro.sceneLab.castFire} onclick={() => cast("fire")} />
        <Button label={ro.sceneLab.castFrost} onclick={() => cast("frost")} />
        <Button label={ro.sceneLab.hitFire} onclick={() => hit("fire")} />
        <Button label={ro.sceneLab.hitFrost} onclick={() => hit("frost")} />
        <Button label={ro.sceneLab.travelFire} onclick={() => fly("fire")} />
        <Button label={ro.sceneLab.travelFrost} onclick={() => fly("frost")} />
        <Button
          label={ro.sceneLab.testList}
          pressed={testOn}
          onclick={() => {
            testOn = !testOn;
          }}
        />
        <Button label={ro.sceneLab.swap} onclick={swap} />
        <Button
          label={ro.sceneLab.reducedMotion}
          pressed={reduced}
          onclick={() => {
            reduced = !reduced;
          }}
        />
      </div>
    </Panel>

    <Panel title={ro.sceneLab.measure} info={ro.sceneLab.window(5)}>
      <dl
        class="readout"
        data-readout
        data-frames={stats?.frames ?? 0}
        data-frame-avg={stats?.frameAvgMs ?? 0}
        data-frame-worst={stats?.frameWorstMs ?? 0}
        data-work-avg={stats?.workAvgMs ?? 0}
        data-work-worst={stats?.workWorstMs ?? 0}
      >
        {#each readout as [term, value] (term)}
          <div>
            <dt>{term}</dt>
            <dd>{value}</dd>
          </div>
        {/each}
      </dl>
      <div class="buttons">
        <Button label={ro.sceneLab.remeasure} onclick={() => scene?.resetStats()} />
      </div>
    </Panel>
  </div>
</main>

<style>
  .lab {
    min-height: 100vh;
    max-width: 1328px;
    margin: 0 auto;
    padding: 0 var(--space-6) var(--space-12);
    color: var(--text);
    font: var(--type-body);
  }
  .intro {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    padding: var(--space-8) 0 var(--space-6);
  }
  h1 {
    margin: 0;
    font: var(--type-title-lg);
    letter-spacing: var(--type-title-lg-tracking);
  }
  .intro p {
    margin: 0;
    max-width: 720px;
    font: var(--type-ui);
    font-weight: 400;
    color: var(--text-muted);
  }
  .stage {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 9;
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    overflow: hidden;
  }
  .panels {
    display: grid;
    grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
    gap: var(--space-6);
    margin-top: var(--space-6);
  }
  .buttons {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
  }
  .readout {
    display: grid;
    gap: var(--space-2);
    margin: 0 0 var(--space-4);
  }
  .readout div {
    display: flex;
    justify-content: space-between;
    gap: var(--space-4);
  }
  dt {
    font: var(--type-ui);
    font-weight: 400;
    color: var(--text-muted);
  }
  dd {
    margin: 0;
    font: var(--type-num-md);
    color: var(--text);
  }
</style>
