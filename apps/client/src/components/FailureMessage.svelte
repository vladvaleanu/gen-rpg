<script lang="ts">
/**
 * FailureMessage (docs/design-system/components.md): one pattern for everything that does not
 * work out: rejections, not enough mana, a dissipated incantation. Game language, no „Eroare”,
 * no red, no exclamation. Rejection texts come from @arena/runes (messages.ts) through `ro`.
 */
import Icon from "../icons/Icon.svelte";

interface Props {
  /** rejection: one of the fixed categories; mana: not enough mana; dissipated: the ritual broke. */
  kind: "rejection" | "mana" | "dissipated";
  message: string;
  /** What happens now: „Vraja rămâne în slot.” */
  note?: string;
}

let { kind, message, note }: Props = $props();

/** The mana numbers of „Ai nevoie de 4 mană, ai 3.” are drawn in `mana`. */
const parts = $derived(
  kind === "mana"
    ? message.split(/(\d+)/).map((text) => ({ text, number: /^\d+$/.test(text) }))
    : [{ text: message, number: false }],
);
</script>

<div class="failure" role={kind === "dissipated" ? "alert" : "status"}>
  <span class="icon"><Icon name={kind === "mana" ? "pip" : "cracked"} /></span>
  <div class="text">
    <p class="message">
      {#each parts as part, index (index)}{#if part.number}<b>{part.text}</b>{:else}{part.text}{/if}{/each}
    </p>
    {#if note}<p class="note">{note}</p>{/if}
  </div>
</div>

<style>
  .failure {
    display: flex;
    gap: var(--space-3);
    align-items: flex-start;
    width: 100%;
    padding: var(--space-3) var(--space-4);
    background: var(--panel-raised);
    border: var(--border-hairline) solid var(--border-strong);
    border-radius: var(--radius-md);
    animation: failure-in var(--dur-panel) var(--ease-enter) both;
  }
  .icon {
    color: var(--text-muted);
  }
  .text {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }
  p {
    margin: 0;
  }
  .message {
    font: var(--type-ui);
    color: var(--text);
  }
  .message b {
    font-weight: 600;
    color: var(--mana);
  }
  .note {
    font: var(--type-caption);
    color: var(--text-muted);
  }
  @keyframes failure-in {
    from {
      opacity: 0;
      translate: 0 4px;
    }
  }
  @keyframes failure-fade {
    from {
      opacity: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .failure {
      animation: failure-fade var(--dur-reduced-fade) linear both;
    }
  }
</style>
