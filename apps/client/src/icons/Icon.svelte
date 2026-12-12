<script lang="ts">
/**
 * One working icon, in `currentColor`. Always decorative: the component next to it carries the
 * words (an accessible name or visible text), as foundations.md asks.
 */
import { ICONS, type IconName } from "./icons";

interface Props {
  name: IconName;
  /** 24 px on the grid; 16 px in chips. The stroke stays 1.8 px at every size. */
  size?: number;
}

let { name, size = 24 }: Props = $props();
</script>

<svg class="icon" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
  {#each ICONS[name] as part, index (index)}
    {#if typeof part === "string"}
      <path d={part} />
    {:else}
      <path d={part.d} stroke-dasharray={part.dash} transform={part.transform} />
    {/if}
  {/each}
</svg>

<style>
  .icon {
    display: block;
    flex: none;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  path {
    vector-effect: non-scaling-stroke;
  }
</style>
