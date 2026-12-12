<script lang="ts">
/**
 * 02 · Alegerea clasei (docs/screens/02-clasa.md): the Ash Mage or the Frost Knight, as two
 * radios. The choice is kept in localStorage and sent with every room join (the server has no
 * profile endpoint for it). A player who came from an invitation goes on into that room.
 */
import { CLASS_IDS, type ClassId } from "@arena/runes";
import Button from "../components/Button.svelte";
import ClassCard from "../components/ClassCard.svelte";
import { ro } from "../copy/ro";
import { nextStep } from "../lib/flow";
import { focusOnMount } from "../lib/focus";
import { router } from "../lib/router.svelte";
import { session } from "../lib/session.svelte";

let chosen = $state<ClassId | null>(session.classId);
let group: HTMLDivElement | undefined = $state();

function confirm() {
  if (!chosen) return;
  session.chooseClass(chosen);
  const next = nextStep(true, session.invite);
  router.go(next.route, next.param);
}

/** Enter on a card chooses it and goes on (docs/screens/02-clasa.md, "Interacțiuni"). */
function keydown(event: KeyboardEvent) {
  if (event.key !== "Enter" || !group) return;
  const radios = [...group.querySelectorAll<HTMLElement>('[role="radio"]')];
  const focused = CLASS_IDS[radios.indexOf(document.activeElement as HTMLElement)];
  if (!focused) return;
  event.preventDefault();
  chosen = focused;
  confirm();
}
</script>

<main class="class-select" data-screen="clasa">
  <header class="head">
    <h1 tabindex="-1" use:focusOnMount>{ro.classSelect.title}</h1>
    <p class="subtitle">{ro.classSelect.subtitle}</p>
  </header>

  <!-- svelte-ignore a11y_interactive_supports_focus -->
  <div
    bind:this={group}
    class="cards"
    role="radiogroup"
    aria-label={ro.classSelect.title}
    onkeydown={keydown}
  >
    {#each CLASS_IDS as classId, index (classId)}
      <ClassCard
        {classId}
        selected={chosen === classId}
        tabindex={chosen === classId || (chosen === null && index === 0) ? 0 : -1}
        onselect={() => {
          chosen = classId;
        }}
      />
    {/each}
  </div>

  <Button
    variant="primary"
    large
    label={ro.classSelect.confirm}
    disabled={chosen === null}
    onclick={confirm}
  />
</main>

<style>
  .class-select {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--space-8);
    padding: var(--space-12) var(--space-6);
    background: var(--sky);
    color: var(--text);
  }
  .head {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--space-2);
    text-align: center;
  }
  h1 {
    margin: 0;
    font: var(--type-title-xl);
  }
  h1:focus {
    outline: none;
  }
  .subtitle {
    margin: 0;
    font: var(--type-body);
    color: var(--text-muted);
  }
  .cards {
    display: flex;
    gap: var(--space-8);
  }
</style>
