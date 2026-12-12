<script lang="ts">
/**
 * TextField (docs/design-system/components.md): the one-line field: the player's name at the
 * entry and the room code in the lobby. An error is not red (red means life only): it shows in
 * the outline, the cracked-circle icon and the message, read out once.
 */
import { ro } from "../copy/ro";
import Icon from "../icons/Icon.svelte";
import { extractRoomCode, filterRoomCode, ROOM_CODE_LENGTH } from "../lib/room-code";

interface Props {
  /** A noun: „Numele tău”, „Codul camerei”. */
  label: string;
  value?: string;
  /** code: the room code, 5 letters without O and I, in capitals. */
  variant?: "text" | "code";
  placeholder?: string;
  /** Under the field: „3–16 caractere”. */
  rule?: string;
  /** Replaces the rule; from `ro`. */
  error?: string;
  maxlength?: number;
  /** Shows „5 / 16” right of the field. */
  counter?: boolean;
  disabled?: boolean;
  /** The code drawn in 5 cells (RoomCode's entry): one input, read as one field. */
  cells?: boolean;
  /** Replaces the label as the input's name: „Codul camerei, 5 litere”. */
  ariaLabel?: string;
  autocomplete?: "off" | "nickname";
  /** Enter: the screen submits. */
  onenter?: () => void;
  /** Forces the focused look for /ui-lab captures; screens never set it. */
  demo?: "focus";
}

let {
  label,
  value = $bindable(""),
  variant = "text",
  placeholder,
  rule,
  error,
  maxlength,
  counter = false,
  disabled = false,
  cells = false,
  ariaLabel,
  autocomplete = "off",
  onenter,
  demo,
}: Props = $props();

const uid = $props.id();
const inputId = `${uid}-input`;
const hintId = `${uid}-hint`;
const code = $derived(variant === "code");
const limit = $derived(code ? ROOM_CODE_LENGTH : maxlength);

let focused = $state(false);
const showFocus = $derived(focused || demo === "focus");
/** In cells, the cell that takes the next letter (the last one once the code is whole). */
const currentCell = $derived(Math.min(value.length, ROOM_CODE_LENGTH - 1));

function input(event: Event & { currentTarget: HTMLInputElement }) {
  const typed = event.currentTarget.value;
  value = code ? filterRoomCode(typed) : typed;
  event.currentTarget.value = value;
}

/** A pasted link or code gives its code. */
function paste(event: ClipboardEvent) {
  if (!code) return;
  event.preventDefault();
  value = extractRoomCode(event.clipboardData?.getData("text") ?? "");
}

function keydown(event: KeyboardEvent) {
  if (event.key === "Enter") onenter?.();
}
</script>

<div class="text-field {variant}" class:error={error !== undefined} class:disabled inert={disabled}>
  <label for={inputId} class="label">{label}</label>
  <div class="box" class:cells class:is-focus={!cells && demo === "focus"}>
    {#if cells}
      <div class="cell-row" aria-hidden="true">
        {#each Array.from({ length: ROOM_CODE_LENGTH }, (_, i) => i) as index (index)}
          <span
            class="cell"
            class:filled={index < value.length}
            class:current={showFocus && index === currentCell}
          >
            {value[index] ?? ""}
            {#if showFocus && index === value.length}<span class="caret"></span>{/if}
          </span>
        {/each}
      </div>
    {/if}
    <input
      id={inputId}
      type="text"
      {value}
      maxlength={limit}
      placeholder={cells ? undefined : placeholder}
      {disabled}
      {autocomplete}
      spellcheck="false"
      autocapitalize={code ? "characters" : "off"}
      aria-label={ariaLabel}
      aria-invalid={error === undefined ? undefined : "true"}
      aria-describedby={hintId}
      oninput={input}
      onpaste={paste}
      onkeydown={keydown}
      onfocus={() => {
        focused = true;
      }}
      onblur={() => {
        focused = false;
      }}
    />
    {#if error !== undefined && !cells}
      <span class="icon"><Icon name="cracked" size={16} /></span>
    {/if}
    {#if counter && limit !== undefined && !cells}
      <span class="counter">{ro.common.counter(value.length, limit)}</span>
    {/if}
  </div>
  <p id={hintId} class="hint" aria-live="polite">
    {#if error !== undefined}
      <span class="icon"><Icon name="cracked" size={16} /></span>{error}
    {:else}
      {rule}
    {/if}
  </p>
</div>

<style>
  .text-field {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    width: 360px;
    max-width: 100%;
  }
  .disabled {
    opacity: var(--opacity-disabled);
  }
  .label {
    font: var(--type-label);
    color: var(--text);
  }
  .box {
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--space-2);
    height: var(--size-control);
    padding: 0 14px;
    background: var(--bg);
    border: var(--border-hairline) solid var(--border-strong);
    border-radius: var(--radius-md);
  }
  .box:not(.cells):focus-within,
  .box.is-focus {
    outline: var(--border-focus) solid var(--text);
    outline-offset: var(--border-focus-offset);
  }
  .error .box {
    border-color: var(--text);
  }
  input {
    flex: 1;
    min-width: 0;
    height: 100%;
    padding: 0;
    background: transparent;
    border: 0;
    outline: none;
    color: var(--text);
    font: var(--type-body);
  }
  input::placeholder {
    color: var(--text-muted);
    opacity: 1;
  }
  .code .box {
    height: 56px;
  }
  .code input {
    font: var(--type-code);
    letter-spacing: var(--type-code-tracking);
    text-transform: uppercase;
  }
  .icon {
    display: inline-flex;
    color: var(--text-muted);
  }
  .counter {
    font: var(--type-num-sm);
    color: var(--text-muted);
  }
  .hint {
    display: flex;
    align-items: center;
    gap: var(--space-1);
    min-height: 1lh;
    margin: 0;
    font: var(--type-caption);
    color: var(--text-muted);
  }
  .error .hint {
    color: var(--text);
  }

  /* Five cells, one input: the input lies over them, invisible, and takes the keys. */
  .box.cells {
    width: max-content;
    height: auto;
    padding: 0;
    background: none;
    border: 0;
  }
  .cells input {
    position: absolute;
    inset: 0;
    opacity: 0;
    cursor: text;
  }
  .cell-row {
    display: flex;
    gap: var(--space-2);
  }
  .cell {
    position: relative;
    width: 48px;
    height: 56px;
    display: grid;
    place-items: center;
    background: transparent;
    border: var(--border-hairline) dashed var(--border-strong);
    border-radius: var(--radius-md);
    font: var(--type-code);
    letter-spacing: var(--type-code-tracking);
    color: var(--text);
  }
  .cell.filled {
    background: var(--panel-raised);
    border-style: solid;
  }
  .cell.current {
    outline: var(--border-focus) solid var(--text);
    outline-offset: var(--border-focus-offset);
  }
  .caret {
    position: absolute;
    width: var(--border-focus);
    height: 50%;
    background: var(--text);
  }
</style>
