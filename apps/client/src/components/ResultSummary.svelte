<script lang="ts">
/**
 * ResultSummary (docs/design-system/components.md): the match's result: victory, defeat or
 * draw, the numbers, your improvisations and what comes next. Only the title changes between the
 * outcomes: no confetti, no new colours. The numbers come from `match.finished`.
 */
import type { ElementId } from "@arena/runes";
import { ro } from "../copy/ro";
import Icon from "../icons/Icon.svelte";
import type { SpellView } from "../lib/view";
import { radii, space } from "../theme/tokens";
import Button from "./Button.svelte";
import FavorMeter from "./FavorMeter.svelte";
import Panel from "./Panel.svelte";
import SpellCard from "./SpellCard.svelte";

interface FavorSource {
  /** `ro.favor.sources.*`. */
  readonly label: string;
  readonly count: number;
  readonly delta: number;
}

interface Props {
  outcome: "victory" | "defeat" | "draw";
  /** Why: `ro.result.reasons.*`, or `ro.result.opponentLeft(name)` when the opponent left. */
  reason: string;
  turns: number;
  totalDamage: number;
  strongest?: { readonly name: string; readonly element: ElementId; readonly damage: number };
  favor: { readonly value: number; readonly max: number; readonly sources: readonly FavorSource[] };
  /** Your improvisations only, never the opponent's. */
  improvisations: readonly SpellView[];
  /** The one kept in the Grimoire (only one can be). */
  kept?: number;
  /** asked: you asked, the button stays pressed; offered: the opponent asked. */
  rematch?: "none" | "asked" | "offered";
  opponentName: string;
  /** The opponent left: no rematch; keeping still works. */
  opponentLeft?: boolean;
  /** The server offers a rematch; without it the button shows, disabled. */
  rematchAvailable?: boolean;
  onkeep?: (index: number) => void;
  onrematch?: () => void;
  onlobby?: () => void;
  /** Focus starts on the title when the screen opens. */
  focusTitle?: boolean;
  /** The title is read out (assertive) when the screen opens. */
  announce?: boolean;
}

let {
  outcome,
  reason,
  turns,
  totalDamage,
  strongest,
  favor,
  improvisations,
  kept,
  rematch = "none",
  opponentName,
  opponentLeft = false,
  rematchAvailable = true,
  onkeep,
  onrematch,
  onlobby,
  focusTitle = false,
  announce = true,
}: Props = $props();

const uid = $props.id();
const reasonId = `${uid}-reason`;
const ruleId = `${uid}-rule`;

const title = $derived(
  outcome === "victory"
    ? ro.result.victory
    : outcome === "defeat"
      ? ro.result.defeat
      : ro.result.draw,
);
const favored = $derived(favor.value >= favor.max);
const rematchLine = $derived(
  rematch === "asked"
    ? ro.result.rematchWaiting(opponentName)
    : rematch === "offered"
      ? ro.result.rematchOffered(opponentName)
      : "",
);

let heading: HTMLHeadingElement | undefined = $state();
let announced = $state("");

$effect(() => {
  if (focusTitle) heading?.focus();
  // Filled after the first render, so the live region speaks it.
  if (announce) announced = title;
});
</script>

<div class="result">
  <Panel radius={radii.xl} padding={space[8]}>
    <div class="layout">
      <div class="head">
        <h1 bind:this={heading} class="title" tabindex="-1">{title}</h1>
        {#if favored}<p class="favorite">{ro.result.crowdFavorite}</p>{/if}
        <p id={reasonId} class="reason">{reason}</p>
      </div>

      <Panel variant="raised" padding={space[4]}>
        <div class="favor">
          <div class="favor-head">
            <h2 class="label">{ro.result.favorTitle}</h2>
            <FavorMeter value={favor.value} max={favor.max} variant="large" favoriteTitle={false} />
          </div>
          <dl class="sources">
            {#each favor.sources as source (source.label)}
              <div class="source">
                <dt>{source.label}</dt>
                <dd>{ro.favor.sourceCount(source.count, ro.favor.delta(source.delta))}</dd>
              </div>
            {/each}
          </dl>
        </div>
      </Panel>

      <dl class="stats">
        <div class="stat">
          <dt>{ro.result.stats.turns}</dt>
          <dd>{turns}</dd>
        </div>
        <div class="stat">
          <dt>{ro.result.stats.totalDamage}</dt>
          <dd>{totalDamage}</dd>
        </div>
        {#if strongest}
          <div class="stat wide">
            <dt>{ro.result.stats.strongestSpell}</dt>
            <dd>
              <span class="spell {strongest.element}">{strongest.name}</span>
              {ro.common.separator}
              {strongest.damage}
            </dd>
          </div>
        {/if}
      </dl>

      <div class="improvisations">
        <div class="improvisations-head">
          <h2 class="label">{ro.result.improvisationsTitle}</h2>
          {#if improvisations.length > 0}<p id={ruleId} class="rule">{ro.result.keepRule}</p>{/if}
        </div>
        {#if improvisations.length === 0}
          <p class="none">{ro.result.noImprovisations}</p>
        {:else}
          <ul class="list">
            {#each improvisations as spell, index (spell.name)}
              <li class="improvisation">
                <SpellCard {spell} variant="compact" />
                {#if kept === index}
                  <span class="kept"><Icon name="check" size={16} />{ro.result.kept}</span>
                {:else}
                  <Button
                    label={ro.result.keep}
                    disabled={kept !== undefined}
                    describedby={kept === undefined ? undefined : ruleId}
                    onclick={() => onkeep?.(index)}
                  />
                {/if}
              </li>
            {/each}
          </ul>
        {/if}
      </div>

      <div class="actions">
        <Button
          variant="primary"
          large
          label={rematch === "offered" ? ro.result.acceptRematch : ro.result.rematch}
          pending={rematch === "asked"}
          disabled={opponentLeft || !rematchAvailable}
          describedby={opponentLeft ? reasonId : undefined}
          onclick={onrematch}
        />
        <Button large label={ro.result.backToLobby} onclick={onlobby} />
        <p class="rematch" aria-live="polite">{rematchLine}</p>
      </div>
    </div>
  </Panel>
  <p class="sr" aria-live="assertive">{announced}</p>
</div>

<style>
  .result {
    position: relative;
    width: 720px;
    max-width: 100%;
  }
  .fire {
    --el-core: var(--fire-core);
  }
  .frost {
    --el-core: var(--frost-core);
  }
  .layout {
    display: flex;
    flex-direction: column;
    gap: var(--space-6);
  }
  p,
  h1,
  h2,
  dl,
  dd {
    margin: 0;
  }
  .head {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }
  .title {
    font: var(--type-title-xl);
    color: var(--text);
  }
  .title:focus {
    outline: none;
  }
  .favorite {
    font: var(--type-title-sm);
    color: var(--gold);
  }
  .reason {
    font: var(--type-ui);
    font-weight: 400;
    color: var(--text-muted);
  }
  .label {
    font: var(--type-label);
    color: var(--text);
  }

  .favor {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }
  .favor-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--space-3);
  }
  .sources {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }
  .source {
    display: flex;
    justify-content: space-between;
    font: var(--type-label);
    font-weight: 400;
    color: var(--text-muted);
  }
  .source dd {
    font: var(--type-num-sm);
    color: var(--text);
  }

  .stats {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-3);
  }
  .stat {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    padding: var(--space-3) var(--space-4);
    background: var(--panel-raised);
    border: var(--border-hairline) solid var(--border);
    border-radius: var(--radius-md);
  }
  .stat.wide {
    grid-column: 1 / -1;
  }
  .stat dt {
    font: var(--type-caption);
    color: var(--text-muted);
  }
  .stat dd {
    font: var(--type-title-md);
    color: var(--text);
  }
  .spell {
    color: var(--el-core);
  }

  .improvisations {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }
  .improvisations-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--space-3);
  }
  .rule,
  .none {
    font: var(--type-caption);
    color: var(--text-muted);
  }
  .none {
    font: var(--type-ui);
    font-weight: 400;
  }
  .list {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .improvisation {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-2);
  }
  .kept {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    height: var(--size-control);
    font: var(--type-caption);
    font-weight: 600;
    color: var(--text);
  }

  .actions {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }
  .rematch {
    font: var(--type-caption);
    color: var(--text-muted);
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
