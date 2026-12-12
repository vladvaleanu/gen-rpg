<script lang="ts">
/**
 * Tooltip (docs/design-system/components.md): the exact value and the duration, on any rune,
 * status and slot. The host keeps it in the DOM (hidden when closed) and points at it with
 * aria-describedby; TooltipControl decides when it opens. It holds nothing that cannot be known
 * otherwise and has nothing focusable.
 */
import type { ElementId } from "@arena/runes";
import type { TooltipContent } from "../lib/view";
import { space } from "../theme/tokens";

interface Props {
  id: string;
  content: TooltipContent;
  /** The element of a spell, for its title. */
  element?: ElementId;
  open?: boolean;
  /**
   * `auto`: above the target, below it when it does not fit. `inline`: in the flow, for /ui-lab.
   * The host must be `position: relative`.
   */
  placement?: "auto" | "top" | "bottom" | "inline";
}

let { id, content, element = "fire", open = false, placement = "auto" }: Props = $props();

let node: HTMLDivElement | undefined = $state();
let fitsAbove = $state(true);

$effect(() => {
  if (!open || placement !== "auto" || !node) return;
  const anchor = node.parentElement?.getBoundingClientRect();
  fitsAbove = anchor ? anchor.top - node.offsetHeight - space[2] >= 0 : true;
});

const below = $derived(placement === "bottom" || (placement === "auto" && !fitsAbove));
</script>

<div
  bind:this={node}
  {id}
  role="tooltip"
  class="tooltip {element}"
  class:floating={placement !== "inline"}
  class:below
  hidden={!open}
>
  <div class="head">
    <span class="title" class:spell={content.spell}>{content.title}</span>
    {#if content.kind}<span class="kind">{content.kind}</span>{/if}
  </div>
  <p class="body">{content.body}</p>
  {#if content.rule}<p class="rule">{content.rule}</p>{/if}
</div>

<style>
  .tooltip {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    width: max-content;
    max-width: 280px;
    padding: var(--space-3);
    background: var(--panel-raised);
    border: var(--border-hairline) solid var(--border-strong);
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-float);
    color: var(--text);
    text-align: left;
    white-space: normal;
    pointer-events: none;
    animation: tooltip-in var(--dur-panel) var(--ease-enter) both;
  }
  .tooltip[hidden] {
    display: none;
  }
  .floating {
    position: absolute;
    z-index: var(--layer-tooltip);
    left: 50%;
    bottom: calc(100% + var(--space-2));
    transform: translateX(-50%);
  }
  .floating.below {
    bottom: auto;
    top: calc(100% + var(--space-2));
  }
  .fire {
    --el-core: var(--fire-core);
  }
  .frost {
    --el-core: var(--frost-core);
  }
  .head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: baseline;
    gap: 0 var(--space-2);
  }
  .title {
    font: var(--type-label);
    font-weight: 600;
  }
  .title.spell {
    font: var(--type-spell-name);
    color: var(--el-core);
  }
  .kind {
    font: var(--type-caption);
    color: var(--text-muted);
    white-space: nowrap;
  }
  p {
    margin: 0;
  }
  .body {
    font: var(--type-label);
    font-weight: 400;
  }
  .rule {
    font: var(--type-caption);
    color: var(--text-muted);
  }

  @keyframes tooltip-in {
    from {
      opacity: 0;
      translate: 0 4px;
    }
  }
  @keyframes tooltip-fade {
    from {
      opacity: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .tooltip {
      animation: tooltip-fade var(--dur-reduced-fade) linear both;
    }
  }
</style>
