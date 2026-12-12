<script lang="ts">
/**
 * 03 · Lobby (docs/screens/03-lobby.md): create a room and share its link or code, or join one
 * by code; then wait for the opponent. App moves on to the preparation when the room fills. An
 * invitation (`#/lobby/KVRTM`) fills the code and joins at once.
 */
import { CLASSES, type ClassId } from "@arena/runes";
import { untrack } from "svelte";
import Portrait from "../art/Portrait.svelte";
import Button from "../components/Button.svelte";
import FailureMessage from "../components/FailureMessage.svelte";
import Panel from "../components/Panel.svelte";
import RoomCode from "../components/RoomCode.svelte";
import { ro } from "../copy/ro";
import { focusOnMount } from "../lib/focus";
import { game } from "../lib/game.svelte";
import { extractRoomCode, ROOM_CODE_LENGTH } from "../lib/room-code";
import { type RoomFailure, roomFailure } from "../lib/room-errors";
import { router } from "../lib/router.svelte";
import { inviteLink } from "../lib/routes";
import { session } from "../lib/session.svelte";

/** How long „Cod copiat” stays (as RoomCode's „Link copiat”). */
const COPIED_MS = 2000;

const FAILURES: Record<Exclude<RoomFailure, "unknownPlayer">, string> = {
  notFound: ro.lobby.errors.notFound,
  full: ro.lobby.errors.full,
  closed: ro.lobby.errors.closed,
  unreachable: ro.common.serverUnreachable,
};

const classId = $derived(session.classId as ClassId);
const waiting = $derived(game.room?.phase === "waiting");
const roomCode = $derived(game.room?.code ?? "");
const link = $derived(roomCode ? inviteLink(window.location, roomCode) : "");

/** „Bine ai revenit”, once a session, for a player who came back with a saved token. */
const greet = session.greetOnce();

let creating = $state(false);
let joining = $state(false);
let code = $state("");
/** Under the code: the last join's answer. */
let failure = $state<string | undefined>();
/** …or the room that closed under you. */
const shownFailure = $derived(failure ?? (game.lost ? ro.lobby.errors.closed : undefined));
let createFailure = $state<string | undefined>();
let linkCopied = $state(false);
let codeCopied = $state(false);
let codeTimer: ReturnType<typeof setTimeout> | undefined;

const live = $derived(linkCopied ? ro.lobby.linkCopied : codeCopied ? ro.lobby.codeCopied : "");

/** The invitation's code: from the address, or kept while the player chose a name and a class. */
$effect(() => {
  const invite = router.param ?? session.invite;
  if (!invite || game.room) return;
  session.clearInvite();
  if (router.param) router.replace("lobby");
  const invited = extractRoomCode(invite);
  untrack(() => {
    code = invited;
    void join(invited);
  });
});

/** A refused token: the player is unknown to the server, back to the entry (with the code). */
function forgotten(code?: string) {
  session.forget();
  if (code) session.keepInvite(code);
  router.replace("intrare");
}

async function create() {
  if (creating || joining || !session.token) return;
  creating = true;
  createFailure = undefined;
  failure = undefined;
  game.lost = false;
  try {
    await game.create(session.token, classId);
  } catch (error) {
    const kind = roomFailure(error);
    if (kind === "unknownPlayer") forgotten();
    else createFailure = FAILURES[kind];
  } finally {
    creating = false;
  }
}

async function join(value: string) {
  if (creating || joining || !session.token) return;
  if (value.length !== ROOM_CODE_LENGTH) {
    failure = ro.lobby.errors.codeFormat;
    return;
  }
  joining = true;
  failure = undefined;
  createFailure = undefined;
  game.lost = false;
  try {
    await game.join(value, session.token, classId);
  } catch (error) {
    const kind = roomFailure(error);
    if (kind === "unknownPlayer") forgotten(value);
    else failure = FAILURES[kind];
  } finally {
    joining = false;
  }
}

async function copyCode() {
  try {
    await navigator.clipboard.writeText(roomCode);
  } catch {
    return; // Not copied: the code stays selectable on screen.
  }
  codeCopied = true;
  clearTimeout(codeTimer);
  codeTimer = setTimeout(() => {
    codeCopied = false;
  }, COPIED_MS);
}

async function closeRoom() {
  await game.leave();
}

function notYou() {
  session.forget();
  router.go("intrare");
}
</script>

{#snippet you()}
  <span class="portrait"><Portrait {classId} size={54} /></span>
  <span class="identity">
    <span class="name">{session.player?.name}</span>
    <span class="class">{CLASSES[classId].label}</span>
  </span>
{/snippet}

<main class="lobby" data-screen="lobby">
  {#if waiting}
    <div class="waiting">
      <header class="head centered">
        <h1 tabindex="-1" use:focusOnMount>{ro.lobby.waitingTitle}</h1>
      </header>

      <div class="face">
        <div class="seat">{@render you()}</div>
        <div class="seat empty">
          <span class="portrait hollow" aria-hidden="true"></span>
          <span class="identity"><span class="class">{ro.lobby.emptySlot}</span></span>
        </div>
      </div>

      <Panel>
        <div class="share">
          <div data-room-code={roomCode}>
            <RoomCode mode="display" code={roomCode} {link} bind:copied={linkCopied} />
          </div>
          <p class="link-line">
            <span class="link-label">{ro.lobby.linkLabel}</span>
            <span class="link-text">{link}</span>
          </p>
          <Button
            label={codeCopied ? ro.lobby.codeCopied : ro.lobby.copyCode}
            icon={codeCopied ? "check" : undefined}
            onclick={copyCode}
          />
        </div>
      </Panel>

      <Button label={ro.lobby.closeRoom} onclick={closeRoom} />
      <p class="sr" aria-live="polite">{live}</p>
    </div>
  {:else}
    <header class="bar">
      <h1 tabindex="-1" use:focusOnMount>{ro.lobby.title}</h1>
      <div class="you">
        {@render you()}
        <button type="button" class="link" onclick={() => router.go("clasa")}>
          {ro.lobby.changeClass}
        </button>
      </div>
    </header>

    {#if greet && session.player}
      <p class="greeting">
        {ro.entry.welcomeBack(session.player.name)}
        <button type="button" class="link" onclick={notYou}>{ro.entry.notYou}</button>
      </p>
    {/if}

    <div class="panels">
      <Panel title={ro.lobby.createRoom}>
        <div class="panel-body">
          <p class="hint">{ro.lobby.createHint}</p>
          <Button
            variant="primary"
            large
            label={ro.lobby.createRoom}
            pending={creating}
            onclick={create}
          />
          {#if createFailure}<FailureMessage kind="rejection" message={createFailure} />{/if}
        </div>
      </Panel>
      <Panel title={ro.lobby.joinRoom}>
        <RoomCode mode="entry" bind:code failure={shownFailure} onjoin={join} />
      </Panel>
    </div>

    <div class="bands">
      <Panel title={ro.lobby.grimoire} headingLevel={2}>
        <div class="band">
          <p class="hint">{ro.lobby.grimoireHint}</p>
          <Button label={ro.lobby.openGrimoire} onclick={() => router.go("grimoar")} />
        </div>
      </Panel>
    </div>
  {/if}
</main>

<style>
  .lobby {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--space-6);
    padding: var(--space-6) var(--space-8) var(--space-12);
    background: var(--sky);
    color: var(--text);
  }
  p {
    margin: 0;
  }
  h1 {
    margin: 0;
    font: var(--type-title-xl);
  }
  h1:focus {
    outline: none;
  }

  .bar {
    width: 100%;
    max-width: 1152px;
    min-height: 64px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-4);
  }
  .you,
  .seat {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }
  .portrait {
    width: var(--size-portrait);
    height: var(--size-portrait);
    flex: none;
    display: grid;
    place-items: center;
    overflow: hidden;
    border-radius: var(--radius-round);
    background: var(--panel-raised);
    border: var(--border-focus) solid var(--gold);
  }
  .identity {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }
  .name {
    font: var(--type-title-sm);
  }
  .class {
    font: var(--type-caption);
    color: var(--text-muted);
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
  .link:focus-visible {
    outline: var(--border-focus) solid var(--text);
    outline-offset: var(--border-focus-offset);
    border-radius: var(--radius-sm);
  }
  .greeting {
    width: 100%;
    max-width: 1152px;
    display: flex;
    gap: var(--space-3);
    align-items: baseline;
    font: var(--type-ui);
    font-weight: 400;
  }

  .panels {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 560px));
    gap: var(--space-8);
  }
  .panels > :global(*) {
    min-height: 280px;
  }
  .panel-body,
  .band {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-4);
  }
  .hint {
    font: var(--type-ui);
    font-weight: 400;
    color: var(--text-muted);
  }
  .bands {
    width: 100%;
    max-width: 1152px;
  }
  .band {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }

  .waiting {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--space-8);
    padding-top: var(--space-12);
  }
  .centered {
    text-align: center;
  }
  .face {
    display: flex;
    gap: var(--space-12);
  }
  .seat {
    min-width: 280px;
  }
  .empty {
    animation: breathe 3s ease-in-out infinite;
  }
  .hollow {
    background: transparent;
    border: var(--border-hairline) dashed var(--border-strong);
  }
  .share {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-4);
  }
  .link-line {
    display: flex;
    gap: var(--space-2);
    align-items: baseline;
  }
  .link-label {
    font: var(--type-caption);
    color: var(--text-muted);
  }
  .link-text {
    font: var(--type-num-sm);
    user-select: all;
  }
  @keyframes breathe {
    50% {
      opacity: 0.55;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .empty {
      animation: none;
    }
  }

  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
</style>
