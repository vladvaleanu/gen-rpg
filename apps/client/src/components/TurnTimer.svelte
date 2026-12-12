<script lang="ts">
/**
 * TurnTimer (docs/design-system/components.md): the turn and the time left to choose. While you
 * incant, the hourglass becomes the rune circle and the time stands still. No red, no progress
 * bar: urgency shows in the hourglass and the numbers. A timer without continuous announcements;
 * at 10 seconds left it says so once.
 */
import type { ElementId } from "@arena/runes";
import { clock, ro } from "../copy/ro";
import Icon from "../icons/Icon.svelte";
import RuneCircle from "./RuneCircle.svelte";

interface Props {
  turn: number;
  /** Seconds left, from the server. */
  seconds: number;
  /** choosing, incanting (the time stands), chosen, resolving (no time), expired (Pas). */
  phase: "choosing" | "incanting" | "chosen" | "resolving" | "expired";
  /** Your element, for the rune circle while you incant. */
  element: ElementId;
}

let { turn, seconds, phase, element }: Props = $props();

/** At this many seconds the hourglass starts to pulse and the warning is read once. */
const WARNING_SECONDS = 10;

const urgent = $derived(phase === "choosing" && seconds <= WARNING_SECONDS);
const line = $derived(
  phase === "choosing"
    ? ro.battle.timerLine.choose
    : phase === "incanting"
      ? ro.battle.timerPaused
      : phase === "chosen"
        ? ro.battle.timerLine.chosen
        : phase === "expired"
          ? ro.battle.timerLine.expired
          : "",
);
</script>

<div class="timer" class:urgent class:paused={phase === "incanting"}>
  <div role="timer" class="face">
    <p class="turn">{ro.battle.turn(turn)}</p>
    <p class="time">
      {#if phase === "resolving"}
        <span class="resolving">{ro.battle.resolving}</span>
      {:else}
        {#if phase === "incanting"}
          <RuneCircle state="channeling" {element} size={32} />
        {:else}
          <span class="glass"><Icon name="hourglass" /></span>
        {/if}
        <span>{clock(phase === "expired" ? 0 : seconds)}</span>
      {/if}
    </p>
    <p class="line">{line}</p>
  </div>
  <p class="sr" aria-live="polite">{urgent ? ro.battle.timerWarning(WARNING_SECONDS) : ""}</p>
</div>

<style>
  .timer {
    position: relative;
    width: 300px;
    color: var(--text);
  }
  .face {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--space-1);
  }
  p {
    margin: 0;
  }
  .turn {
    font: var(--type-title-lg);
    letter-spacing: var(--type-title-lg-tracking);
  }
  .time {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    min-height: 32px;
    font: var(--type-num-md);
  }
  .glass {
    color: var(--gold);
  }
  .paused .time {
    color: var(--text-muted);
  }
  .resolving {
    font: var(--type-label);
    color: var(--text-muted);
  }
  .line {
    min-height: 1lh;
    font: var(--type-caption);
    color: var(--text-muted);
  }

  /* The last 10 seconds: the hourglass dims; it pulses once a second (opacity only). */
  .urgent .glass {
    opacity: 0.6;
    animation: pulse 1s ease-in-out infinite;
  }
  @keyframes pulse {
    50% {
      opacity: 1;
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
