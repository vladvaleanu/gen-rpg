<script lang="ts">
/**
 * 04 · Pregătire (docs/screens/04-pregatire.md): pick up to 3 spells of your Grimoire for the
 * match, see the match's bar fill, confirm once (`prepare`). The opponent sees only whether you
 * have confirmed. App moves on to the battle when the room starts the match.
 */
import { CLASSES, type ClassId, type EffectId, type ElementId, type FormId } from "@arena/runes";
import { onMount } from "svelte";
import Portrait from "../art/Portrait.svelte";
import AbilitySlot from "../components/AbilitySlot.svelte";
import Button from "../components/Button.svelte";
import Panel from "../components/Panel.svelte";
import SpellCard from "../components/SpellCard.svelte";
import TurnTimer from "../components/TurnTimer.svelte";
import { ro } from "../copy/ro";
import Icon from "../icons/Icon.svelte";
import { ApiError, api, type GrimoireSpell } from "../lib/api";
import { focusOnMount } from "../lib/focus";
import { game } from "../lib/game.svelte";
import { router } from "../lib/router.svelte";
import { session } from "../lib/session.svelte";
import { abilityView, type SpellView, slotTooltip, spellView } from "../lib/view";

/** The match bar's Grimoire slots, 4–6 (docs/DESIGN.md, "Ajustări ale ecranului de luptă"). */
const GRIMOIRE_SLOTS = 3;
const ABILITY_INDEXES = [0, 1, 2] as const;

const me = $derived(game.me);
const opponent = $derived(game.opponent);
const classId = $derived((me?.classId ?? session.classId) as ClassId);
const element = $derived(CLASSES[classId].element);

let spells = $state<GrimoireSpell[] | null>(null);
let unreachable = $state(false);
/** The chosen spells' ids, in the order of the choice: slots 4, 5, 6. */
let picked = $state<string[]>([]);
let sent = $state(false);
let active = $state(0);
let list: HTMLUListElement | undefined = $state();
let now = $state(Date.now());

const confirmed = $derived(sent || me?.prepared === true);
const required = $derived(Math.min(GRIMOIRE_SLOTS, spells?.length ?? GRIMOIRE_SLOTS));
const firstTime = $derived(spells !== null && spells.length > 0 && spells.every((s) => s.starter));
const views = $derived(new Map((spells ?? []).map((spell) => [spell.id, viewOf(spell)])));
const chosenViews = $derived(picked.map((id) => views.get(id)));
const abilities = $derived(ABILITY_INDEXES.map((index) => abilityView(classId, index)));
/** The time comes only from the server; without a deadline there is no clock to show. */
const seconds = $derived(me && me.deadline > 0 ? Math.max(0, (me.deadline - now) / 1000) : null);
const opponentLine = $derived(
  opponent
    ? opponent.prepared
      ? ro.preparation.opponentReady(opponent.name)
      : ro.preparation.opponentPicking(opponent.name)
    : "",
);

function viewOf(spell: GrimoireSpell): SpellView {
  return spellView({
    name: spell.name,
    form: spell.form as FormId,
    element: spell.element as ElementId,
    effects: spell.effects as EffectId[],
  });
}

async function load() {
  if (!session.token) return;
  unreachable = false;
  try {
    const found = await api.grimoire(session.token, classId);
    spells = found;
    // The first time, the starter spells are already chosen (docs/screens/04-pregatire.md).
    if (found.every((spell) => spell.starter) && picked.length === 0) {
      picked = found.slice(0, GRIMOIRE_SLOTS).map((spell) => spell.id);
    }
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      await game.leave();
      session.forget();
      router.replace("intrare");
      return;
    }
    unreachable = true;
  }
}

onMount(() => {
  void load();
  const timer = setInterval(() => {
    now = Date.now();
  }, 250);
  return () => clearInterval(timer);
});

function blocked(id: string): boolean {
  return confirmed || (!picked.includes(id) && picked.length >= GRIMOIRE_SLOTS);
}

function toggle(id: string) {
  if (confirmed) return;
  if (picked.includes(id)) picked = picked.filter((other) => other !== id);
  else if (picked.length < GRIMOIRE_SLOTS) picked = [...picked, id];
}

/** Up and down move the focus in the list; Space or Enter picks (docs/screens/04-pregatire.md). */
function keydown(event: KeyboardEvent, id: string) {
  if (event.key === " " || event.key === "Enter") {
    event.preventDefault();
    toggle(id);
    return;
  }
  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
  if (step === undefined || !list || !spells) return;
  event.preventDefault();
  const options = [...list.querySelectorAll<HTMLElement>('[role="option"]')];
  active = Math.max(0, Math.min(options.length - 1, active + step));
  options[active]?.focus();
}

function confirm() {
  if (confirmed || picked.length !== required) return;
  game.send("prepare", { spellIds: picked });
  sent = true;
}
</script>

<main class="preparation" data-screen="pregatire">
  <header class="head">
    <div class="title">
      <h1 tabindex="-1" use:focusOnMount>{ro.preparation.title}</h1>
      <p class="muted">{ro.preparation.subtitle}</p>
    </div>
    <div class="clock">
      {#if seconds !== null}
        <TurnTimer turn={Math.max(1, game.room?.turn ?? 1)} {seconds} phase="choosing" {element} />
      {/if}
    </div>
    {#if opponent}
      <section class="opponent" aria-label={ro.battle.opponent.plate}>
        <span class="identity">
          <span class="name">{opponent.name}</span>
          <span class="status" aria-live="polite">
            {#if opponent.prepared}<Icon name="check" size={16} />{/if}{opponentLine}
          </span>
        </span>
        <span class="portrait"><Portrait classId={opponent.classId as ClassId} size={54} /></span>
      </section>
    {/if}
  </header>

  <div class="columns">
    <Panel title={ro.lobby.grimoire}>
      <div class="grimoire">
        <p class="counter" aria-live="polite">{ro.preparation.picked(picked.length, GRIMOIRE_SLOTS)}</p>
        {#if firstTime}<p class="muted">{ro.preparation.starterHint}</p>{/if}
        {#if unreachable}
          <p role="alert">{ro.common.serverUnreachable}</p>
          <Button label={ro.common.tryAgain} onclick={load} />
        {/if}
        {#if spells}
          <ul
            bind:this={list}
            class="list"
            role="listbox"
            aria-multiselectable="true"
            aria-label={ro.lobby.grimoire}
            aria-disabled={confirmed ? "true" : undefined}
          >
            {#each spells as spell, index (spell.id)}
              {@const view = views.get(spell.id)}
              {@const selected = picked.includes(spell.id)}
              <li
                class="option"
                class:selected
                class:blocked={blocked(spell.id)}
                role="option"
                aria-selected={selected}
                aria-disabled={blocked(spell.id) ? "true" : undefined}
                tabindex={index === active ? 0 : -1}
                onclick={() => {
                  active = index;
                  toggle(spell.id);
                }}
                onkeydown={(event) => keydown(event, spell.id)}
              >
                {#if view}<SpellCard spell={view} variant="compact" />{/if}
                <span class="marks">
                  {#if selected}<span class="check"><Icon name="check" size={16} /></span>{/if}
                  {#if spell.starter}<span class="badge">{ro.preparation.starterBadge}</span>{/if}
                </span>
              </li>
            {/each}
          </ul>
        {/if}
      </div>
    </Panel>

    <div class="side">
      <Panel title={ro.preparation.barTitle}>
        <div class="bar">
          <div class="group">
            <p class="group-label">{ro.preparation.abilitiesLabel}</p>
            <div class="slots">
              {#each abilities as ability, index (ability.name)}
                <AbilitySlot
                  name={ability.name}
                  type="ability"
                  form={ability.form}
                  element={ability.element}
                  cost={ability.mana}
                  hotkey={index + 1}
                  tooltip={slotTooltip(ability)}
                />
              {/each}
            </div>
          </div>
          <div class="group">
            <p class="group-label">{ro.preparation.grimoireLabel}</p>
            <div class="slots">
              {#each Array.from({ length: GRIMOIRE_SLOTS }, (_, i) => i) as index (index)}
                {@const spell = chosenViews[index]}
                {#if spell}
                  <AbilitySlot
                    name={spell.name}
                    type="grimoire"
                    form={spell.form}
                    element={spell.element}
                    cost={spell.mana}
                    hotkey={ABILITY_INDEXES.length + index + 1}
                    tooltip={slotTooltip(spell)}
                  />
                {:else}
                  <AbilitySlot
                    type="grimoire"
                    {element}
                    hotkey={ABILITY_INDEXES.length + index + 1}
                  />
                {/if}
              {/each}
            </div>
          </div>
          <div class="group">
            <p class="group-label">{ro.preparation.improvisationLabel}</p>
            <div class="slots">
              <AbilitySlot
                type="improvisation"
                {element}
                hotkey={ABILITY_INDEXES.length + GRIMOIRE_SLOTS + 1}
              />
              <p class="muted">{ro.preparation.improvisationHint}</p>
            </div>
          </div>
        </div>
      </Panel>

      <div class="action">
        {#if confirmed}
          <p class="confirmed" role="status">
            <Icon name="check" size={16} />{ro.preparation.confirmed}
          </p>
        {:else}
          <Button
            variant="primary"
            large
            label={ro.preparation.confirm}
            disabled={spells === null || picked.length !== required}
            reason={spells !== null && picked.length < required
              ? ro.preparation.pickMore(required - picked.length)
              : undefined}
            onclick={confirm}
          />
        {/if}
      </div>
    </div>
  </div>
</main>

<style>
  .preparation {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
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
  .muted {
    font: var(--type-ui);
    font-weight: 400;
    color: var(--text-muted);
  }
  .head {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    gap: var(--space-6);
  }
  .title {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }
  .clock {
    display: flex;
    justify-content: center;
  }
  .opponent {
    justify-self: end;
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }
  .identity {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: var(--space-1);
  }
  .name {
    font: var(--type-title-sm);
  }
  .status {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    font: var(--type-caption);
    font-weight: 500;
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
    border: var(--border-focus) solid var(--border-strong);
  }

  .columns {
    display: grid;
    grid-template-columns: minmax(0, 860px) 460px;
    justify-content: center;
    align-items: start;
    gap: var(--space-6);
  }
  .grimoire {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }
  .counter {
    font: var(--type-num-md);
  }
  .list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
    gap: var(--space-3);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .option {
    display: flex;
    align-items: flex-start;
    gap: var(--space-2);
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
  .option.blocked {
    cursor: default;
  }
  .option.blocked:not(.selected) {
    opacity: var(--opacity-disabled);
  }
  .marks {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-1);
    padding-top: var(--space-2);
  }
  .check {
    display: inline-flex;
    color: var(--gold);
  }
  .badge {
    padding: 0 var(--space-2);
    border-radius: var(--radius-sm);
    border: var(--border-hairline) solid var(--border-strong);
    font: var(--type-caption);
    color: var(--text-muted);
    white-space: nowrap;
  }

  .side {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }
  .bar {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }
  .group {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }
  .group-label {
    font: var(--type-label);
    color: var(--text-muted);
  }
  .slots {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }
  .action {
    display: flex;
    justify-content: flex-start;
  }
  .confirmed {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    font: var(--type-ui);
  }
</style>
