<script lang="ts">
/**
 * StatusChip (docs/design-system/components.md): one active status on a fighter: icon, name and
 * turns left (or the shield's size). Recognised by its drawing, not only by its colour. Focusable,
 * with the tooltip on focus; its accessible name says everything („Arsură, 6 damage pe tură,
 * încă 2 ture”).
 */
import Icon from "../icons/Icon.svelte";
import { TooltipControl } from "../lib/tooltip.svelte";
import type { StatusView } from "../lib/view";
import Tooltip from "./Tooltip.svelte";

interface Props {
  status: StatusView;
  /** Only the icon and the number, when a fighter has more than 3 statuses. */
  compact?: boolean;
  /**
   * new: appears in 180 ms with a single flash of its outline; refreshed: the number changed, a
   * single flash; expired: fades out in 180 ms (the log says why).
   */
  state?: "normal" | "new" | "refreshed" | "expired";
  /** Forces focus and the tooltip for /ui-lab captures; screens never set it. */
  demo?: "focus";
}

let { status, compact = false, state = "normal", demo }: Props = $props();

const uid = $props.id();
const tipId = `${uid}-tip`;
const tip = new TooltipControl();
const last = $derived(status.turnsLeft === 1);
</script>

<span class="wrap" inert={state === "expired"}>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_static_element_interactions -->
  <span
    class="status {status.element} {state}"
    class:compact
    class:last
    class:is-focus={demo === "focus"}
    tabindex="0"
    aria-describedby={tipId}
    onpointerenter={tip.pointerEnter}
    onpointerleave={tip.pointerLeave}
    onfocus={tip.focusIn}
    onblur={tip.focusOut}
    onkeydown={tip.keyDown}
  >
    <Icon name={status.kind} size={16} />
    <span class="sr">{status.label}</span>
    {#if !compact}<span class="name" aria-hidden="true">{status.short}</span>{/if}
    {#if status.value !== undefined}
      <span class="value" aria-hidden="true">{status.value}</span>
    {/if}
  </span>
  <Tooltip id={tipId} content={status.tooltip} open={tip.open || demo === "focus"} />
</span>

<style>
  .wrap {
    position: relative;
    display: inline-flex;
  }
  .status {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    height: 24px;
    padding: 2px var(--space-2);
    border-radius: var(--radius-sm);
    background: var(--panel-raised);
    border: var(--border-hairline) solid var(--el-main);
    color: var(--text);
    white-space: nowrap;
  }
  .fire {
    --el-main: var(--fire);
  }
  .frost {
    --el-main: var(--frost);
  }
  .status :global(.icon) {
    color: var(--el-main);
  }
  .name {
    font: var(--type-caption);
    font-weight: 500;
  }
  .value {
    font: var(--type-num-sm);
  }
  .compact {
    padding: 2px var(--space-1);
  }
  .last {
    border-style: dashed;
  }
  .status:focus-visible,
  .is-focus {
    outline: var(--border-focus) solid var(--text);
    outline-offset: var(--border-focus-offset);
  }

  /* A single flash of the outline: drawn here, faded by the animation. */
  .new:not(:focus-visible),
  .refreshed:not(:focus-visible) {
    outline: var(--border-hairline) solid var(--el-main);
    outline-offset: var(--border-focus-offset);
  }
  .new {
    animation:
      chip-in var(--dur-panel) var(--ease-enter) both,
      flash var(--dur-panel) var(--ease-standard) both;
  }
  .refreshed {
    animation: flash var(--dur-panel) var(--ease-standard) both;
  }
  .expired {
    opacity: var(--opacity-disabled);
    animation: chip-out var(--dur-panel) var(--ease-exit) forwards;
  }
  @keyframes chip-in {
    from {
      opacity: 0;
      translate: 0 4px;
    }
  }
  @keyframes flash {
    to {
      outline-color: transparent;
    }
  }
  /* Fades toward its leaving look; the plate drops the chip when the animation ends. */
  @keyframes chip-out {
    from {
      opacity: 1;
    }
  }
  @keyframes chip-fade-in {
    from {
      opacity: 0;
    }
  }

  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @media (prefers-reduced-motion: reduce) {
    .new {
      animation:
        chip-fade-in var(--dur-reduced-fade) linear both,
        flash var(--dur-panel) var(--ease-standard) both;
    }
    .expired {
      animation-duration: var(--dur-reduced-fade);
    }
  }
</style>
