<script lang="ts">
/**
 * 05 · Luptă (docs/screens/05-lupta.md): the two plates with their statuses and the turn's clock,
 * read from the room's public state, over the arena with the two fighters (PR 7.1): yours on the
 * left. The bottom bar (PR 8.1): your 7 slots from the server's `loadout`, Pas, the selected slot's
 * spell card; keys 1–7 select, Space confirms. The incantation field (8.2) and the turn log (8.3)
 * come later: their regions stay empty here.
 * The client never computes a turn: it shows what the server sends, and the server checks every
 * choice again (`choice.refused`).
 */
import { CLASSES, type ClassId, catalog } from "@arena/runes";
import { onMount } from "svelte";
import AbilitySlot from "../components/AbilitySlot.svelte";
import Button from "../components/Button.svelte";
import FailureMessage from "../components/FailureMessage.svelte";
import NamePlate from "../components/NamePlate.svelte";
import Panel from "../components/Panel.svelte";
import SpellCard from "../components/SpellCard.svelte";
import Tooltip from "../components/Tooltip.svelte";
import TurnTimer from "../components/TurnTimer.svelte";
import { ro } from "../copy/ro";
import {
  battleSlots,
  canSelect,
  type FailureView,
  fighterStatuses,
  firstSelectable,
  type KeyTarget,
  keyAction,
  needManaFailure,
  refusalFailure,
  SLOT_GROUPS,
  type SlotId,
  slotCondition,
  slotTooltipOf,
} from "../lib/battle";
import { focusOnMount } from "../lib/focus";
import { type ChoiceRefusal, type FighterView, game } from "../lib/game.svelte";
import { TooltipControl } from "../lib/tooltip.svelte";
import Arena from "../scene/Arena.svelte";
import { fightersOnStage } from "../scene/fighters";
import { space } from "../theme/tokens";

interface TurnResolved {
  readonly turn: number;
  readonly events: readonly { type: string; player?: string; timedOut?: boolean }[];
}

const room = $derived(game.room);
const me = $derived(game.me);
const opponent = $derived(game.opponent);
/** Class and side only: the scene keeps a fighter whose class and side do not change. */
const fighters = $derived(fightersOnStage(me, opponent));

// The HUD covers the top (the plates) and the bottom (the dock) of the scene: the arena frames the
// fighters between them (scene/layout.ts, FIGHTERS_BAND). Both keep a fixed minimum height, so the
// scene does not move when a status appears or another slot is selected.
let topHeight = $state(0);
let dockHeight = $state(0);
const reserve = $derived({
  top: topHeight > 0 ? space[6] + topHeight + space[2] : 0,
  bottom: dockHeight > 0 ? space[6] + dockHeight : 0,
});

let now = $state(Date.now());
/** The seconds left when your clock stopped (while you channel, the server holds the time). */
let held = $state(0);
/** The turn `turn.resolved` names: while it resolves, the public state already counts the next. */
let resolvedTurn = $state<number | null>(null);

/** The turn being chosen: the selection, the choice and the failure belong to it. */
let turnOf = $state(0);
/** "auto": the first slot you can select, until you pick one yourself. */
let picked = $state<SlotId | null | "auto">("auto");
/** What you sent this turn, until the server takes it or refuses it. */
let sent = $state<SlotId | "pass" | null>(null);
let failure = $state<FailureView | null>(null);
/** The server passed for you: your time ran out. */
let autoPassed = $state(false);

const passTip = new TooltipControl();
const uid = $props.id();
const passTipId = `${uid}-pass`;

onMount(() => {
  const timer = setInterval(() => {
    now = Date.now();
  }, 250);
  const stopResolved = game.on<TurnResolved>("turn.resolved", (message) => {
    resolvedTurn = message.turn;
    autoPassed = message.events.some(
      (event) => event.type === "pass" && event.player === game.seat && event.timedOut === true,
    );
  });
  const stopRefused = game.on<{ reason: ChoiceRefusal }>("choice.refused", ({ reason }) => {
    const slot = slots.find((entry) => entry.id === sent);
    // The server holds no choice from you, except when it already has one.
    if (reason !== "alreadyChosen") sent = null;
    failure = refusalFailure(reason, slot, mana);
  });
  return () => {
    clearInterval(timer);
    stopResolved();
    stopRefused();
  };
});

// A new turn to choose: the selection starts over, the failure and the choice are gone.
$effect(() => {
  if (room?.phase !== "choosing" || room.turn === turnOf) return;
  turnOf = room.turn;
  picked = "auto";
  sent = null;
  failure = null;
  autoPassed = false;
});

const turn = $derived(
  room?.phase === "resolving" && resolvedTurn !== null ? resolvedTurn : (room?.turn ?? 0),
);

const left = (deadline: number) => Math.max(0, (deadline - now) / 1000);
const seconds = $derived(me && me.deadline > 0 ? left(me.deadline) : held);
$effect(() => {
  if (me && me.deadline > 0) held = left(me.deadline);
});

const timerPhase = $derived.by(() => {
  if (room?.phase === "resolving") return "resolving" as const;
  if (me?.status === "ready") return "chosen" as const;
  if (me?.status === "channeling") return "incanting" as const;
  return me && me.deadline > 0 && seconds > 0 ? ("choosing" as const) : ("expired" as const);
});

const classId = $derived((me?.classId ?? "ashMage") as ClassId);
const element = $derived(CLASSES[classId].element);
const mana = $derived(me?.mana ?? 0);
const slots = $derived(battleSlots(game.loadout, classId));
const choosing = $derived(room?.phase === "choosing");
/** You chose this turn: the server says so, or your choice is on its way. */
const chosen = $derived(sent !== null || me?.status === "ready");
/** Slots, Pas and the cast button take nothing: you chose, or the turn is resolving. */
const locked = $derived(!choosing || chosen || me?.status === "channeling");
const selected = $derived<SlotId | null>(picked === "auto" ? firstSelectable(slots, mana) : picked);
const selectedSlot = $derived(slots.find((slot) => slot.id === selected));
const condition = $derived(selectedSlot ? slotCondition(selectedSlot, mana) : "empty");
const castChosen = $derived(selectedSlot !== undefined && sent === selectedSlot.id);
const cardState = $derived(
  castChosen
    ? ("chosen" as const)
    : condition === "noMana"
      ? ("noMana" as const)
      : condition === "cooldown"
        ? ("cooldown" as const)
        : ("ready" as const),
);
/** The mana stones preview the cost of what you would cast. */
const previewCost = $derived(
  !locked && canSelect(condition) ? (selectedSlot?.spell?.mana ?? 0) : 0,
);
const dockState = $derived(
  !choosing ? ("inactive" as const) : chosen ? ("normal" as const) : ("active" as const),
);
const statusLine = $derived(
  autoPassed ? ro.battle.autoPass : choosing && chosen ? ro.battle.chosen : "",
);

function select(slot: SlotId) {
  if (locked) return;
  const entry = slots.find((candidate) => candidate.id === slot);
  if (!entry || !canSelect(slotCondition(entry, mana))) return;
  picked = slot;
  failure = null;
}

function deselect() {
  if (locked) return;
  picked = null;
  failure = null;
}

/** „Aruncă” or Space: the selected slot, final for this turn (docs/DESIGN.md, "Tura"). */
function cast() {
  if (locked || !selectedSlot?.spell) return;
  if (condition === "noMana") {
    failure = needManaFailure(selectedSlot.spell.mana, mana);
    return;
  }
  if (condition !== "ready") return;
  picked = selectedSlot.id;
  sent = selectedSlot.id;
  failure = null;
  game.send("choose", { kind: "cast", slot: selectedSlot.id });
}

function pass() {
  if (locked) return;
  picked = selected;
  sent = "pass";
  failure = null;
  game.send("choose", { kind: "pass" });
}

function targetOf(node: EventTarget | null): KeyTarget {
  if (!(node instanceof HTMLElement)) return "other";
  if (node.closest("input, textarea, select, [contenteditable='true']")) return "text";
  const slot = node.closest<HTMLElement>("[data-slot]");
  if (slot && node instanceof HTMLButtonElement) {
    return slot.dataset.slot === selected ? "selectedSlot" : "slot";
  }
  return node.closest("button, a[href]") ? "button" : "other";
}

function onkeydown(event: KeyboardEvent) {
  if (event.defaultPrevented || !me) return;
  const action = keyAction(
    {
      key: event.key,
      code: event.code,
      repeat: event.repeat,
      modified: event.ctrlKey || event.altKey || event.metaKey,
      target: targetOf(event.target),
    },
    selected,
  );
  if (!action) return;
  event.preventDefault();
  if (action.kind === "select") select(action.slot);
  else if (action.kind === "deselect") deselect();
  else cast();
}

function plate(fighter: FighterView, cost = 0) {
  const classId = fighter.classId as ClassId;
  return {
    name: fighter.name,
    classId,
    hp: {
      current: fighter.hp,
      max: fighter.maxHp,
      ...(fighter.shield > 0
        ? {
            shield: {
              amount: fighter.shield,
              element: fighter.iceShield ? ("frost" as const) : CLASSES[classId].element,
            },
          }
        : {}),
    },
    mana: { current: fighter.mana, max: catalog.rules.maxMana, cost },
    nextGain:
      catalog.rules.manaRegenPerTurn - (fighter.slowed ? catalog.effects.slow.manaPenalty : 0),
    favor: { value: fighter.favor, max: catalog.rules.maxFavor },
    statuses: fighterStatuses(fighter),
  };
}

const activity = (status: string) =>
  status === "channeling" || status === "ready" ? status : ("idle" as const);
</script>

<svelte:window {onkeydown} />

<main class="battle" data-screen="lupta">
  <h1 class="sr" tabindex="-1" use:focusOnMount>{ro.battle.turn(turn)}</h1>

  <!-- The scene, behind the HUD: the arena and the two characters (PR 7.1, #26). -->
  <div class="scene" data-region="scene" aria-hidden="true">
    <Arena {fighters} {reserve} />
  </div>

  <div class="hud">
    <div class="top" bind:clientHeight={topHeight}>
      <div class="left">
        {#if me}<NamePlate side="you" {...plate(me, previewCost)} />{/if}
        <!-- The turn log, folded, under your plate (PR 8.3, #32). -->
        <div class="log" data-region="log"></div>
      </div>
      <div class="center">
        {#if room && me}
          <TurnTimer {turn} {seconds} phase={timerPhase} {element} />
        {/if}
      </div>
      <div class="right">
        {#if opponent}
          <NamePlate
            side="opponent"
            {...plate(opponent)}
            activity={activity(opponent.status)}
            reconnecting={opponent.connected ? undefined : left(opponent.reconnectDeadline)}
          />
        {/if}
      </div>
    </div>

    <!-- The bottom bar: the 7 slots, Pas and the spell card (PR 8.1, #30); the incantation
         field joins it in PR 8.2 (#31). -->
    <div class="dock" data-region="dock" data-dock={dockState} bind:clientHeight={dockHeight}>
      {#if me}
        <Panel variant="dock" state={dockState}>
          <div class="dock-layout">
            <div class="choice">
              {#if failure}
                <div class="failure">
                  <FailureMessage kind={failure.kind} message={failure.message} note={failure.note} />
                </div>
              {/if}
              <!-- The incantation field, its examples and its rule (PR 8.2, #31). -->
              <div class="incantation" data-region="incantation"></div>
              <div class="bar">
                <div class="groups">
                  {#each SLOT_GROUPS as group (group.type)}
                    <div class="group" role="group" aria-labelledby="{uid}-{group.type}">
                      <p class="group-label" id="{uid}-{group.type}">{group.label}</p>
                      <div class="slots">
                        {#each slots.filter((slot) => slot.type === group.type) as slot (slot.id)}
                          <span class="slot" data-slot={slot.id}>
                            <AbilitySlot
                              name={slot.spell?.name}
                              type={slot.type}
                              form={slot.spell?.form}
                              element={slot.spell?.element ?? element}
                              cost={slot.spell?.mana ?? 0}
                              cooldown={slot.cooldown}
                              hotkey={slot.hotkey}
                              affordable={slotCondition(slot, mana) !== "noMana"}
                              selected={selected === slot.id}
                              disabled={locked && sent !== slot.id}
                              tooltip={slotTooltipOf(slot, mana)}
                              onselect={() => select(slot.id)}
                            />
                          </span>
                        {/each}
                      </div>
                    </div>
                  {/each}
                </div>
                <!-- svelte-ignore a11y_no_static_element_interactions -->
                <span
                  class="pass"
                  onpointerenter={locked ? undefined : passTip.pointerEnter}
                  onpointerleave={passTip.pointerLeave}
                  onfocusin={passTip.focusIn}
                  onfocusout={passTip.focusOut}
                  onkeydown={passTip.keyDown}
                >
                  <Button
                    label={ro.battle.pass}
                    describedby={passTipId}
                    disabled={locked && sent !== "pass"}
                    pending={sent === "pass"}
                    onclick={pass}
                  />
                  <Tooltip
                    id={passTipId}
                    content={{ title: ro.battle.pass, body: ro.battle.passHint }}
                    open={passTip.open}
                  />
                </span>
              </div>
              <p class="status" role="status">{statusLine}</p>
            </div>

            <div class="card" data-region="card">
              {#if selectedSlot?.spell}
                <SpellCard
                  spell={selectedSlot.spell}
                  state={cardState}
                  {mana}
                  cooldownLeft={selectedSlot.cooldown}
                  castable={!locked || castChosen}
                  headingLevel={2}
                  oncast={cast}
                />
              {:else}
                <div class="card-empty">
                  <p class="empty-title">{ro.battle.cardEmpty}</p>
                  <p class="empty-hint">{ro.battle.cardEmptyHint}</p>
                </div>
              {/if}
            </div>
          </div>
        </Panel>
      {/if}
    </div>
  </div>
</main>

<style>
  .battle {
    position: relative;
    min-height: 100vh;
    overflow: hidden;
    background: var(--sky);
    color: var(--text);
  }
  .scene {
    position: absolute;
    inset: 0;
  }
  .hud {
    position: relative;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: var(--space-4);
    padding: var(--space-6);
  }
  .top {
    /* Room for a row of statuses under the plates, so the scene does not move when one appears. */
    min-height: 156px;
    display: grid;
    grid-template-columns: 430px 1fr 430px;
    align-items: start;
    gap: var(--space-6);
  }
  .left {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }
  .log {
    width: 300px;
  }
  .center {
    display: flex;
    justify-content: center;
  }
  .right {
    display: flex;
    justify-content: flex-end;
  }

  .dock {
    /* The tallest card: four rune chips on one row (hence the card's width) and two lines of text. */
    min-height: 290px;
  }
  .dock-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 520px;
    gap: var(--space-5);
    align-items: stretch;
  }
  .choice {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    min-width: 0;
  }
  .incantation {
    flex: 1;
  }
  .bar {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--space-4);
  }
  .groups {
    display: flex;
    align-items: flex-end;
    gap: var(--space-4);
  }
  .group-label {
    margin: 0 0 var(--space-2);
    font: var(--type-caption);
    color: var(--text-muted);
  }
  .slots {
    display: flex;
    gap: var(--space-2);
  }
  .slot,
  .pass {
    position: relative;
    display: inline-flex;
  }
  .status {
    min-height: 18px;
    margin: 0;
    font: var(--type-caption);
    color: var(--text-muted);
  }

  .card {
    display: flex;
    min-width: 0;
  }
  /* The card fills its column (wider than the card's own 480 px), so four rune chips stay on one row. */
  .card :global(article) {
    width: 100%;
  }
  .card-empty {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--space-2);
    padding: var(--space-4);
    border: var(--border-hairline) dashed var(--border);
    border-radius: var(--radius-lg);
    text-align: center;
  }
  .card-empty p {
    margin: 0;
  }
  .empty-title {
    font: var(--type-ui);
    color: var(--text);
  }
  .empty-hint {
    font: var(--type-caption);
    color: var(--text-muted);
  }

  /* At 1280 px the plates narrow to 380 px and the card to 500 px; the slots keep 56 px. */
  @media (max-width: 1360px) {
    .top {
      grid-template-columns: 380px 1fr 380px;
    }
    .dock-layout {
      grid-template-columns: minmax(0, 1fr) 500px;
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
