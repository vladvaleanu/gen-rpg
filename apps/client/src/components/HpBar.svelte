<script lang="ts">
/**
 * HpBar (docs/design-system/components.md): the life bar, with the number beside it and the trail
 * of the last hit. The bar never changes colour as life drops. Changes are announced by the log,
 * not by the bar.
 */
import type { ElementId } from "@arena/runes";
import { ro } from "../copy/ro";

interface Props {
  current: number;
  /** From the catalog: 70 for the Mage, 90 for the Knight. */
  max: number;
  /** The last hit, drawn as a trail after the remaining life. */
  lastDamage?: number;
  /**
   * Counts the impacts: each new value drains the trail in 400 ms. Without it (0) the trail
   * stays, as in /ui-lab.
   */
  hit?: number;
  /** The active shield and the element of whoever raised it. */
  shield?: { readonly amount: number; readonly element: ElementId };
  /** The opponent's bar fills from the right, with the number on the left. */
  mirrored?: boolean;
}

let { current, max, lastDamage = 0, hit = 0, shield, mirrored = false }: Props = $props();

const share = (n: number) => `${(100 * Math.max(0, Math.min(n, max))) / max}%`;
const trail = $derived(Math.min(lastDamage, max - current));
const value = $derived(ro.common.hp(current, max));
</script>

<div class="hp" class:mirrored>
  <div
    class="track"
    role="meter"
    aria-label={ro.common.hpLabel}
    aria-valuemin={0}
    aria-valuemax={max}
    aria-valuenow={current}
    aria-valuetext={value}
  >
    <span class="fill" style:width={share(current)}></span>
    {#key hit}
      {#if trail > 0}<span class="trail" class:draining={hit > 0} style:width={share(trail)}></span>{/if}
    {/key}
  </div>
  <span class="value">
    {value}
    {#if shield}
      <span class="shield {shield.element}">
        {ro.common.separator}
        {ro.battle.hpShield(shield.amount)}
      </span>
    {/if}
  </span>
</div>

<style>
  .hp {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }
  .track {
    flex: 1;
    display: flex;
    height: 12px;
    overflow: hidden;
    border-radius: var(--radius-sm);
    background: var(--bg);
    border: var(--border-hairline) solid var(--border);
  }
  .mirrored,
  .mirrored .track {
    flex-direction: row-reverse;
  }
  .fill {
    background: var(--hp);
  }
  .trail {
    background: var(--text-muted);
  }
  .draining {
    animation: drain var(--dur-hp-drain) var(--ease-standard) forwards;
  }
  @keyframes drain {
    to {
      width: 0;
    }
  }
  .value {
    font: var(--type-num-sm);
    color: var(--text);
    white-space: nowrap;
  }
  .shield.fire {
    color: var(--fire);
  }
  .shield.frost {
    color: var(--frost);
  }

  @media (prefers-reduced-motion: reduce) {
    /* The trail disappears after 400 ms, without a transition. */
    .draining {
      animation-timing-function: step-end;
    }
  }
</style>
