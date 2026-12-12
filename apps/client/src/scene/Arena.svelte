<script lang="ts">
/**
 * The arena (PR 7.1, #26): the PixiJS scene in a box that fills its parent. It fits the stage to
 * the box, pauses while hidden and is destroyed with the component. PixiJS is loaded only when an
 * arena appears, so the screens before the battle stay light. Without WebGL the box keeps the sky's
 * colour and nothing else happens.
 *
 * `onready` hands over the scene, for whoever animates it: the battle's events (8.3), the lab.
 */
import { onMount } from "svelte";
import type { ArenaScene } from "./arena-scene";
import type { FighterSpec } from "./fighters";

interface Props {
  /** The fighters on stage: class and side. */
  fighters: readonly FighterSpec[];
  /** Overrides the system's reduced motion; null follows it. */
  reducedMotion?: boolean | null;
  onready?: (scene: ArenaScene) => void;
}

let { fighters, reducedMotion = null, onready }: Props = $props();

let host: HTMLDivElement | undefined = $state();
let scene: ArenaScene | null = $state.raw(null);

onMount(() => {
  let disposed = false;
  let created: ArenaScene | null = null;
  void (async () => {
    try {
      const { ArenaScene } = await import("./arena-scene");
      if (disposed || !host) return;
      created = await ArenaScene.create(host, { fighters, reducedMotion });
      if (disposed) {
        created.destroy();
        return;
      }
      scene = created;
      onready?.(created);
    } catch (error) {
      console.warn("The arena could not start.", error);
    }
  })();
  return () => {
    disposed = true;
    created?.destroy();
    scene = null;
  };
});

$effect(() => {
  scene?.setFighters(fighters);
});

$effect(() => {
  scene?.setReducedMotion(reducedMotion);
});
</script>

<div class="arena" bind:this={host} data-arena={scene ? "ready" : "starting"}></div>

<style>
  .arena {
    position: absolute;
    inset: 0;
    overflow: hidden;
    background: var(--sky);
  }
</style>
