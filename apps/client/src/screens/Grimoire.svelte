<script lang="ts">
/**
 * 09 · Grimoar: a placeholder until PR 6.4 (#25) builds the screen of docs/screens/09-grimoar.md.
 * It only keeps the lobby's way in and out.
 */
import Button from "../components/Button.svelte";
import { ro } from "../copy/ro";
import { focusOnMount } from "../lib/focus";
import { router } from "../lib/router.svelte";
</script>

<main class="grimoire" data-screen="grimoar">
  <h1 tabindex="-1" use:focusOnMount>{ro.grimoire.title}</h1>
  <Button label={ro.grimoire.backToLobby} onclick={() => router.go("lobby")} />
</main>

<style>
  .grimoire {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--space-6);
    background: var(--sky);
    color: var(--text);
  }
  h1 {
    margin: 0;
    font: var(--type-title-xl);
  }
  h1:focus {
    outline: none;
  }
</style>
