<script lang="ts">
/**
 * Button (docs/design-system/components.md): the action of a screen, primary (filled) or
 * secondary (outlined). One primary button per screen.
 */
import { ro } from "../copy/ro";
import Icon from "../icons/Icon.svelte";
import type { IconName } from "../icons/icons";

interface Props {
  /** A verb in the imperative: „Incantează”, „Creează cameră”. */
  label: string;
  variant?: "primary" | "secondary";
  /** Primary only: gold for the interface, the element fill for casting. */
  tone?: "interface" | "fire" | "frost";
  /** 52 px, on the screens outside the battle; 44 px otherwise. */
  large?: boolean;
  /** After „·”: the cost („Aruncă · 3 mană”). */
  suffix?: string;
  icon?: IconName;
  disabled?: boolean;
  /** Why it is disabled, written next to it and linked with aria-describedby. */
  reason?: string;
  /** Waiting for the server: stays pressed and disabled until the screen changes. */
  pending?: boolean;
  /** The whole action, when the label is shortened: „Aruncă Lance de jar, 4 mană”. */
  ariaLabel?: string;
  /** A toggle's state (aria-pressed), when the button is one. */
  pressed?: boolean;
  /** What it opens is open (aria-expanded), and its id (aria-controls). */
  expanded?: boolean;
  controls?: string;
  /** More descriptions, by id. */
  describedby?: string;
  type?: "button" | "submit";
  onclick?: (event: MouseEvent) => void;
  /** Forces an interaction state for /ui-lab captures; screens never set it. */
  demo?: "hover" | "pressed" | "focus";
}

let {
  label,
  variant = "secondary",
  tone = "interface",
  large = false,
  suffix,
  icon,
  disabled = false,
  reason,
  pending = false,
  ariaLabel,
  pressed,
  expanded,
  controls,
  describedby,
  type = "button",
  onclick,
  demo,
}: Props = $props();

const uid = $props.id();
const inactive = $derived(disabled || pending);
const reasonId = $derived(reason && disabled ? `${uid}-reason` : undefined);
const describedBy = $derived([describedby, reasonId].filter(Boolean).join(" ") || undefined);

function handleClick(event: MouseEvent) {
  // aria-disabled keeps the button focusable (the reason stays readable), so clicks stop here.
  if (inactive) {
    event.preventDefault();
    return;
  }
  onclick?.(event);
}
</script>

<span class="wrap">
  <button
    {type}
    class="button {variant} {variant === 'primary' ? tone : ''}"
    class:large
    class:pending
    class:disabled
    class:is-hover={demo === "hover"}
    class:is-pressed={demo === "pressed"}
    class:is-focus={demo === "focus"}
    aria-disabled={inactive ? "true" : undefined}
    aria-pressed={pressed}
    aria-expanded={expanded}
    aria-controls={controls}
    aria-label={ariaLabel}
    aria-describedby={describedBy}
    onclick={handleClick}
  >
    {#if icon}<Icon name={icon} size={16} />{/if}
    <span>{label}</span>
    {#if suffix}
      <span aria-hidden="true">{ro.common.separator}</span>
      <span>{suffix}</span>
    {/if}
  </button>
  {#if reasonId}<span id={reasonId} class="reason">{reason}</span>{/if}
</span>

<style>
  .wrap {
    display: inline-flex;
    align-items: center;
    gap: var(--space-3);
    flex-wrap: wrap;
  }
  .button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--space-2);
    height: var(--size-control);
    padding: 0 var(--space-4);
    border-radius: var(--radius-md);
    border: var(--border-hairline) solid var(--border-strong);
    background: transparent;
    color: var(--text);
    font: var(--type-ui);
    white-space: nowrap;
    cursor: pointer;
    transition:
      background-color var(--dur-hover) var(--ease-standard),
      border-color var(--dur-hover) var(--ease-standard),
      filter var(--dur-hover) var(--ease-standard),
      transform var(--dur-press) var(--ease-standard);
  }
  .large {
    height: var(--size-control-large);
    padding: 0 var(--space-5);
  }
  .primary {
    border-color: transparent;
    color: var(--bg);
    font: var(--type-ui-strong);
    padding: 0 var(--space-5);
  }
  .primary.interface {
    background: var(--gold);
  }
  .primary.fire {
    background: var(--fire-deep);
  }
  .primary.frost {
    background: var(--frost);
  }

  .secondary:not([aria-disabled="true"]):hover,
  .secondary.is-hover {
    border-color: var(--text-muted);
    background: var(--panel-raised);
  }
  .primary:not([aria-disabled="true"]):hover,
  .primary.is-hover {
    filter: brightness(1.08);
  }
  .button:not([aria-disabled="true"]):active,
  .is-pressed,
  .pending {
    transform: translateY(1px);
    filter: brightness(0.95);
  }

  .button:focus-visible,
  .is-focus {
    outline: var(--border-focus) solid var(--text);
    outline-offset: var(--border-focus-offset);
  }

  .disabled {
    opacity: var(--opacity-disabled);
    cursor: default;
    filter: none;
  }
  .pending {
    cursor: default;
  }

  .reason {
    font: var(--type-caption);
    color: var(--text-muted);
  }

  @media (prefers-reduced-motion: reduce) {
    .button {
      transition: none;
    }
  }
</style>
