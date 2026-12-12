<script lang="ts">
/**
 * A class portrait in direction A (docs/design-system/visual-direction.md): flat planes in the
 * surface tones, light only on the magic points (the Mage's eyes and crystal, the Knight's visor
 * and blade edge), in the element's main tone, or its core when lit. Decorative.
 */
import { CLASSES, type ClassId } from "@arena/runes";

interface Props {
  classId: ClassId;
  /** Drawn size in px: 54 inside the 64 px plate portrait, 160 on the class card. */
  size: number;
  /** The magic points light up in the element's core (the chosen class card). */
  lit?: boolean;
}

let { classId, size, lit = false }: Props = $props();
const element = $derived(CLASSES[classId].element);
</script>

<svg
  class="portrait {element}"
  class:lit
  width={size}
  height={size}
  viewBox="0 0 100 100"
  aria-hidden="true"
>
  {#if classId === "ashMage"}
    <path class="cloth" d="M18 98 L30 42 Q50 24 70 42 L82 98 Q50 104 18 98Z" />
    <path class="dark" d="M32 46 Q34 14 50 8 Q66 14 68 46 Q50 38 32 46Z" />
    <ellipse class="void" cx="50" cy="34" rx="10" ry="12" />
    <circle class="magic" cx="46" cy="33" r="1.9" />
    <circle class="magic" cx="54" cy="33" r="1.9" />
    <path class="line" d="M76 98 L84 24" />
    <path class="magic" d="M85 8 l6 9 -6 9 -6 -9z" />
  {:else}
    <path class="cloth" d="M12 98 L17 64 Q26 50 40 48 L60 48 Q74 50 83 64 L88 98Z" />
    <path class="dark" d="M34 52 L32 25 Q50 6 68 25 L66 52 Q50 58 34 52Z" />
    <path class="magic-line" d="M38 32 H62" />
    <path class="line thin" d="M50 35 V50" />
    <path class="line blade" d="M79 94 L87 20" />
    <path class="magic-line" d="M82.5 88 L89.5 24" />
    <path class="line" d="M73 86 H92" />
  {/if}
</svg>

<style>
  .portrait {
    display: block;
    flex: none;
    --magic: var(--el-main);
  }
  .fire {
    --el-main: var(--fire);
    --el-core: var(--fire-core);
  }
  .frost {
    --el-main: var(--frost);
    --el-core: var(--frost-core);
  }
  .lit {
    --magic: var(--el-core);
  }
  .cloth {
    fill: var(--panel-raised);
    stroke: var(--border-strong);
    stroke-width: 2;
  }
  .dark {
    fill: var(--panel);
    stroke: var(--border-strong);
    stroke-width: 2;
  }
  .void {
    fill: var(--bg);
  }
  .line {
    fill: none;
    stroke: var(--border-strong);
    stroke-width: 3;
    stroke-linecap: round;
  }
  .line.thin {
    stroke-width: 2;
  }
  .line.blade {
    stroke-width: 5;
  }
  .magic {
    fill: var(--magic);
  }
  .magic-line {
    fill: none;
    stroke: var(--magic);
    stroke-width: 2.5;
    stroke-linecap: round;
  }
</style>
