<script lang="ts">
/**
 * CrowdReaction (docs/design-system/components.md): the crowd's short announcement after the
 * turn's animation: who gained or lost favor, and for what. The crowd is heard in the text, not
 * in motion: no confetti, no sparks, no jumping numbers. At most two at once, yours first.
 */
import { ro } from "../copy/ro";
import Icon from "../icons/Icon.svelte";

interface Props {
  /** From the templates in `ro.favor`, third person. */
  line: string;
  /** +1, +2 or −1. */
  delta: number;
  /** The opponent's reaction leans toward their plate. */
  align?: "center" | "end";
  /** Leaving: fades out in 180 ms. */
  leaving?: boolean;
}

let { line, delta, align = "center", leaving = false }: Props = $props();

const loss = $derived(delta < 0);
</script>

<div class="crowd {align}" class:loss class:leaving role="status" inert={leaving}>
  <span class="icon"><Icon name="crowd" size={16} /></span>
  <span class="line">{line}</span>
  <span class="separator" aria-hidden="true">{ro.common.separator}</span>
  <span class="delta">{ro.favor.delta(delta)}</span>
</div>

<style>
  .crowd {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-2) var(--space-3);
    background: var(--panel-overlay);
    border: var(--border-hairline) solid var(--gold);
    border-radius: var(--radius-md);
    font: var(--type-label);
    font-weight: 400;
    color: var(--text);
    white-space: nowrap;
    animation: crowd-in var(--dur-panel) var(--ease-enter) both;
  }
  .end {
    align-self: flex-end;
  }
  .icon,
  .delta {
    color: var(--gold);
  }
  .delta {
    font: var(--type-num-sm);
  }
  .separator {
    color: var(--text-muted);
  }
  .loss {
    border-color: var(--border-strong);
  }
  .loss .icon,
  .loss .delta {
    color: var(--text-muted);
  }
  .leaving {
    opacity: var(--opacity-disabled);
    animation: crowd-out var(--dur-panel) var(--ease-exit) forwards;
  }
  @keyframes crowd-in {
    from {
      opacity: 0;
      translate: 0 4px;
    }
  }
  @keyframes crowd-fade-in {
    from {
      opacity: 0;
    }
  }
  /* Fades toward its leaving look; the HUD drops it when the animation ends. */
  @keyframes crowd-out {
    from {
      opacity: 1;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    /* Only the fade stays. */
    .crowd {
      animation: crowd-fade-in var(--dur-reduced-fade) linear both;
    }
    .leaving {
      animation: crowd-out var(--dur-reduced-fade) linear forwards;
    }
  }
</style>
