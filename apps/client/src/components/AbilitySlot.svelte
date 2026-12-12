<script lang="ts">
/**
 * AbilitySlot (docs/design-system/components.md): one slot of the bottom bar, a class ability,
 * a Grimoire spell or the Improvisation, with its key, cost and cooldown. On the slot only the
 * icon, the key and the cost; the name lives in the tooltip and the accessible name. Keys 1–7 and
 * Esc are the screen's: the slot answers Enter and Space, as a button.
 */
import type { ElementId, FormId } from "@arena/runes";
import { ro } from "../copy/ro";
import Icon from "../icons/Icon.svelte";
import { TooltipControl } from "../lib/tooltip.svelte";
import type { TooltipContent } from "../lib/view";
import Tooltip from "./Tooltip.svelte";

interface Props {
  /** The spell's name; for an empty slot, unused. */
  name?: string;
  type: "ability" | "grimoire" | "improvisation";
  /** The spell's form, for the icon. No form: the slot is empty. */
  form?: FormId;
  element: ElementId;
  cost?: number;
  /** Cooldown turns left; 0 when ready. */
  cooldown?: number;
  /** 1–7. */
  hotkey: number;
  /** Whether your mana covers the cost. */
  affordable?: boolean;
  selected?: boolean;
  disabled?: boolean;
  tooltip?: TooltipContent;
  onselect?: () => void;
  /** Forces an interaction state for /ui-lab captures; screens never set it. */
  demo?: "hover" | "focus";
}

let {
  name = "",
  type,
  form,
  element,
  cost = 0,
  cooldown = 0,
  hotkey,
  affordable = true,
  selected = false,
  disabled = false,
  tooltip,
  onselect,
  demo,
}: Props = $props();

const uid = $props.id();
const tipId = `${uid}-tip`;
const tip = new TooltipControl();

const empty = $derived(form === undefined);
const onCooldown = $derived(!empty && cooldown > 0);
const poor = $derived(!empty && !onCooldown && !affordable);
const blocked = $derived(disabled || empty || onCooldown);
const group = $derived(
  type === "ability"
    ? ro.battle.slots.abilities
    : type === "grimoire"
      ? ro.battle.slots.grimoire
      : ro.battle.slots.improvisation,
);
const label = $derived(
  empty
    ? ro.battle.slots.emptyLabel(group, hotkey)
    : onCooldown
      ? ro.battle.slots.cooldownLabel(name, cooldown, hotkey)
      : poor
        ? ro.battle.slots.needManaLabel(name, cost, hotkey)
        : ro.battle.slots.slotLabel(name, cost, hotkey),
);
const tipOpen = $derived(tip.open || demo === "focus");

function select() {
  if (!blocked) onselect?.();
}
</script>

<span class="wrap">
  <button
    type="button"
    class="slot {element}"
    class:empty
    class:selected
    class:cooldown={onCooldown}
    class:poor
    class:disabled
    class:is-hover={demo === "hover"}
    class:is-focus={demo === "focus"}
    aria-label={label}
    aria-pressed={selected}
    aria-disabled={blocked ? "true" : undefined}
    aria-describedby={tooltip ? tipId : undefined}
    onclick={select}
    onpointerenter={disabled ? undefined : tip.pointerEnter}
    onpointerleave={tip.pointerLeave}
    onfocus={tip.focusIn}
    onblur={tip.focusOut}
    onkeydown={tip.keyDown}
  >
    <!-- The numbers are drawn from data-value: the accessible name (aria-label) already says them,
         in a full sentence („Minge de foc, 2 mană, tasta 1”). -->
    <span class="key" data-value={hotkey}></span>
    <span class="icon"><Icon name={form ?? "quill"} /></span>
    {#if onCooldown}<span class="turns" data-value={cooldown}></span>{/if}
    {#if !empty}
      <span class="cost">
        {#if poor}<span class="stone"></span>{/if}<span data-value={cost}></span>
      </span>
    {/if}
  </button>
  {#if tooltip}<Tooltip id={tipId} content={tooltip} {element} open={tipOpen} />{/if}
</span>

<style>
  .wrap {
    position: relative;
    display: inline-flex;
  }
  .slot {
    position: relative;
    width: var(--size-slot);
    height: var(--size-slot);
    flex: none;
    display: grid;
    place-items: center;
    padding: 0;
    border-radius: var(--radius-md);
    background: var(--panel-raised);
    border: var(--border-hairline) solid var(--border-strong);
    color: var(--el-main);
    cursor: pointer;
    transition: border-color var(--dur-hover) var(--ease-standard);
  }
  .fire {
    --el-main: var(--fire);
  }
  .frost {
    --el-main: var(--frost);
  }
  .slot:not([aria-disabled="true"]):hover,
  .slot.poor:hover,
  .is-hover {
    border-color: var(--text-muted);
  }
  .selected,
  .selected:not([aria-disabled="true"]):hover {
    border-color: var(--gold);
    box-shadow: inset 0 0 0 var(--border-hairline) var(--gold);
  }
  .slot:focus-visible,
  .is-focus {
    outline: var(--border-focus) solid var(--text);
    outline-offset: var(--border-focus-offset);
  }

  .key {
    position: absolute;
    left: var(--space-1);
    top: var(--space-1);
    min-width: 18px;
    height: 18px;
    padding: 0 var(--space-1);
    border-radius: var(--radius-sm);
    background: var(--border);
    color: var(--text);
    font: var(--type-num-sm);
    line-height: 18px;
    text-align: center;
  }
  .icon {
    display: grid;
    place-items: center;
  }
  .cost {
    position: absolute;
    right: var(--space-1);
    bottom: var(--space-1);
    display: flex;
    align-items: center;
    gap: var(--space-1);
    font: var(--type-num-sm);
    color: var(--mana);
  }

  .cooldown .icon,
  .poor .icon {
    opacity: var(--opacity-disabled);
    filter: grayscale(1);
  }
  .poor .cost {
    color: var(--text-muted);
  }
  [data-value]::before {
    content: attr(data-value);
  }
  .stone {
    width: 7px;
    height: 7px;
    border: 1.5px solid currentColor;
    transform: rotate(45deg);
  }
  .turns {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    font: var(--type-title-md);
    color: var(--text);
  }
  .cooldown,
  .disabled,
  .empty {
    cursor: default;
  }
  .disabled {
    opacity: var(--opacity-disabled);
  }
  .empty {
    background: transparent;
    border: var(--border-hairline) dashed var(--border);
    color: var(--text-muted);
  }

  @media (prefers-reduced-motion: reduce) {
    .slot {
      transition: none;
    }
  }
</style>
