<script lang="ts">
/**
 * 09 · Grimoar (docs/screens/09-grimoar.md): your spells for your class, a field to write a new
 * one, the ritual that reads it (06-ritual.md: the words light up, the circle channels, the runes
 * settle one by one with their words, the name writes itself, never in under 1.2 s), then
 * „Păstrează în Grimoar”. A kept spell picked from the list shows its card and can be taken out.
 * Failures follow 07-esecuri.md, under the field; a rejection does not lock the field here. The
 * test on the dummy needs the scene (stage 7): until then its column holds only
 * `ro.grimoire.testEmpty`. No early reading: only „Incantează” spends an interpretation.
 */
import { CLASSES, type ClassId, type EffectId, type ElementId, type FormId } from "@arena/runes";
import { onDestroy, onMount, tick } from "svelte";
import Portrait from "../art/Portrait.svelte";
import Button from "../components/Button.svelte";
import IncantationField from "../components/IncantationField.svelte";
import Panel from "../components/Panel.svelte";
import RuneCircle from "../components/RuneCircle.svelte";
import SpellCard from "../components/SpellCard.svelte";
import { ro } from "../copy/ro";
import Icon from "../icons/Icon.svelte";
import { ApiError, api, type GrimoireSpell, type Reading } from "../lib/api";
import { focusOnMount } from "../lib/focus";
import { readyAt, settleAt } from "../lib/ritual";
import { router } from "../lib/router.svelte";
import { session } from "../lib/session.svelte";
import { type SpellView, spellView } from "../lib/view";
import { motion } from "../theme/tokens";

/** The match bar's Grimoire slots: fewer kept spells and the preparation could not fill them. */
const MINIMUM_SPELLS = 3;

type Phase = "idle" | "ink" | "settling" | "ready";
type Failed = Exclude<Reading, { status: "ok" }> | { status: "unreachable" };

/** The spell just written: its words, its card (with the words under the runes). */
interface Fresh {
  readonly text: string;
  readonly view: SpellView;
  /** The same mechanics under the same name are already kept. */
  readonly alreadyKept: boolean;
}

interface Failure {
  readonly kind: "rejection" | "dissipated";
  readonly message: string;
  readonly underline: readonly string[];
  readonly circle: "retracting" | "dissipating" | "hidden";
  /** The field's text when it failed: writing again hides the message. */
  readonly text: string;
}

const uid = $props.id();
const runesId = `${uid}-runes`;
const confirmId = `${uid}-confirm`;

const classId = $derived(session.classId as ClassId);
const element = $derived(CLASSES[classId].element);

let spells = $state.raw<GrimoireSpell[] | null>(null);
let listUnreachable = $state(false);
let text = $state("");
let phase = $state<Phase>("idle");
let fresh = $state.raw<Fresh | null>(null);
/** The id the spell just written got when it was kept. */
let keptId = $state<string | null>(null);
let selectedId = $state<string | null>(null);
let failure = $state.raw<Failure | null>(null);
/** A word under the Proba column's button: the server was not reached, or refused the removal. */
let notice = $state<"unreachable" | "minimum" | null>(null);
let saving = $state(false);
let removing = $state(false);
let removal = $state.raw<GrimoireSpell | null>(null);
let succeeded = $state(false);
let fieldFocused = $state(false);
let live = $state("");

let list: HTMLUListElement | undefined = $state();
let fieldBox: HTMLDivElement | undefined = $state();
let saveBox: HTMLDivElement | undefined = $state();
let dialog: HTMLDialogElement | undefined = $state();

/** Bumped by every new incantation and on leaving: a ritual from before stops where it is. */
let seq = 0;

const ritual = $derived(phase === "ink" || phase === "settling");
const views = $derived(new Map((spells ?? []).map((spell) => [spell.id, viewOf(spell)])));
const selected = $derived(spells?.find((spell) => spell.id === selectedId) ?? null);
/** The Runes column shows the spell just written until another one is picked from the list. */
const showingFresh = $derived(fresh !== null && (selectedId === null || selectedId === keptId));
const shown = $derived(
  showingFresh ? (fresh?.view ?? null) : selected ? (views.get(selected.id) ?? null) : null,
);
const shownFailure = $derived(failure && failure.text === text ? failure : null);
const canSave = $derived(
  showingFresh && phase === "ready" && keptId === null && fresh?.alreadyKept === false,
);
const atMinimum = $derived((spells?.length ?? 0) <= MINIMUM_SPELLS);
/** The list's one Tab stop: the selected spell, or the first. */
const focusId = $derived(selected?.id ?? spells?.[0]?.id ?? null);
const circleState = $derived(
  phase === "ink"
    ? "channeling"
    : phase === "settling"
      ? "settling"
      : shown
        ? "ready"
        : (shownFailure?.circle ?? "hidden"),
);

function viewOf(spell: GrimoireSpell): SpellView {
  return spellView({
    name: spell.name,
    form: spell.form as FormId,
    element: spell.element as ElementId,
    effects: spell.effects as EffectId[],
  });
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, Math.max(0, ms)));

/** A refused token: the server no longer knows the player, back to the entry. */
function forgotten() {
  seq += 1;
  session.forget();
  router.replace("intrare");
}

async function load() {
  const token = session.token;
  if (!token) return;
  listUnreachable = false;
  try {
    spells = await api.grimoire(token, classId);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) forgotten();
    else listUnreachable = true;
  }
}

onMount(() => {
  void load();
});

onDestroy(() => {
  seq += 1;
});

function failureOf(failed: Failed, fieldText: string): Failure {
  const base = { text: fieldText, underline: [], circle: "hidden" } as const;
  switch (failed.status) {
    case "rejected":
      return {
        ...base,
        kind: "rejection",
        message: ro.failures.rejection[failed.category][classId],
        // `moderation` underlines nothing: the refused words are not repeated (07-esecuri.md).
        underline: failed.quote && failed.category !== "moderation" ? [failed.quote] : [],
        circle: "retracting",
      };
    case "dissipated":
      return {
        ...base,
        kind: "dissipated",
        message: ro.failures.dissipated,
        circle: "dissipating",
      };
    case "rateLimited":
      return { ...base, kind: "rejection", message: ro.failures.rateLimited };
    case "unreachable":
      return { ...base, kind: "rejection", message: ro.common.serverUnreachable };
  }
}

/** „Incantează”: the ritual, the reading, then the runes settle and the card is ready. */
async function incant(words: string) {
  const token = session.token;
  if (!token || ritual) return;
  seq += 1;
  const mine = seq;
  const fieldText = text;
  const started = performance.now();
  selectedId = null;
  fresh = null;
  keptId = null;
  failure = null;
  notice = null;
  phase = "ink";
  live = ro.incantation.channelingLive;

  let reading: Reading | { status: "unreachable" };
  try {
    reading = await Promise.race([
      api.read(token, classId, words),
      // Past the ritual's ceiling the incantation is lost; a later answer is ignored.
      wait(motion.ritual.max).then((): Reading => ({ status: "dissipated" })),
    ]);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      if (mine === seq) forgotten();
      return;
    }
    // An answer the server could not give is a dissipated incantation; no answer, no server.
    reading = error instanceof ApiError ? { status: "dissipated" } : { status: "unreachable" };
  }
  if (mine !== seq) return;

  const answered = performance.now() - started;
  const settlingFrom = settleAt(answered);
  await wait(settlingFrom - answered);
  if (mine !== seq) return;

  if (reading.status !== "ok") {
    phase = "idle";
    live = "";
    failure = failureOf(reading, fieldText);
    return;
  }

  const { spell, alreadySaved } = reading;
  const view = spellView({
    name: spell.name,
    form: spell.form,
    element: spell.element,
    effects: spell.effects,
    quotes: spell.quotes,
    dropped: spell.dropped,
  });
  fresh = { text: words, view, alreadyKept: alreadySaved !== null };
  succeeded = true;
  phase = "settling";
  await wait(readyAt(settlingFrom, view.runes.length, view.name.length) - settlingFrom);
  if (mine !== seq) return;

  phase = "ready";
  live = ro.incantation.settledLive(view.name);
  // The next step takes the focus (and the screen's one accent) from the field.
  if (canSave && fieldBox?.contains(document.activeElement)) {
    await tick();
    saveBox?.querySelector("button")?.focus();
  }
}

/** „Păstrează în Grimoar”: the same words again (from the cache), kept on the server. */
async function save() {
  const token = session.token;
  const kept = fresh;
  if (!token || !kept || !canSave || saving) return;
  saving = true;
  notice = null;
  try {
    const { spell } = await api.save(token, classId, kept.text);
    spells = [...(spells ?? []), spell];
    if (fresh === kept) {
      // The button gives way to „Scoate din Grimoar”: the focus follows the spell into the list.
      const hadFocus = saveBox?.contains(document.activeElement) ?? false;
      keptId = spell.id;
      selectedId = spell.id;
      if (hadFocus) {
        await tick();
        focusOption(spell.id);
      }
    }
  } catch (error) {
    if (!(error instanceof ApiError)) notice = "unreachable";
    else if (error.status === 401) forgotten();
    else if (error.status === 409) {
      if (fresh === kept) fresh = { ...kept, alreadyKept: true };
      void load();
    } else if (error.reading && error.reading.status !== "ok") {
      failure = failureOf(error.reading, text);
    } else notice = "unreachable";
  } finally {
    saving = false;
  }
}

function select(id: string) {
  if (ritual || id === selectedId) return;
  selectedId = id;
  notice = null;
  // Another spell picked: the one just written leaves the column (its words stay in the field).
  if (id !== keptId) {
    fresh = null;
    keptId = null;
    phase = "idle";
  }
}

function focusOption(id: string | null) {
  if (!id || !list) return;
  list.querySelector<HTMLElement>(`[data-spell-id="${CSS.escape(id)}"]`)?.focus();
}

/** Up and down move the selection; Delete asks to take the selected spell out (09-grimoar.md). */
function optionKeydown(event: KeyboardEvent, index: number) {
  if (event.target !== event.currentTarget || !spells) return;
  if (event.key === "Delete") {
    event.preventDefault();
    askRemoval();
    return;
  }
  const last = spells.length - 1;
  const target = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: last }[event.key];
  if (target === undefined) return;
  event.preventDefault();
  const next = spells[Math.max(0, Math.min(last, target))];
  if (!next) return;
  select(next.id);
  focusOption(next.id);
}

/** „Vrajă nouă”: an empty field, an empty Runes column. */
async function newSpell() {
  if (ritual) return;
  seq += 1;
  selectedId = null;
  fresh = null;
  keptId = null;
  failure = null;
  notice = null;
  phase = "idle";
  text = "";
  await tick();
  fieldBox?.querySelector("textarea")?.focus();
}

function askRemoval() {
  if (!selected || removing) return;
  if (atMinimum) {
    live = ro.grimoire.minimumSpells;
    return;
  }
  notice = null;
  removal = selected;
  dialog?.showModal();
}

async function remove() {
  const token = session.token;
  const target = removal;
  dialog?.close();
  if (!token || !target || removing) return;
  removing = true;
  try {
    await api.removeSpell(token, target.id);
    const before = spells ?? [];
    const index = before.findIndex((spell) => spell.id === target.id);
    const rest = before.filter((spell) => spell.id !== target.id);
    spells = rest;
    if (keptId === target.id) {
      fresh = null;
      keptId = null;
    }
    // The selection moves to the spell that took its place, and the focus with it.
    const next = rest[Math.min(Math.max(index, 0), rest.length - 1)];
    selectedId = next?.id ?? null;
    await tick();
    focusOption(selectedId);
  } catch (error) {
    if (!(error instanceof ApiError)) notice = "unreachable";
    else if (error.status === 401) forgotten();
    else {
      // 409: the server counted fewer spells than this list; either way, its list wins.
      if (error.status === 409) notice = "minimum";
      void load();
    }
  } finally {
    removing = false;
  }
}

function focusOut(event: FocusEvent) {
  const next = event.relatedTarget;
  if (!(next instanceof Node && fieldBox?.contains(next))) fieldFocused = false;
}
</script>

<main class="grimoire" data-screen="grimoar">
  <header class="bar">
    <div class="title">
      <h1 tabindex="-1" use:focusOnMount>{ro.grimoire.title}</h1>
      <p class="muted">{ro.grimoire.subtitle}</p>
    </div>
    <div class="you">
      <Button label={ro.grimoire.backToLobby} onclick={() => router.go("lobby")} />
      <span class="portrait"><Portrait {classId} size={54} /></span>
      <span class="identity">
        <span class="name">{session.player?.name}</span>
        <span class="class">{CLASSES[classId].label}</span>
      </span>
    </div>
  </header>

  <div class="columns">
    <Panel
      title={ro.grimoire.yourSpells}
      info={spells ? ro.grimoire.spellCount(spells.length) : undefined}
    >
      <div class="stack">
        <Button label={ro.grimoire.newSpell} icon="quill" disabled={ritual} onclick={newSpell} />
        {#if listUnreachable}
          <p class="muted" role="alert">{ro.common.serverUnreachable}</p>
          <Button label={ro.common.tryAgain} onclick={load} />
        {/if}
        {#if spells}
          <ul bind:this={list} class="list" role="listbox" aria-label={ro.grimoire.yourSpells}>
            {#each spells as spell, index (spell.id)}
              {@const view = views.get(spell.id)}
              <li
                class="option"
                class:selected={spell.id === selectedId}
                role="option"
                aria-selected={spell.id === selectedId}
                tabindex={spell.id === focusId ? 0 : -1}
                data-spell-id={spell.id}
                onclick={() => select(spell.id)}
                onkeydown={(event) => optionKeydown(event, index)}
              >
                {#if view}<SpellCard spell={view} variant="compact" />{/if}
                {#if spell.starter}<span class="badge">{ro.grimoire.starterBadge}</span>{/if}
              </li>
            {/each}
          </ul>
        {/if}
      </div>
    </Panel>

    <Panel>
      <div class="stack wide">
        <div
          bind:this={fieldBox}
          onfocusin={() => {
            fieldFocused = true;
          }}
          onfocusout={focusOut}
        >
          <IncantationField
            bind:value={text}
            label={ro.grimoire.steps.write}
            size="grimoire"
            {element}
            examples={succeeded || ritual ? [] : ro.incantation.examples[classId]}
            state={ritual ? "incanting" : "idle"}
            underline={shownFailure?.underline ?? []}
            failure={shownFailure
              ? { kind: shownFailure.kind, message: shownFailure.message }
              : undefined}
            onsubmit={incant}
          />
        </div>

        <section class="runes" aria-labelledby={runesId}>
          <h2 id={runesId} class="step">{ro.grimoire.steps.runes}</h2>
          <div class="runes-body">
            <RuneCircle
              state={circleState}
              {element}
              runes={phase === "ink" ? [] : (shown?.runes.map((rune) => rune.id) ?? [])}
            />
            <div class="card">
              {#if shown}
                {#key showingFresh ? `fresh:${fresh?.text}` : selectedId}
                  <SpellCard
                    spell={shown}
                    state={showingFresh && phase === "settling" ? "settling" : "ready"}
                    showQuotes={showingFresh}
                    pertinent={showingFresh && phase === "ready"}
                    castable={false}
                  />
                {/key}
                {#if showingFresh && phase === "ready"}
                  <p class="caption">{ro.grimoire.privateNote}</p>
                {/if}
              {:else if circleState === "hidden"}
                <!-- No card and no circle: nothing read yet, or no reading came back. -->
                <p class="muted">{ro.grimoire.runesEmpty}</p>
              {/if}
            </div>
          </div>
        </section>
      </div>
    </Panel>

    <Panel title={ro.grimoire.steps.test}>
      <div class="stack">
        <p class="muted">{ro.grimoire.testEmpty}</p>
        <div class="action">
          <div aria-live="polite">
            {#if showingFresh && keptId !== null}
              <p class="note"><Icon name="check" size={16} />{ro.grimoire.saved}</p>
            {:else if showingFresh && phase === "ready" && fresh?.alreadyKept}
              <p class="note"><Icon name="check" size={16} />{ro.grimoire.alreadySaved}</p>
            {/if}
          </div>
          {#if selected}
            <Button
              label={ro.grimoire.remove}
              disabled={atMinimum}
              reason={atMinimum ? ro.grimoire.minimumSpells : undefined}
              pending={removing}
              onclick={askRemoval}
            />
          {:else if !(showingFresh && phase === "ready" && fresh?.alreadyKept)}
            <div bind:this={saveBox}>
              <Button
                variant={canSave && !fieldFocused ? "primary" : "secondary"}
                large
                label={ro.grimoire.save}
                disabled={!canSave}
                pending={saving}
                onclick={save}
              />
            </div>
          {/if}
          <div aria-live="polite">
            {#if notice === "unreachable"}
              <p class="notice muted">{ro.common.serverUnreachable}</p>
            {:else if notice === "minimum" && !atMinimum}
              <p class="notice muted">{ro.grimoire.minimumSpells}</p>
            {/if}
          </div>
        </div>
      </div>
    </Panel>
  </div>

  <p class="sr" aria-live="polite">{live}</p>

  <dialog
    bind:this={dialog}
    class="confirm"
    aria-labelledby={confirmId}
    onclose={() => {
      removal = null;
    }}
  >
    <p id={confirmId} class="question">{removal ? ro.grimoire.removeConfirm(removal.name) : ""}</p>
    <div class="choices">
      <Button label={ro.common.cancel} onclick={() => dialog?.close()} />
      <Button variant="primary" label={ro.common.confirm} onclick={remove} />
    </div>
  </dialog>
</main>

<style>
  .grimoire {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    gap: var(--space-6);
    padding: var(--space-6) var(--space-6) var(--space-8);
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
  .muted {
    font: var(--type-ui);
    font-weight: 400;
    color: var(--text-muted);
  }
  .caption {
    font: var(--type-caption);
    color: var(--text-muted);
  }

  .bar {
    min-height: 64px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-4);
    padding-bottom: var(--space-4);
    border-bottom: var(--border-hairline) solid var(--border);
  }
  .title {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: var(--space-2) var(--space-4);
  }
  .you {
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

  /* 1440: list 360, test 420; from 1280 the list narrows to 300 (09-grimoar.md, "Regiuni"). */
  .columns {
    display: grid;
    grid-template-columns: 360px minmax(0, 1fr) 420px;
    align-items: start;
    gap: var(--space-4);
  }
  @media (max-width: 1365px) {
    .columns {
      grid-template-columns: 300px minmax(0, 1fr) 420px;
    }
  }
  .stack {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-4);
  }
  .wide {
    align-items: stretch;
    gap: var(--space-6);
  }

  .list {
    align-self: stretch;
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .option {
    position: relative;
    padding: var(--space-1);
    border-radius: var(--radius-lg);
    border: var(--border-focus) solid transparent;
    cursor: pointer;
  }
  .option:focus-visible {
    outline: var(--border-focus) solid var(--text);
    outline-offset: var(--border-focus-offset);
  }
  .option.selected {
    border-color: var(--gold);
  }
  /* On the compact card's empty corner, next to its cost. */
  .badge {
    position: absolute;
    right: var(--space-4);
    bottom: var(--space-4);
    padding: 0 var(--space-2);
    border-radius: var(--radius-sm);
    border: var(--border-hairline) solid var(--border-strong);
    font: var(--type-caption);
    color: var(--text-muted);
    white-space: nowrap;
  }

  .step {
    margin: 0 0 var(--space-3);
    font: var(--type-section);
    letter-spacing: var(--type-section-tracking);
    color: var(--gold);
  }
  .runes-body {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: var(--space-4);
  }
  .card {
    flex: 1 1 340px;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  /* The live regions stay in place, empty or not; their texts carry the spacing. */
  .action {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
  }
  .note {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    margin-bottom: var(--space-3);
    font: var(--type-ui);
  }
  .notice {
    margin-top: var(--space-3);
  }

  .confirm {
    max-width: 420px;
    padding: var(--space-5);
    background: var(--panel-raised);
    color: var(--text);
    border: var(--border-hairline) solid var(--border-strong);
    border-radius: var(--radius-lg);
  }
  .confirm::backdrop {
    background: color-mix(in srgb, var(--bg) 70%, transparent);
  }
  .question {
    margin-bottom: var(--space-5);
    font: var(--type-ui);
  }
  .choices {
    display: flex;
    justify-content: flex-end;
    gap: var(--space-3);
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
