<script lang="ts">
/**
 * TurnLogEntry (docs/design-system/components.md): one line of the turn log. A list item: the
 * log around it is a `role="log"` list, newest turns on top. The opponent appears only with
 * the spell's name and runes, never with their words. In the announcer variant each entry has a
 * line from the hand-written templates (`ro.announcer`), with the exact numbers under it.
 */
import { type ElementId, type RuneId, runeLabel } from "@arena/runes";
import { ro } from "../copy/ro";
import Icon from "../icons/Icon.svelte";
import type { LogPart } from "../lib/view";

interface Props {
  turn: number;
  /** „Tu”, the opponent's name, a status („Arsură”) or a system line („Andrei trece tura”). */
  who: string;
  spell?: { readonly name: string; readonly element: ElementId; readonly runes: readonly RuneId[] };
  /** The result: „26 damage”, „Arsură 2 ture”. Under the announcer's line, the exact numbers. */
  result?: readonly LogPart[];
  /** The turn just resolved: on a raised surface, in `text`; older turns are muted. */
  current?: boolean;
  variant?: "default" | "announcer";
  /** The announcer's line, third person, from `ro.announcer`. */
  line?: string;
  /** The crowd's line, when the favor changed: „Publicul: +1 favoare · vrajă nouă în meci”. */
  favor?: string;
}

let {
  turn,
  who,
  spell,
  result = [],
  current = false,
  variant = "default",
  line,
  favor,
}: Props = $props();
</script>

<li class="entry" class:current class:announcer={variant === "announcer"}>
  <span class="turn">{ro.battle.log.turnShort(turn)}</span>
  <div class="content">
    <p class="first">
      <span class="who">{who}</span>
      {#if spell}
        <span class="spell {spell.element}">{spell.name}</span>
        <span class="runes {spell.element}" aria-hidden="true">
          {#each spell.runes as id (id)}<Icon name={id} size={16} />{/each}
        </span>
        <span class="sr">{spell.runes.map(runeLabel).join(`${ro.common.comma} `)}</span>
      {/if}
    </p>
    {#if variant === "announcer" && line}<p class="line">{line}</p>{/if}
    {#if result.length > 0}
      <p class="result">
        {#each result as part, index (index)}
          <span class="part">
            {#if part.status}
              <span class="status {part.element ?? 'fire'}"><Icon name={part.status} size={16} /></span>
            {/if}
            {part.text}{index < result.length - 1 ? ro.common.comma : ""}
          </span>
        {/each}
      </p>
    {/if}
    {#if favor}
      <p class="favor"><span class="crowd"><Icon name="crowd" size={16} /></span>{favor}</p>
    {/if}
  </div>
</li>

<style>
  .entry {
    position: relative;
    display: grid;
    grid-template-columns: 28px minmax(0, 1fr);
    gap: var(--space-1) var(--space-2);
    padding: var(--space-2);
    border-radius: var(--radius-md);
    color: var(--text-muted);
  }
  .current {
    background: var(--panel-raised);
    color: var(--text);
  }
  .fire {
    --el-main: var(--fire);
    --el-core: var(--fire-core);
  }
  .frost {
    --el-main: var(--frost);
    --el-core: var(--frost-core);
  }
  p {
    margin: 0;
  }
  .turn {
    font: var(--type-num-sm);
    /* Level with the first line, whose spell name sets a 20 px line. */
    line-height: 20px;
    color: var(--text-muted);
  }
  .content {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    min-width: 0;
  }
  .first {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--space-2);
  }
  .who {
    font: var(--type-caption);
    font-weight: 600;
  }
  .spell {
    font: var(--type-spell-name);
    color: var(--el-core);
  }
  .runes {
    display: inline-flex;
    gap: var(--space-1);
    color: var(--el-main);
  }
  .result {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--space-1) var(--space-2);
    font: var(--type-label);
    font-weight: 400;
  }
  .part {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
  }
  .status {
    color: var(--el-main);
  }
  .line {
    font: var(--type-label);
    font-weight: 400;
  }
  .announcer .result {
    font: var(--type-caption);
    color: var(--text-muted);
  }
  .favor {
    display: flex;
    align-items: center;
    gap: var(--space-1);
    font: var(--type-caption);
    color: var(--text-muted);
  }
  .crowd {
    color: var(--gold);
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
