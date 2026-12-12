<script lang="ts">
/**
 * One state of a component in /ui-lab, captioned with the state's name from the states table of
 * components.md (quoted as written there, so it is not player copy and not in `ro`).
 */
import type { Snippet } from "svelte";

interface Props {
  /** The state's name, from components.md. */
  label: string;
  /** Over the arena's sky, for the pieces of the HUD that sit on the scene. */
  scene?: boolean;
  /** Room above for a floating tooltip forced open. */
  tooltipRoom?: boolean;
  /** A fixed width, in px, for pieces that stretch. */
  width?: number;
  /** Spans the whole row. */
  full?: boolean;
  children: Snippet;
}

let { label, scene = false, tooltipRoom = false, width, full = false, children }: Props = $props();
</script>

<div class="state" class:full style:width={width === undefined ? undefined : `${width}px`}>
  <p class="label">{label}</p>
  <div class="body" class:scene class:fixed={width !== undefined} class:tooltip-room={tooltipRoom}>
    {@render children()}
  </div>
</div>

<style>
  .state {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    min-width: 0;
    max-width: 100%;
  }
  .full {
    flex-basis: 100%;
  }
  .label {
    margin: 0;
    font: var(--type-caption);
    color: var(--text-muted);
  }
  .body {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-3);
  }
  .scene {
    padding: var(--space-4);
    background: var(--sky);
    border-radius: var(--radius-lg);
  }
  /* A fixed width: the piece stretches to it (bars, panels, fields). */
  .fixed {
    align-items: stretch;
  }
  .tooltip-room {
    align-items: center;
    padding-top: 132px;
  }
</style>
