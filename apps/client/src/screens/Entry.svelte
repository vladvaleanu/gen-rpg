<script lang="ts">
/**
 * 01 · Intrare (docs/screens/01-intrare.md): a name, then the class. No account, no password: the
 * server creates an anonymous player and the token stays in localStorage. A player the saved
 * token still names skips the form: the page greets them and leads to the next step. Under it,
 * the quiet menu to everything built so far (Vlad's request for the home page).
 */
import Button from "../components/Button.svelte";
import Panel from "../components/Panel.svelte";
import TextField from "../components/TextField.svelte";
import { ro } from "../copy/ro";
import { ApiError } from "../lib/api";
import { nextStep } from "../lib/flow";
import { NAME_MAX_LENGTH, nameProblem } from "../lib/player-name";
import { router } from "../lib/router.svelte";
import { hashOf } from "../lib/routes";
import { SERVER_URL } from "../lib/server";
import { session } from "../lib/session.svelte";

let name = $state("");
let error = $state<string | undefined>();
let unreachable = $state(false);
let pending = $state(false);
let field: HTMLDivElement | undefined = $state();
let heading: HTMLHeadingElement | undefined = $state();

const known = $derived(session.player);
const next = $derived(nextStep(session.classId !== null, session.invite));

/** The home menu: the flow, the Grimoire, the components, and the server's own pages. */
const menu = $derived([
  ...(known ? [{ label: ro.home.play, href: hashOf(next.route, next.param) }] : []),
  { label: ro.home.grimoire, href: hashOf("grimoar") },
  { label: ro.home.uiLab, href: hashOf("ui-lab") },
  { label: ro.home.sceneLab, href: hashOf("scena-lab") },
  { label: ro.home.playground, href: `${SERVER_URL}/teren` },
  { label: ro.home.gallery, href: `${SERVER_URL}/design` },
]);

$effect(() => {
  // The focus starts in the field (docs/screens/01-intrare.md, "Interacțiuni și tastatură");
  // a known player starts on the heading.
  const input = field?.querySelector("input");
  if (input) input.focus();
  else heading?.focus({ preventScroll: true });
});

async function submit(event: SubmitEvent) {
  event.preventDefault();
  if (pending) return;
  unreachable = false;
  const problem = nameProblem(name);
  error = problem ? ro.entry.errors[problem] : undefined;
  if (problem) return;
  pending = true;
  try {
    await session.enter(name.trim());
    // A new player chooses a class first, even with one saved on this computer.
    router.go("clasa");
  } catch (failure) {
    if (failure instanceof ApiError && failure.status === 400) error = ro.entry.errors.refused;
    else unreachable = true;
  } finally {
    pending = false;
  }
}

function play() {
  router.go(next.route, next.param);
}

function notYou() {
  session.forget();
  name = "";
  error = undefined;
}
</script>

<main class="entry" data-screen="intrare">
  <header class="head">
    <h1 bind:this={heading} tabindex="-1">{ro.entry.title}</h1>
    <p class="tagline">{ro.entry.tagline}</p>
  </header>

  <div class="form">
    <Panel>
      {#if known}
        <div class="known">
          <p class="welcome">{ro.entry.welcomeBack(known.name)}</p>
          <Button variant="primary" large label={ro.entry.submit} onclick={play} />
          <button type="button" class="link" onclick={notYou}>{ro.entry.notYou}</button>
        </div>
      {:else}
        <form novalidate onsubmit={submit}>
          <div bind:this={field}>
            <TextField
              label={ro.entry.nameLabel}
              bind:value={name}
              placeholder={ro.entry.namePlaceholder}
              rule={ro.entry.nameRule}
              {error}
              maxlength={NAME_MAX_LENGTH}
              counter
              autocomplete="nickname"
            />
          </div>
          <Button variant="primary" large type="submit" label={ro.entry.submit} {pending} />
          {#if unreachable}
            <p class="unreachable" role="alert">{ro.common.serverUnreachable}</p>
          {/if}
        </form>
      {/if}
    </Panel>
  </div>

  <nav class="menu" data-menu aria-label={ro.home.menuLabel}>
    <ul>
      {#each menu as item (item.label)}
        <li><a href={item.href}>{item.label}</a></li>
      {/each}
    </ul>
  </nav>
</main>

<style>
  .entry {
    min-height: 100vh;
    display: grid;
    grid-template-rows: 1fr auto 1fr;
    justify-items: center;
    gap: var(--space-8);
    padding: var(--space-12) var(--space-6) var(--space-6);
    background: var(--sky);
    color: var(--text);
  }
  .head {
    align-self: end;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--space-3);
    text-align: center;
  }
  h1 {
    margin: 0;
    font: var(--type-title-xl);
    font-size: 56px;
    color: var(--text);
  }
  h1:focus {
    outline: none;
  }
  .tagline {
    margin: 0;
    font: var(--type-body);
    color: var(--text-muted);
  }
  .form {
    width: 440px;
  }
  form,
  .known {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: var(--space-4);
  }
  .form :global(.text-field) {
    width: 100%;
  }
  .known {
    align-items: flex-start;
  }
  .welcome,
  .unreachable {
    margin: 0;
    font: var(--type-ui);
    font-weight: 400;
  }
  .unreachable {
    color: var(--text);
  }
  .link {
    padding: 0;
    background: none;
    border: 0;
    color: var(--text-muted);
    font: var(--type-label);
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;
  }
  .link:hover {
    color: var(--text);
  }
  .link:focus-visible,
  .menu a:focus-visible {
    outline: var(--border-focus) solid var(--text);
    outline-offset: var(--border-focus-offset);
    border-radius: var(--radius-sm);
  }

  .menu {
    align-self: end;
  }
  .menu ul {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--space-2) var(--space-6);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .menu a {
    font: var(--type-label);
    color: var(--text-muted);
    text-decoration: none;
  }
  .menu a:hover {
    color: var(--text);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
</style>
