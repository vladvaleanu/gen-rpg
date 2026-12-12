<script lang="ts">
/**
 * ClassCard (docs/design-system/components.md): a class on the choice screen: portrait, HP,
 * element and one line. The cards are radios: the screen wraps them in a `role="radiogroup"`;
 * the arrows move the choice to the next card, Space confirms the focused one.
 */
import { CLASSES, type ClassId, classHp, runeLabel } from "@arena/runes";
import Portrait from "../art/Portrait.svelte";
import { ro } from "../copy/ro";
import Icon from "../icons/Icon.svelte";

interface Props {
  classId: ClassId;
  selected?: boolean;
  /** Roving focus in the radio group: the chosen card (or the first) is the Tab stop. */
  tabindex?: 0 | -1;
  onselect?: () => void;
  /** Forces an interaction state for /ui-lab captures; screens never set it. */
  demo?: "hover" | "focus";
}

let { classId, selected = false, tabindex = 0, onselect, demo }: Props = $props();

const uid = $props.id();
const cls = $derived(CLASSES[classId]);

/** The arrows go to the previous or next radio of the group, and choose it. */
function keydown(event: KeyboardEvent) {
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
  if (step === undefined) return;
  const group = (event.currentTarget as HTMLElement).closest('[role="radiogroup"]');
  const radios = [...(group?.querySelectorAll<HTMLElement>('[role="radio"]') ?? [])];
  const here = radios.indexOf(event.currentTarget as HTMLElement);
  const next = radios[(here + step + radios.length) % radios.length];
  if (!next || next === event.currentTarget) return;
  event.preventDefault();
  next.focus();
  next.click();
}
</script>

<button
  type="button"
  role="radio"
  class="card {cls.element}"
  class:selected
  class:is-hover={demo === "hover"}
  class:is-focus={demo === "focus"}
  aria-checked={selected}
  aria-labelledby="{uid}-name"
  aria-describedby="{uid}-element {uid}-hp {uid}-tagline"
  {tabindex}
  onclick={() => onselect?.()}
  onkeydown={keydown}
>
  <Portrait {classId} size={160} lit={selected} />
  <span id="{uid}-name" class="name">{cls.label}</span>
  <span class="meta">
    <span id="{uid}-element" class="element">
      <Icon name={cls.element} size={16} />{runeLabel(cls.element)}
    </span>
    <span id="{uid}-hp" class="hp">{ro.classSelect.hp(classHp(classId))}</span>
  </span>
  <span id="{uid}-tagline" class="tagline">{cls.tagline}</span>
  {#if selected}
    <span class="chosen"><Icon name="check" size={16} />{ro.classSelect.selected}</span>
  {/if}
</button>

<style>
  .card {
    width: 360px;
    min-height: 440px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-6);
    text-align: center;
    background: var(--panel);
    border: var(--border-hairline) solid var(--border);
    border-radius: var(--radius-lg);
    color: var(--text);
    font: inherit;
    cursor: pointer;
    transition: border-color var(--dur-hover) var(--ease-standard);
  }
  .fire {
    --el-main: var(--fire);
  }
  .frost {
    --el-main: var(--frost);
  }
  .card:hover,
  .is-hover {
    border-color: var(--text-muted);
  }
  .selected,
  .selected:hover {
    border-color: var(--gold);
    box-shadow: inset 0 0 0 var(--border-hairline) var(--gold);
  }
  .card:focus-visible,
  .is-focus {
    outline: var(--border-focus) solid var(--text);
    outline-offset: var(--border-focus-offset);
  }
  .name {
    font: var(--type-title-lg);
    letter-spacing: var(--type-title-lg-tracking);
  }
  .meta {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }
  .element {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    height: 28px;
    padding: 0 var(--space-2);
    border-radius: var(--radius-sm);
    background: var(--panel-raised);
    border: var(--border-hairline) solid var(--border);
    font: var(--type-label);
    color: var(--el-main);
  }
  .hp {
    font: var(--type-num-md);
  }
  .tagline {
    font: var(--type-ui);
    font-weight: 400;
    color: var(--text-muted);
  }
  .chosen {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    height: 24px;
    padding: 0 var(--space-2);
    border-radius: var(--radius-sm);
    border: var(--border-hairline) solid var(--border-strong);
    font: var(--type-caption);
    font-weight: 600;
    color: var(--text);
  }
  @media (prefers-reduced-motion: reduce) {
    .card {
      transition: none;
    }
  }
</style>
