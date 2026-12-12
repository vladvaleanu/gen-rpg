<script lang="ts">
/**
 * IncantationField (docs/design-system/components.md): where you write the spell, with
 * „Incantează” and, the first times, the examples. The early deciphering runs in the background
 * without any sign. While the field has focus, keys 1–7 and Space write text: the screen's key
 * handler ignores events that come from it. The words to underline after a rejection are drawn
 * on a mirror layer under the textarea.
 */
import { type ElementId, MAX_INCANTATION_LENGTH } from "@arena/runes";
import { ro } from "../copy/ro";
import Button from "./Button.svelte";
import FailureMessage from "./FailureMessage.svelte";

interface Failure {
  readonly kind: "rejection" | "mana" | "dissipated";
  readonly message: string;
  readonly note?: string;
}

interface Props {
  value?: string;
  /** The field's label: „Grimoar” in the battle dock, the step „Incantația” in the Grimoire. */
  label?: string;
  /** 200 characters, from @arena/runes. */
  max?: number;
  /** 72 px in the battle dock, 150 px in the Grimoire. */
  size?: "dock" | "grimoire";
  /** Your element: the words light up in its core while you incant. */
  element: ElementId;
  /** Shown until the first successful incantation. */
  examples?: readonly string[];
  /**
   * idle: you write; incanting: read-only, the words light up; rejected: read-only, the words
   * that caused it underlined; dissipated: editable again; used: the turn's incantation is spent;
   * disabled: resolving, the whole field at 45%.
   */
  state?: "idle" | "incanting" | "rejected" | "dissipated" | "used" | "disabled";
  /** The fragment a rejection quoted, to underline. */
  underline?: readonly string[];
  /** Above the field in the battle, under it in the Grimoire. */
  failure?: Failure;
  onsubmit?: (text: string) => void;
  /** Forces the focused look for /ui-lab captures; screens never set it. */
  demo?: "focus";
}

let {
  value = $bindable(""),
  label = ro.incantation.label,
  max = MAX_INCANTATION_LENGTH,
  size = "dock",
  element,
  examples = [],
  state: fieldState = "idle",
  underline = [],
  failure,
  onsubmit,
  demo,
}: Props = $props();

const uid = $props.id();
const fieldId = `${uid}-field`;
const noteId = `${uid}-note`;
/** The counter turns to `text` from 180 of 200 characters. */
const nearLimit = $derived(Math.round(max * 0.9));

let field: HTMLTextAreaElement | undefined = $state();
let focused = $state(false);

const used = $derived(fieldState === "used");
const readonly = $derived(fieldState === "incanting" || fieldState === "rejected" || used);
const disabled = $derived(fieldState === "disabled");
const editable = $derived(!readonly && !disabled);
const hasText = $derived(value.trim().length > 0);
const primary = $derived(editable && hasText && (focused || demo === "focus"));
const lit = $derived(fieldState === "incanting");

/** The text cut into plain and underlined runs, for the mirror layer. */
const runs = $derived.by(() => {
  const lower = value.toLocaleLowerCase("ro");
  const ranges = underline
    .filter((phrase) => phrase.length > 0)
    .map((phrase) => [lower.indexOf(phrase.toLocaleLowerCase("ro")), phrase.length] as const)
    .filter(([start]) => start >= 0)
    .map(([start, length]) => [start, start + length] as const)
    .sort((a, b) => a[0] - b[0]);
  const out: { text: string; mark: boolean }[] = [];
  let at = 0;
  for (const [start, end] of ranges) {
    if (start < at) continue;
    if (start > at) out.push({ text: value.slice(at, start), mark: false });
    out.push({ text: value.slice(start, end), mark: true });
    at = end;
  }
  if (at < value.length) out.push({ text: value.slice(at), mark: false });
  return out;
});

/** Words and the spaces between them; the words light up one after another. */
const words = $derived(value.split(/(\s+)/));
const wordCount = $derived(Math.max(1, Math.ceil(words.length / 2)));

function submit() {
  if (editable && hasText) onsubmit?.(value.trim());
}

function keydown(event: KeyboardEvent) {
  // One paragraph: Enter incants, Shift+Enter does not break the line; Esc leaves the field.
  if (event.key === "Enter") {
    event.preventDefault();
    submit();
  } else if (event.key === "Escape") {
    field?.blur();
  }
}

function fill(example: string) {
  value = example.slice(0, max);
  field?.focus();
}

function focusOut(event: FocusEvent) {
  const next = event.relatedTarget;
  if (!(next instanceof Node && (event.currentTarget as Node).contains(next))) focused = false;
}
</script>

<div
  class="incant {size} {element}"
  class:disabled
  inert={disabled}
  onfocusin={() => {
    focused = true;
  }}
  onfocusout={focusOut}
>
  {#if failure && size === "dock"}<FailureMessage {...failure} />{/if}

  <div class="head">
    <label for={fieldId} class="label">{label}</label>
    <span class="hint">{ro.incantation.submitHint}</span>
  </div>

  <div class="field" class:readonly class:lit class:is-focus={demo === "focus"}>
    <!-- One line: inside the mirror every space counts. -->
    <div class="mirror" aria-hidden="true">{#if lit}{#each words as word, index (index)}{#if index % 2 === 0}<span class="word" style:--i={index / 2} style:--n={wordCount}>{word}</span>{:else}{word}{/if}{/each}{:else}{#each runs as run, index (index)}{#if run.mark}<mark>{run.text}</mark>{:else}{run.text}{/if}{/each}{/if}</div>
    <textarea
      bind:this={field}
      bind:value
      id={fieldId}
      maxlength={max}
      {readonly}
      {disabled}
      placeholder={ro.incantation.placeholder}
      rows="1"
      spellcheck="false"
      aria-describedby={used ? noteId : undefined}
      onkeydown={keydown}
    ></textarea>
    <span class="counter" class:near={value.length >= nearLimit} aria-hidden="true">
      {ro.incantation.length(value.length, max)}
    </span>
  </div>

  <div class="actions">
    {#if used}<p id={noteId} class="note">{ro.incantation.usedThisTurn}</p>{/if}
    <Button
      label={ro.incantation.submit}
      variant={primary ? "primary" : "secondary"}
      disabled={!editable}
      describedby={used ? noteId : undefined}
      onclick={submit}
    />
  </div>

  {#if failure && size === "grimoire"}<FailureMessage {...failure} />{/if}

  {#if examples.length > 0}
    <div class="examples">
      <span class="examples-label">{ro.incantation.examplesLabel}</span>
      {#each examples as example (example)}
        <button type="button" class="example" disabled={!editable} onclick={() => fill(example)}>
          <span class="chip">{example}</span>
        </button>
      {/each}
    </div>
  {/if}

  <p class="sr" aria-live="polite">{value.length >= max ? ro.incantation.atLimit(max) : ""}</p>
</div>

<style>
  .incant {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    width: 100%;
  }
  .fire {
    --el-core: var(--fire-core);
  }
  .frost {
    --el-core: var(--frost-core);
  }
  .disabled {
    opacity: var(--opacity-disabled);
  }
  p {
    margin: 0;
  }

  .head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
  }
  .label {
    font: var(--type-section);
    letter-spacing: var(--type-section-tracking);
    color: var(--gold);
  }
  .hint {
    font: var(--type-caption);
    color: var(--text-muted);
  }

  .field {
    position: relative;
    background: var(--bg);
    border: var(--border-hairline) solid var(--border-strong);
    border-radius: var(--radius-md);
  }
  .field:focus-within,
  .field.is-focus {
    outline: var(--border-focus) solid var(--text);
    outline-offset: var(--border-focus-offset);
  }
  .readonly {
    border-style: dashed;
  }
  /* The mirror and the textarea share every metric, so the marks fall under the words. */
  .mirror,
  textarea {
    margin: 0;
    padding: var(--space-3) 14px var(--space-6);
    font: var(--type-body);
    line-height: 1.45;
    white-space: pre-wrap;
    overflow-wrap: break-word;
    border: 0;
  }
  .mirror {
    min-height: 72px;
    color: transparent;
  }
  .grimoire .mirror {
    min-height: 150px;
  }
  textarea {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    resize: none;
    overflow: hidden;
    background: transparent;
    color: var(--text);
    caret-color: var(--text);
    outline: none;
  }
  textarea::placeholder {
    color: var(--text-muted);
    opacity: 1;
  }
  mark {
    background: none;
    color: transparent;
    text-decoration: underline dotted var(--text-muted);
    text-decoration-thickness: 1.5px;
    text-underline-offset: var(--space-1);
  }

  /* Incanting: the words light up from left to right, `text` → the element's core. */
  .lit textarea {
    color: transparent;
    caret-color: transparent;
  }
  .lit .mirror {
    color: var(--text);
  }
  .word {
    color: var(--el-core);
    animation: ink calc(var(--dur-ink) / var(--n)) linear both;
    animation-delay: calc(var(--i) * var(--dur-ink) / var(--n));
  }
  @keyframes ink {
    from {
      color: var(--text);
    }
  }

  .counter {
    position: absolute;
    right: var(--space-3);
    bottom: var(--space-1);
    font: var(--type-num-sm);
    color: var(--text-muted);
    pointer-events: none;
  }
  .counter.near {
    color: var(--text);
  }

  .actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--space-3);
  }
  .actions > :global(:last-child) {
    margin-left: auto;
  }
  .note {
    font: var(--type-caption);
    color: var(--text-muted);
  }

  .examples {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 var(--space-2);
  }
  .examples-label {
    font: var(--type-caption);
    color: var(--text-muted);
  }
  .example {
    display: inline-flex;
    align-items: center;
    min-height: var(--size-control);
    padding: 0;
    background: none;
    border: 0;
    cursor: pointer;
  }
  .chip {
    display: inline-flex;
    align-items: center;
    height: calc(var(--size-control) - var(--space-2));
    padding: 0 var(--space-3);
    border-radius: var(--radius-sm);
    border: var(--border-hairline) solid var(--border);
    font: var(--type-label);
    font-weight: 400;
    color: var(--text-muted);
    transition: border-color var(--dur-hover) var(--ease-standard);
  }
  .example:hover .chip {
    border-color: var(--text-muted);
  }
  .example:focus-visible {
    outline: none;
  }
  .example:focus-visible .chip {
    outline: var(--border-focus) solid var(--text);
    outline-offset: var(--border-focus-offset);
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
    /* The text stays in place: the words take the core at once. */
    .word {
      animation: none;
    }
    .chip {
      transition: none;
    }
  }
</style>
