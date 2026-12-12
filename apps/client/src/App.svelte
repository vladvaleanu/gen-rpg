<script lang="ts">
import { ro } from "./copy/ro";
import { router } from "./lib/router.svelte";
import UiLab from "./screens/UiLab.svelte";
</script>

{#if router.current === "ui-lab"}
  <UiLab />
{:else}
  <!-- The screens of docs/screens/ arrive with PR 6.3; until then the shell shows the title. -->
  <main class="placeholder" data-route={router.current}>
    <h1>{ro.entry.title}</h1>
    <p>{ro.entry.tagline}</p>
  </main>
{/if}

<style>
  :global(*),
  :global(*::before),
  :global(*::after) {
    box-sizing: border-box;
  }
  .placeholder {
    min-height: 100vh;
    display: grid;
    place-content: center;
    gap: var(--space-3);
    text-align: center;
  }
  h1 {
    font: var(--type-title-xl);
    color: var(--text);
    margin: 0;
  }
  p {
    font-family: var(--font-ui);
    color: var(--text-muted);
    margin: 0;
  }
</style>
