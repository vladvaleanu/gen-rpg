<script lang="ts">
import { ro } from "./copy/ro";
import { router } from "./lib/router.svelte";
</script>

<!-- The screens of docs/screens/ arrive with PR 6.3; until then the shell shows the title. -->
<main data-route={router.current}>
  <h1>{ro.entry.title}</h1>
  <p>{ro.entry.tagline}</p>
</main>

<style>
  main {
    min-height: 100vh;
    display: grid;
    place-content: center;
    gap: 12px;
    text-align: center;
  }
  h1 {
    font-family: var(--font-display);
    font-weight: 700;
    font-size: 32px;
    color: var(--text);
    margin: 0;
  }
  p {
    font-family: var(--font-ui);
    color: var(--text-muted);
    margin: 0;
  }
</style>
