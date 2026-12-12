<script lang="ts">
/**
 * RuneCircle (docs/design-system/components.md): the incantation's circle with 4 sockets: the
 * channelling, the runes settling, the crack, the ink drawn back. Ink of direction B: outlines,
 * a dotted inner ring. Decorative (aria-hidden): TurnTimer, SpellCard and FailureMessage say the
 * state in words. With reduced motion the circle stands still; only the sockets pulse in opacity.
 */
import type { ElementId, RuneId } from "@arena/runes";
import { ICONS } from "../icons/icons";

interface Props {
  state: "hidden" | "channeling" | "settling" | "ready" | "dissipating" | "retracting";
  element: ElementId;
  /** The kept runes, at most 4: north the form, east the element, south and west the effects. */
  runes?: readonly RuneId[];
  /** The opponent's circle: never any rune. */
  opponent?: boolean;
  /** 120 px in the Grimoire and the HUD, 32 px in TurnTimer. */
  size?: number;
}

let { state, element, runes = [], opponent = false, size = 120 }: Props = $props();

/** North, east, south, west, on a 120 × 120 grid. */
const SOCKETS = [
  [60, 10],
  [110, 60],
  [60, 110],
  [10, 60],
] as const;

const small = $derived(size < 64);
const shown = $derived(opponent || small ? [] : runes.slice(0, SOCKETS.length));
const settled = $derived(state === "settling" || state === "ready");
</script>

{#if state !== "hidden"}
  <svg
    class="circle {state} {element}"
    class:small
    width={size}
    height={size}
    viewBox="0 0 120 120"
    aria-hidden="true"
  >
    <g class="turning">
      <circle class="ring" cx="60" cy="60" r="50" />
      {#if !small}<circle class="inner" cx="60" cy="60" r="38" />{/if}
      {#each SOCKETS as [x, y], index (index)}
        <rect
          class="socket"
          class:dim={settled && !opponent && index >= shown.length}
          x="-8"
          y="-8"
          width="16"
          height="16"
          transform="translate({x} {y}) rotate(45)"
        />
        {#if shown[index]}
          <svg
            class="rune"
            style:--order={index}
            x={x - 7}
            y={y - 7}
            width="14"
            height="14"
            viewBox="0 0 24 24"
          >
            {#each ICONS[shown[index]] as part, p (p)}
              {#if typeof part === "string"}
                <path d={part} />
              {:else}
                <path d={part.d} stroke-dasharray={part.dash} transform={part.transform} />
              {/if}
            {/each}
          </svg>
        {/if}
      {/each}
    </g>
    <circle class="core" cx="60" cy="60" r="5" />
    {#if state === "dissipating"}
      <path class="crack" d="M63 10 L55 33 L66 45 L52 64 L61 81 L55 110" />
      <path class="spark" d="M70 40 l7 -4 M48 66 l-8 3 M64 84 l6 5 M57 22 l-6 -5" />
    {/if}
    {#if state === "retracting"}
      <g class="ink">
        <circle cx="46" cy="74" r="2.2" />
        <circle cx="36" cy="84" r="1.8" />
        <circle cx="27" cy="93" r="1.4" />
        <circle cx="19" cy="101" r="1" />
      </g>
    {/if}
  </svg>
{/if}

<style>
  .circle {
    display: block;
    flex: none;
    overflow: visible;
    color: var(--el-main);
  }
  .fire {
    --el-main: var(--fire);
    --el-core: var(--fire-core);
  }
  .frost {
    --el-main: var(--frost);
    --el-core: var(--frost-core);
  }
  .circle :global(*) {
    vector-effect: non-scaling-stroke;
  }
  .turning {
    transform-origin: 60px 60px;
  }
  .ring {
    fill: none;
    stroke: var(--border-strong);
    stroke-width: 1.5;
  }
  .inner {
    fill: none;
    stroke: var(--border);
    stroke-width: 1;
    stroke-dasharray: 2 5;
  }
  .socket {
    fill: var(--panel-raised);
    stroke: var(--border-strong);
    stroke-width: 1.2;
  }
  .rune {
    fill: none;
    stroke: currentColor;
    stroke-width: 2.2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .core {
    fill: none;
  }

  /* In the ritual the ink takes the element's colour. */
  .channeling .ring,
  .settling .ring,
  .ready .ring,
  .dissipating .ring,
  .channeling .socket,
  .settling .socket,
  .ready .socket {
    stroke: currentColor;
  }
  .channeling .inner,
  .settling .inner,
  .ready .inner {
    stroke: currentColor;
    opacity: 0.5;
  }
  .dim {
    opacity: 0.4;
  }
  .ready .core {
    fill: var(--el-core);
  }

  .dissipating .ring {
    opacity: 0.5;
    stroke-dasharray: 34 6 16 9;
  }
  .dissipating .socket {
    opacity: 0.5;
  }
  .crack {
    fill: none;
    stroke: var(--el-core);
    stroke-width: 1.5;
    stroke-linejoin: round;
  }
  .spark {
    stroke: var(--el-main);
    stroke-width: 1.5;
    stroke-linecap: round;
  }
  .retracting .ring,
  .retracting .socket {
    opacity: 0.45;
  }
  .ink {
    fill: var(--el-core);
  }

  /* The sockets breathe while channelling: opacity only, so it stays with reduced motion. */
  .channeling .socket {
    animation: breathe calc(var(--dur-circle-turn) / 10) ease-in-out infinite alternate;
  }
  /* The crack runs through the circle; the HUD hides it (state "hidden") when it ends. */
  .dissipating .crack,
  .dissipating .spark,
  .dissipating .ring {
    animation: crack var(--dur-dissipate) var(--ease-exit) both;
  }
  .retracting .ink {
    animation: ink-back var(--dur-ink-retract) var(--ease-exit) both;
  }
  @keyframes breathe {
    to {
      opacity: 0.5;
    }
  }
  @keyframes crack {
    from {
      opacity: 0;
    }
  }
  @keyframes ink-back {
    from {
      translate: 14px -14px;
      opacity: 0;
    }
  }
  @keyframes place {
    from {
      opacity: 0;
      scale: 0.6;
    }
  }
  @keyframes spin {
    to {
      rotate: 360deg;
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    .channeling .turning {
      animation: spin var(--dur-circle-turn) linear infinite;
    }
    .settling .rune {
      transform-box: fill-box;
      transform-origin: center;
      animation: place var(--dur-rune-placement-stagger) var(--ease-enter) both;
      animation-delay: calc(var(--order) * var(--dur-rune-placement-stagger));
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .settling .rune {
      animation: fade var(--dur-reduced-fade) linear both;
    }
    .retracting .ink {
      animation: fade var(--dur-reduced-fade) linear both;
    }
    .dissipating .crack,
    .dissipating .spark,
    .dissipating .ring {
      animation-duration: var(--dur-reduced-fade);
    }
  }
  @keyframes fade {
    from {
      opacity: 0;
    }
  }
</style>
