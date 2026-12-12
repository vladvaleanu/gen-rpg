<script lang="ts">
/**
 * ManaPips (docs/design-system/components.md): the 10 mana stones: how much you have and what
 * the chosen spell costs. The cost preview is read from the text beside the stones.
 */
import { ro } from "../copy/ro";
import { TooltipControl } from "../lib/tooltip.svelte";
import Tooltip from "./Tooltip.svelte";

interface Props {
  current: number;
  /** From the catalog (10). */
  max: number;
  /** The previewed cost: that many full stones become „to spend”. */
  cost?: number;
  /** Stones gained at the end of the turn: they fill one by one. */
  regen?: number;
  /** The gain at the next turn end (+3, or +2 when slowed), for the tooltip. */
  nextGain: number;
  /** The opponent's stones, mirrored. */
  mirrored?: boolean;
  /** Forces the tooltip open for /ui-lab captures; screens never set it. */
  demo?: "focus";
}

let { current, max, cost = 0, regen = 0, nextGain, mirrored = false, demo }: Props = $props();

const uid = $props.id();
const tipId = `${uid}-tip`;
const tip = new TooltipControl();

const short = $derived(cost > current);
const spendFrom = $derived(short ? 0 : current - cost);
const stones = $derived(
  Array.from({ length: max }, (_, index) => ({
    full: index < current,
    spend: cost > 0 && index < current && index >= spendFrom,
    fresh: index < current && index >= current - regen,
    order: index - (current - regen),
  })),
);
const value = $derived(ro.battle.manaPips.value(current, max));
</script>

<div class="mana" class:mirrored>
  <div class="anchor">
    <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
    <div
      class="stones"
      class:is-focus={demo === "focus"}
      role="meter"
      tabindex="0"
      aria-label={ro.common.manaLabel}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={current}
      aria-valuetext={value}
      aria-describedby={tipId}
      onpointerenter={tip.pointerEnter}
      onpointerleave={tip.pointerLeave}
      onfocus={tip.focusIn}
      onblur={tip.focusOut}
      onkeydown={tip.keyDown}
    >
      {#each stones as stone, index (index)}
        <span
          class="stone"
          class:empty={!stone.full}
          class:spend={stone.spend}
          class:fresh={stone.fresh}
          style:--order={stone.order}
        ></span>
      {/each}
    </div>
    <Tooltip
      id={tipId}
      content={{ title: ro.common.manaLabel, body: ro.battle.manaPips.nextTurn(nextGain) }}
      open={tip.open || demo === "focus"}
    />
  </div>
  <span class="value">
    {short ? `${value} ${ro.common.separator} ${ro.battle.manaPips.need(cost)}` : value}
  </span>
</div>

<style>
  .mana {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }
  .mirrored,
  .mirrored .stones {
    flex-direction: row-reverse;
  }
  .anchor {
    position: relative;
    display: inline-flex;
  }
  .stones {
    display: flex;
    gap: var(--space-1);
    border-radius: var(--radius-sm);
  }
  .stones:focus-visible,
  .is-focus {
    outline: var(--border-focus) solid var(--text);
    outline-offset: var(--border-focus-offset);
  }
  .stone {
    position: relative;
    width: var(--size-pip);
    height: var(--size-pip);
  }
  /* A rhombus: a square turned 45°, full in `mana`, or outlined at 1.5 px when empty. */
  .stone::before {
    content: "";
    position: absolute;
    inset: 1.75px;
    transform: rotate(45deg);
    background: var(--mana);
    border: 1.5px solid var(--mana);
  }
  .empty::before {
    background: transparent;
  }
  /* „To spend”: full, with a hollow centre. */
  .spend::after {
    content: "";
    position: absolute;
    inset: 4.5px;
    transform: rotate(45deg);
    background: var(--bg);
  }
  .fresh::before {
    animation: fill-stone var(--dur-rune-placement-stagger) var(--ease-enter) both;
    animation-delay: calc(var(--order) * var(--dur-rune-placement-stagger));
  }
  @keyframes fill-stone {
    from {
      background: transparent;
    }
  }
  .value {
    font: var(--type-num-sm);
    color: var(--mana);
    white-space: nowrap;
  }

  @media (prefers-reduced-motion: reduce) {
    .fresh::before {
      animation-delay: 0ms;
    }
  }
</style>
