<script lang="ts">
/**
 * FavorMeter (docs/design-system/components.md): the crowd's favor for a fighter, 0 to 5.
 * Cosmetic in the prototype. Gold here belongs to the interface: favor is the crowd's reward, not
 * magic. Changes are announced by CrowdReaction, not by the meter.
 */
import { ro } from "../copy/ro";
import Icon from "../icons/Icon.svelte";
import { TooltipControl } from "../lib/tooltip.svelte";
import Tooltip from "./Tooltip.svelte";

interface Props {
  value: number;
  /** From the catalog (5). */
  max: number;
  /** plate: under the mana; compact: the log, narrow places; large: the result. */
  variant?: "plate" | "compact" | "large";
  /** The opponent's meter fills from the right. */
  mirrored?: boolean;
  /** This turn's change: a gained segment flashes once, a lost one stays dashed for a turn. */
  change?: number;
  /** Large, at the maximum: the „Favoritul mulțimii” title, unless the host shows it itself. */
  favoriteTitle?: boolean;
  /** Forces focus and the tooltip for /ui-lab captures; screens never set it. */
  demo?: "focus";
}

let {
  value,
  max,
  variant = "plate",
  mirrored = false,
  change = 0,
  favoriteTitle = true,
  demo,
}: Props = $props();

const uid = $props.id();
const tipId = `${uid}-tip`;
const tip = new TooltipControl();
const full = $derived(value >= max);
const segments = $derived(
  Array.from({ length: max }, (_, index) => ({
    on: index < value,
    gain: change > 0 && index < value && index >= value - change,
    lost: change < 0 && index >= value && index < value - change,
  })),
);
</script>

<div class="favor {variant}" class:mirrored>
  {#if variant === "large" && full && favoriteTitle}
    <p class="favorite">{ro.result.crowdFavorite}</p>
  {/if}
  <div class="row">
    {#if variant === "plate"}<span class="label">{ro.favor.label}</span>{/if}
    <span class="crowd"><Icon name={full ? "crowdUp" : "crowd"} size={16} /></span>
    <span class="anchor">
      <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
      <span
        class="segments"
        class:is-focus={demo === "focus"}
        role="meter"
        tabindex="0"
        aria-label={ro.favor.meterLabel}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-describedby={tipId}
        onpointerenter={tip.pointerEnter}
        onpointerleave={tip.pointerLeave}
        onfocus={tip.focusIn}
        onblur={tip.focusOut}
        onkeydown={tip.keyDown}
      >
        {#each segments as segment, index (index)}
          <span class="segment" class:on={segment.on} class:gain={segment.gain} class:lost={segment.lost}
          ></span>
        {/each}
      </span>
      <Tooltip
        id={tipId}
        content={{ title: ro.favor.label, body: ro.favor.tooltip }}
        open={tip.open || demo === "focus"}
      />
    </span>
    <span class="value">{ro.favor.value(value, max)}</span>
  </div>
</div>

<style>
  .favor {
    display: inline-flex;
    flex-direction: column;
    gap: var(--space-1);
  }
  .mirrored {
    align-items: flex-end;
  }
  .row {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
  }
  .mirrored .row,
  .mirrored .segments {
    flex-direction: row-reverse;
  }
  .label {
    font: var(--type-caption);
    color: var(--text-muted);
  }
  .crowd {
    color: var(--gold);
  }
  .anchor {
    position: relative;
    display: inline-flex;
  }
  .segments {
    display: flex;
    gap: var(--space-1);
    border-radius: var(--radius-sm);
  }
  .segments:focus-visible,
  .is-focus {
    outline: var(--border-focus) solid var(--text);
    outline-offset: var(--border-focus-offset);
  }
  .segment {
    width: 14px;
    height: 6px;
    border-radius: calc(var(--radius-sm) / 2);
    border: var(--border-hairline) solid var(--border-strong);
  }
  .on {
    background: var(--gold);
    border-color: var(--gold);
  }
  /* The new segment: a single flash of the outline, drawn here, faded by the animation. */
  .gain {
    outline: var(--border-hairline) solid var(--gold);
    outline-offset: var(--border-focus-offset);
    animation: flash var(--dur-panel) var(--ease-standard) both;
  }
  .lost {
    border-style: dashed;
  }
  @keyframes flash {
    to {
      outline-color: transparent;
    }
  }
  .value {
    font: var(--type-num-sm);
    color: var(--gold);
    white-space: nowrap;
  }
  .large .segment {
    width: 28px;
    height: 8px;
  }
  .large .value {
    font: var(--type-title-md);
  }
  .favorite {
    margin: 0;
    font: var(--type-title-sm);
    color: var(--gold);
  }
</style>
