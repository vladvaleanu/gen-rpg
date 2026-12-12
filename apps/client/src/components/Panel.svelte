<script lang="ts">
/**
 * Panel (docs/design-system/components.md): the base surface for anything grouped: panel, card,
 * dock. Not focusable. With a title it is a `<section>` labelled by it.
 */
import type { Snippet } from "svelte";

interface Props {
  variant?: "default" | "raised" | "overlay" | "dock";
  /** Active: the top edge turns gold (the dock while you choose). Inactive: content at 45%, inert. */
  state?: "normal" | "active" | "inactive";
  /** Section title (Cinzel 15, gold): a noun or a short phrase. */
  title?: string;
  /** Short information right of the title. */
  info?: string;
  headingLevel?: 2 | 3 | 4;
  /** Accessible name when there is no visible title; makes the panel a `<section>`. */
  label?: string;
  /** Overrides, in px, for components built on a panel (plates, cards, the result). */
  padding?: number;
  radius?: number;
  children?: Snippet;
}

let {
  variant = "default",
  state = "normal",
  title,
  info,
  headingLevel = 2,
  label,
  padding,
  radius,
  children,
}: Props = $props();

const uid = $props.id();
const titleId = `${uid}-title`;
const inactive = $derived(state === "inactive");
</script>

<svelte:element
  this={title || label ? "section" : "div"}
  class="panel {variant}"
  class:active={state === "active"}
  aria-labelledby={title ? titleId : undefined}
  aria-label={title ? undefined : label}
  style:--panel-padding={padding === undefined ? undefined : `${padding}px`}
  style:--panel-radius={radius === undefined ? undefined : `${radius}px`}
>
  <div class="inner" class:inactive inert={inactive}>
    {#if title}
      <div class="head">
        <svelte:element this={`h${headingLevel}`} id={titleId} class="title">{title}</svelte:element>
        {#if info}<span class="info">{info}</span>{/if}
      </div>
    {/if}
    {@render children?.()}
  </div>
</svelte:element>

<style>
  .panel {
    background: var(--panel);
    border: var(--border-hairline) solid var(--border);
    border-radius: var(--panel-radius, var(--radius-lg));
    padding: var(--panel-padding, var(--space-4));
    color: var(--text);
  }
  .raised {
    background: var(--panel-raised);
    border-radius: var(--panel-radius, var(--radius-md));
    padding: var(--panel-padding, var(--space-3));
  }
  .overlay {
    background: var(--panel-overlay);
  }
  .dock {
    background: var(--panel-dock);
    border-radius: var(--panel-radius, var(--radius-xl));
    padding: var(--panel-padding, var(--space-5));
  }
  .active {
    border-top-color: var(--gold);
  }
  .inactive {
    opacity: var(--opacity-disabled);
  }
  .head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: var(--space-3);
    margin-bottom: var(--space-3);
  }
  .title {
    margin: 0;
    font: var(--type-section);
    letter-spacing: var(--type-section-tracking);
    color: var(--gold);
  }
  .info {
    font: var(--type-caption);
    color: var(--text-muted);
  }
</style>
