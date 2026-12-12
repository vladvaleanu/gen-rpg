<script lang="ts">
/**
 * 05 · Luptă (docs/screens/05-lupta.md): the two plates and the turn's clock (PR 6.3), all read
 * from the room's public state, over the arena with the two fighters (PR 7.1): yours on the left.
 * The log (8.3), the slots, the incantation field and the spell card (8.1, 8.2) come later: their
 * regions stay empty here.
 * The client never computes a turn: it shows what the server sends.
 */
import { CLASSES, type ClassId, catalog } from "@arena/runes";
import { onMount } from "svelte";
import NamePlate from "../components/NamePlate.svelte";
import TurnTimer from "../components/TurnTimer.svelte";
import { ro } from "../copy/ro";
import { focusOnMount } from "../lib/focus";
import { type FighterView, game } from "../lib/game.svelte";
import Arena from "../scene/Arena.svelte";
import { fightersOnStage } from "../scene/fighters";

const room = $derived(game.room);
const me = $derived(game.me);
const opponent = $derived(game.opponent);
/** Class and side only: the scene keeps a fighter whose class and side do not change. */
const fighters = $derived(fightersOnStage(me, opponent));

let now = $state(Date.now());
/** The seconds left when your clock stopped (while you channel, the server holds the time). */
let held = $state(0);
/** The turn `turn.resolved` names: while it resolves, the public state already counts the next. */
let resolvedTurn = $state<number | null>(null);

onMount(() => {
  const timer = setInterval(() => {
    now = Date.now();
  }, 250);
  const stop = game.on<{ turn: number }>("turn.resolved", (message) => {
    resolvedTurn = message.turn;
  });
  return () => {
    clearInterval(timer);
    stop();
  };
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

function plate(fighter: FighterView) {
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
              element: fighter.iceShield ? ("frost" as const) : ("fire" as const),
            },
          }
        : {}),
    },
    mana: { current: fighter.mana, max: catalog.rules.maxMana },
    nextGain:
      catalog.rules.manaRegenPerTurn - (fighter.slowed ? catalog.effects.slow.manaPenalty : 0),
    favor: { value: fighter.favor, max: catalog.rules.maxFavor },
  };
}

const activity = (status: string) =>
  status === "channeling" || status === "ready" ? status : ("idle" as const);
</script>

<main class="battle" data-screen="lupta">
  <h1 class="sr" tabindex="-1" use:focusOnMount>{ro.battle.turn(turn)}</h1>

  <!-- The scene, behind the HUD: the arena and the two characters (PR 7.1, #26). -->
  <div class="scene" data-region="scene" aria-hidden="true">
    <Arena {fighters} />
  </div>

  <div class="hud">
    <div class="top">
      <div class="left">
        {#if me}<NamePlate side="you" {...plate(me)} />{/if}
        <!-- The turn log, folded, under your plate (PR 8.3, #32). -->
        <div class="log" data-region="log"></div>
      </div>
      <div class="center">
        {#if room && me}
          <TurnTimer
            {turn}
            {seconds}
            phase={timerPhase}
            element={CLASSES[me.classId as ClassId].element}
          />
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

    <!-- The bottom bar: the incantation field, the 7 slots, Pas and the spell card
         (PR 8.1, #30, and 8.2, #31). -->
    <div class="dock" data-region="dock"></div>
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
    padding: var(--space-6);
  }
  .top {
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
    height: 248px;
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
