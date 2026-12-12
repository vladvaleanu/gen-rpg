<script lang="ts">
/**
 * RuneChip (docs/design-system/components.md): one rune of a spell, with its icon and, for the
 * author, the words that called it. Cut by „Ajustat”: dashed, struck through, the words kept.
 * The opponent sees neither the words nor the points. The list around it (SpellCard) is a
 * single Tab stop; this chip is one of its items.
 */
import type { ElementId } from "@arena/runes";
import { ro } from "../copy/ro";
import Icon from "../icons/Icon.svelte";
import { TooltipControl } from "../lib/tooltip.svelte";
import type { RuneView } from "../lib/view";
import Tooltip from "./Tooltip.svelte";

interface Props {
  rune: RuneView;
  /** The spell's element: an element rune takes its main tone. */
  element: ElementId;
  cut?: boolean;
  showPoints?: boolean;
  /** The words under the chip: only for the author's improvisations. */
  showQuote?: boolean;
  /** In the ritual: appears with a fade and a scale from 0.9, 150 ms after the rune before it. */
  placing?: boolean;
  /** Its place in the ritual (0 = first), for the stagger. */
  order?: number;
  /** Roving focus inside the rune list: only the active chip is in the Tab order. */
  tabindex?: 0 | -1;
  /** Forces an interaction state for /ui-lab captures; screens never set it. */
  demo?: "hover" | "focus";
}

let {
  rune,
  element,
  cut = false,
  showPoints = true,
  showQuote = false,
  placing = false,
  order = 0,
  tabindex = 0,
  demo,
}: Props = $props();

const uid = $props.id();
const tipId = `${uid}-tip`;
const tip = new TooltipControl();
const tipOpen = $derived(tip.open || demo !== undefined);
</script>

<span class="rune {rune.kind} {element}" class:cut class:placing style:--order={order}>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_static_element_interactions -->
  <span
    class="chip"
    class:is-hover={demo !== undefined}
    class:is-focus={demo === "focus"}
    data-rune-chip
    {tabindex}
    aria-describedby={tipId}
    onpointerenter={tip.pointerEnter}
    onpointerleave={tip.pointerLeave}
    onfocus={tip.focusIn}
    onblur={tip.focusOut}
    onkeydown={tip.keyDown}
  >
    <Icon name={rune.id} size={16} />
    <span class="label">{rune.label}</span>
    {#if showPoints}<span class="points">{ro.incantation.card.points(rune.points)}</span>{/if}
    {#if cut}<span class="sr">{ro.incantation.card.cutHidden}</span>{/if}
  </span>
  {#if showQuote}
    <span class="quote">
      {rune.quote === undefined ? ro.incantation.card.implicit : ro.common.quote(rune.quote)}
    </span>
  {/if}
  <Tooltip id={tipId} content={rune.tooltip} {element} open={tipOpen} />
</span>

<style>
  .rune {
    position: relative;
    display: inline-flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-1);
    min-width: 0;
  }
  .fire {
    --el-main: var(--fire);
  }
  .frost {
    --el-main: var(--frost);
  }
  .chip {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    height: 28px;
    padding: var(--space-1) var(--space-2);
    border-radius: var(--radius-sm);
    background: var(--panel-raised);
    border: var(--border-hairline) solid var(--border);
    font: var(--type-label);
    color: var(--text);
    white-space: nowrap;
    transition: border-color var(--dur-hover) var(--ease-standard);
  }
  .chip :global(.icon) {
    color: var(--text-muted);
  }
  .element .chip,
  .element .chip :global(.icon) {
    color: var(--el-main);
  }
  .points {
    font: var(--type-num-sm);
    color: var(--text-muted);
  }
  .chip:hover,
  .is-hover {
    border-color: var(--text-muted);
  }
  .chip:focus-visible,
  .is-focus {
    outline: var(--border-focus) solid var(--text);
    outline-offset: var(--border-focus-offset);
  }
  .quote {
    font: var(--type-caption);
    color: var(--text-muted);
  }

  .cut .chip,
  .cut.element .chip,
  .cut .chip :global(.icon) {
    background: transparent;
    border-style: dashed;
    color: var(--text-muted);
  }
  .cut .label,
  .cut .points {
    text-decoration: line-through;
  }

  .placing {
    animation: rune-place var(--dur-rune-placement-stagger) var(--ease-enter) both;
    animation-delay: calc(var(--order) * var(--dur-rune-placement-stagger));
  }
  @keyframes rune-place {
    from {
      opacity: 0;
      scale: 0.9;
    }
  }
  @keyframes rune-fade {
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
    .chip {
      transition: none;
    }
    /* Every rune at once, with the only fade that stays. */
    .placing {
      animation: rune-fade var(--dur-reduced-fade) linear both;
    }
  }
</style>
