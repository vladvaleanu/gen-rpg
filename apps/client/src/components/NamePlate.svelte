<script lang="ts">
/**
 * NamePlate (docs/design-system/components.md): a fighter's plate: portrait, name, class, life,
 * mana, favor, statuses and, for the opponent, what they are doing now (never what they write).
 * No levels: the prototype has no progression.
 */
import { CLASSES, type ClassId, type ElementId } from "@arena/runes";
import Portrait from "../art/Portrait.svelte";
import { clock, ro } from "../copy/ro";
import Icon from "../icons/Icon.svelte";
import type { StatusView } from "../lib/view";
import FavorMeter from "./FavorMeter.svelte";
import HpBar from "./HpBar.svelte";
import ManaPips from "./ManaPips.svelte";
import Panel from "./Panel.svelte";
import RuneCircle from "./RuneCircle.svelte";
import StatusChip from "./StatusChip.svelte";

interface Props {
  side: "you" | "opponent";
  name: string;
  classId: ClassId;
  hp: {
    readonly current: number;
    readonly max: number;
    readonly lastDamage?: number;
    readonly shield?: { readonly amount: number; readonly element: ElementId };
  };
  mana: { readonly current: number; readonly max: number; readonly cost?: number };
  /** The gain at the next turn end (+3, or +2 when slowed). */
  nextGain: number;
  favor: { readonly value: number; readonly max: number; readonly change?: number };
  statuses?: readonly StatusView[];
  /** The opponent's `opponent.status`: idle, channeling or ready. */
  activity?: "idle" | "channeling" | "ready";
  /** Seconds left to reconnect (60 s of grace); set while the fighter is away. */
  reconnecting?: number;
  /** The plate's accessible name; screens keep the default („Tu”, „Adversarul”). */
  label?: string;
}

let {
  side,
  name,
  classId,
  hp,
  mana,
  nextGain,
  favor,
  statuses = [],
  activity = "idle",
  reconnecting,
  label,
}: Props = $props();

const element = $derived(CLASSES[classId].element);
const opponent = $derived(side === "opponent");
const away = $derived(reconnecting !== undefined);
const live = $derived(
  opponent && !away && activity === "ready"
    ? ro.battle.opponent.readyLive
    : opponent && !away && activity === "channeling"
      ? ro.battle.opponent.channelingLive
      : "",
);
</script>

<div class="plate {side} {element}" class:away>
  <Panel
    variant="overlay"
    label={label ?? (opponent ? ro.battle.opponent.plate : ro.common.you)}
    padding={14}
  >
    <div class="layout">
      <span class="portrait"><Portrait {classId} size={54} /></span>
      <div class="body">
        <div class="top">
          <p class="who">{name}</p>
          <p class="meta">
            <span>{CLASSES[classId].label}</span>
            {#if opponent && (away || activity !== "idle")}
              <span aria-hidden="true">{ro.common.separator}</span>
            {/if}
            {#if opponent && away && reconnecting !== undefined}
              <span class="indicator">{ro.battle.opponent.reconnecting(clock(reconnecting))}</span>
            {:else if opponent && activity === "channeling"}
              <span class="indicator">
                <RuneCircle state="channeling" {element} size={16} />
                {ro.battle.opponent.channeling}
              </span>
            {:else if opponent && activity === "ready"}
              <span class="indicator"><Icon name="check" size={16} />{ro.battle.opponent.ready}</span>
            {/if}
          </p>
        </div>
        <HpBar
          current={hp.current}
          max={hp.max}
          lastDamage={hp.lastDamage}
          shield={hp.shield}
          mirrored={opponent}
        />
        <ManaPips
          current={mana.current}
          max={mana.max}
          cost={opponent ? 0 : mana.cost}
          {nextGain}
          mirrored={opponent}
        />
        <FavorMeter value={favor.value} max={favor.max} change={favor.change} mirrored={opponent} />
        {#if statuses.length > 0}
          <ul class="statuses">
            {#each statuses as status (status.kind)}
              <li><StatusChip {status} compact={statuses.length > 3} /></li>
            {/each}
          </ul>
        {/if}
      </div>
    </div>
    {#if opponent}<p class="sr" aria-live="polite">{live}</p>{/if}
  </Panel>
</div>

<style>
  .plate {
    position: relative;
    width: 430px;
    max-width: 100%;
  }
  .fire {
    --el-main: var(--fire);
  }
  .frost {
    --el-main: var(--frost);
  }
  .layout {
    display: flex;
    gap: var(--space-3);
    align-items: center;
  }
  .opponent .layout {
    flex-direction: row-reverse;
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
  .you .portrait {
    border-color: var(--gold);
  }
  .away .portrait {
    opacity: var(--opacity-disabled);
  }
  .body {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }
  .opponent .body {
    align-items: flex-end;
  }
  .body > :global(*) {
    width: 100%;
  }
  .body > :global(.favor) {
    width: auto;
  }
  .top {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: var(--space-2);
  }
  .opponent .top {
    flex-direction: row-reverse;
  }
  p {
    margin: 0;
  }
  .who {
    font: var(--type-title-sm);
    color: var(--text);
  }
  .meta {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    font: var(--type-caption);
    color: var(--text-muted);
  }
  .indicator {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    font: var(--type-caption);
    font-weight: 500;
    color: var(--text);
  }
  .statuses {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .opponent .statuses {
    justify-content: flex-end;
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
