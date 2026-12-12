<script lang="ts">
/**
 * RoomCode (docs/design-system/components.md): a room's 5-letter code, shown and copied, or
 * typed. The entry is a TextField in the `code` variant, drawn in 5 cells: one input, the same
 * alphabet rules (letters without O and I, lower case made upper case, a pasted link gives its
 * code). A room that cannot be found or is full shows a FailureMessage under the cells.
 */
import { ro } from "../copy/ro";
import { ROOM_CODE_LENGTH, spokenRoomCode } from "../lib/room-code";
import Button from "./Button.svelte";
import FailureMessage from "./FailureMessage.svelte";
import TextField from "./TextField.svelte";

interface Props {
  mode: "display" | "entry";
  code?: string;
  /** The invitation link, copied by „Copiază linkul”. */
  link?: string;
  /** „Link copiat”, for 2 s after a copy. */
  copied?: boolean;
  /** The last try's answer: „Nu există o cameră cu acest cod.”, „Camera e plină.” */
  failure?: string;
  /** Shown while you wait: the opponent's empty place beside the code. */
  waiting?: boolean;
  onjoin?: (code: string) => void;
  /** Forces the focused cells for /ui-lab captures; screens never set it. */
  demo?: "focus";
}

let {
  mode,
  code = $bindable(""),
  link = "",
  copied = $bindable(false),
  failure,
  waiting = false,
  onjoin,
  demo,
}: Props = $props();

/** How long „Link copiat” stays (components.md: 2 s). */
const COPIED_MS = 2000;

const complete = $derived(code.length === ROOM_CODE_LENGTH);
let copiedTimer: ReturnType<typeof setTimeout> | undefined;

async function copy() {
  try {
    await navigator.clipboard.writeText(link);
  } catch {
    return; // Not copied: the button keeps its label and the code stays selectable.
  }
  copied = true;
  clearTimeout(copiedTimer);
  copiedTimer = setTimeout(() => {
    copied = false;
  }, COPIED_MS);
}

function join() {
  if (complete) onjoin?.(code);
}
</script>

<div class="room">
  {#if mode === "display"}
    <div class="shown">
      <div class="code" role="group" aria-label={ro.lobby.codeSpoken(spokenRoomCode(code))}>
        {#each [...code] as letter, index (index)}
          <span class="cell" aria-hidden="true">{letter}</span>
        {/each}
      </div>
      {#if waiting}
        <div class="seat">
          <span class="seat-title">{ro.lobby.waitingTitle}</span>
          <span class="seat-place">{ro.lobby.emptySlot}</span>
        </div>
      {/if}
    </div>
    <Button
      label={copied ? ro.lobby.linkCopied : ro.lobby.copyLink}
      icon={copied ? "check" : "link"}
      onclick={copy}
    />
    <p class="hint">{ro.lobby.waitingHint}</p>
  {:else}
    <TextField
      label={ro.lobby.codeLabel}
      variant="code"
      cells
      ariaLabel={ro.lobby.codeInputLabel}
      rule={ro.lobby.codeHint}
      bind:value={code}
      onenter={join}
      {demo}
    />
    {#if failure}
      <div class="failure">
        <FailureMessage kind="rejection" message={failure} />
      </div>
    {/if}
    <Button
      label={ro.lobby.join}
      variant={complete ? "primary" : "secondary"}
      disabled={!complete}
      onclick={join}
    />
  {/if}
</div>

<style>
  .room {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-3);
  }
  .shown {
    display: flex;
    align-items: center;
    gap: var(--space-6);
  }
  .code {
    display: flex;
    gap: var(--space-2);
    user-select: all;
  }
  .cell {
    width: 48px;
    height: 56px;
    display: grid;
    place-items: center;
    background: var(--panel-raised);
    border: var(--border-hairline) solid var(--border-strong);
    border-radius: var(--radius-md);
    font: var(--type-code);
    color: var(--text);
  }
  .seat {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: var(--space-1);
    min-width: 200px;
    height: 56px;
    padding: 0 var(--space-4);
    border: var(--border-hairline) dashed var(--border-strong);
    border-radius: var(--radius-md);
  }
  .seat-title {
    font: var(--type-label);
    color: var(--text);
  }
  .seat-place {
    font: var(--type-caption);
    color: var(--text-muted);
  }
  .hint {
    margin: 0;
    font: var(--type-caption);
    color: var(--text-muted);
  }
  .failure {
    width: 520px;
    max-width: 100%;
  }
</style>
