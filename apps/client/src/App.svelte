<script lang="ts">
/**
 * The screens of docs/screens/, one per route, and the flow between them: the saved token is
 * checked first; then every screen that needs a player, a class or a room sends the player to
 * the missing step, and inside a room its phase picks the screen (lib/flow.ts).
 */
import { onMount } from "svelte";
import { redirectFor } from "./lib/flow";
import { game } from "./lib/game.svelte";
import { router } from "./lib/router.svelte";
import { session } from "./lib/session.svelte";
import Battle from "./screens/Battle.svelte";
import ClassSelect from "./screens/ClassSelect.svelte";
import Entry from "./screens/Entry.svelte";
import Grimoire from "./screens/Grimoire.svelte";
import Lobby from "./screens/Lobby.svelte";
import Preparation from "./screens/Preparation.svelte";
import Result from "./screens/Result.svelte";
import UiLab from "./screens/UiLab.svelte";

onMount(() => {
  void session.restore();
});

const redirect = $derived(
  session.ready
    ? redirectFor({
        at: { route: router.current, ...(router.param ? { param: router.param } : {}) },
        hasPlayer: session.player !== null,
        hasClass: session.classId !== null,
        phase: game.room?.phase ?? null,
        finished: game.finished !== null,
      })
    : null,
);

$effect(() => {
  if (!redirect) return;
  if (redirect.invite) session.keepInvite(redirect.invite);
  router.replace(redirect.to.route, redirect.to.param);
});
</script>

{#if router.current === "ui-lab"}
  <UiLab />
{:else if router.current === "scena-lab"}
  <!-- The lab loads with the scene, only when it is opened. -->
  {#await import("./screens/SceneLab.svelte") then lab}
    <lab.default />
  {/await}
{:else if !session.ready || redirect}
  <!-- The saved token is being checked, or the flow is moving on: nothing to show yet. -->
  <main class="blank"></main>
{:else if router.current === "intrare"}
  <Entry />
{:else if router.current === "clasa"}
  <ClassSelect />
{:else if router.current === "lobby"}
  <Lobby />
{:else if router.current === "pregatire"}
  <Preparation />
{:else if router.current === "lupta"}
  <Battle />
{:else if router.current === "rezultat"}
  <Result />
{:else if router.current === "grimoar"}
  <Grimoire />
{/if}

<style>
  :global(*),
  :global(*::before),
  :global(*::after) {
    box-sizing: border-box;
  }
  .blank {
    min-height: 100vh;
    background: var(--sky);
  }
</style>
