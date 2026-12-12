<script lang="ts">
/** One component of the design system in /ui-lab: a section named after it, for captures. */
import type { Snippet } from "svelte";

interface Props {
  /** The component's name, as in components.md and the code. */
  name: string;
  children: Snippet;
}

let { name, children }: Props = $props();
</script>

<section id="c-{name}" data-component={name} aria-labelledby="c-{name}-title" class="showcase">
  <h2 id="c-{name}-title" class="name">{name}</h2>
  <div class="states">
    {@render children()}
  </div>
</section>

<style>
  .showcase {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    padding: var(--space-6);
    background: var(--bg);
    border-top: var(--border-hairline) solid var(--border);
  }
  .name {
    margin: 0;
    font: var(--type-num-md);
    color: var(--gold);
  }
  .states {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: var(--space-6) var(--space-8);
  }
</style>
