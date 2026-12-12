<script lang="ts">
/**
 * SpellCard (docs/design-system/components.md): the deciphered spell, with everything needed to
 * cast it: name, runes with their words, balance, cost, cooldown. The only text that comes from
 * the interpreter is the name; the description and the short effect come from templates, the
 * numbers from the catalog (SpellView).
 */
import { ro } from "../copy/ro";
import Icon from "../icons/Icon.svelte";
import type { SpellView } from "../lib/view";
import Button from "./Button.svelte";
import RuneChip from "./RuneChip.svelte";

interface Props {
  spell: SpellView;
  /** full: everything; compact: name, runes, cost, cooldown; opponent: name and runes only. */
  variant?: "full" | "compact" | "opponent";
  state?: "ready" | "settling" | "noMana" | "cooldown" | "chosen";
  /** The author's words under the runes: only on your own improvisations. */
  showQuotes?: boolean;
  /** The „Pertinentă” mark of an interpreted spell. */
  pertinent?: boolean;
  /** Your mana, for „Ai nevoie de 4 mană, ai 3.” */
  mana?: number;
  /** Turns left before it can be cast again. */
  cooldownLeft?: number;
  /** While settling: the runes placed so far and the letters written so far. */
  placed?: number;
  nameLetters?: number;
  headingLevel?: 2 | 3 | 4;
  /** The full card's „Aruncă” button: only where the spell can be cast (not in the Grimoire). */
  castable?: boolean;
  oncast?: () => void;
}

let {
  spell,
  variant = "full",
  state: cardState = "ready",
  showQuotes = false,
  pertinent = false,
  mana = 0,
  cooldownLeft = 0,
  placed,
  nameLetters,
  headingLevel = 3,
  castable = true,
  oncast,
}: Props = $props();

const uid = $props.id();
const nameId = `${uid}-name`;
const balanceId = `${uid}-balance`;
const reasonId = `${uid}-reason`;

const full = $derived(variant === "full");
const settling = $derived(cardState === "settling");
const runes = $derived(
  settling && placed !== undefined ? spell.runes.slice(0, placed) : spell.runes,
);
const shownName = $derived(
  settling && nameLetters !== undefined ? spell.name.slice(0, nameLetters) : spell.name,
);
const power = $derived(
  settling && placed !== undefined
    ? runes.reduce((sum, rune) => sum + rune.points, 0)
    : spell.power,
);
const balanceText = $derived(ro.incantation.card.balanceValue(power, spell.budget));
const cooldownText = $derived(
  // The full card says the turns left next to its button; the compact one, in its footer.
  cardState === "cooldown" && !full
    ? ro.incantation.card.cooldownLeft(cooldownLeft)
    : ro.incantation.card.cooldownLine(spell.cooldown),
);
const reason = $derived(
  cardState === "noMana"
    ? ro.failures.needMana(spell.mana, mana)
    : cardState === "cooldown"
      ? ro.incantation.card.cooldownLeft(cooldownLeft)
      : undefined,
);
const announcement = $derived(
  full && cardState === "ready" ? ro.incantation.card.announce(spell.name, spell.mana) : "",
);

let active = $state(0);
let list: HTMLUListElement | undefined = $state();

/** One Tab stop for the rune list; the arrows move between runes and show their tooltips. */
function rove(event: KeyboardEvent) {
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
  if (step === undefined || !list) return;
  event.preventDefault();
  const chips = [...list.querySelectorAll<HTMLElement>("[data-rune-chip]")];
  active = (active + step + chips.length) % chips.length;
  chips[active]?.focus();
}
</script>

<article class="card {variant} {spell.element}" class:settling aria-labelledby={nameId}>
  <div class="head">
    <svelte:element
      this={`h${headingLevel}`}
      id={nameId}
      class="name"
      aria-label={shownName === spell.name ? undefined : spell.name}
      style:--letters={spell.name.length}
    >
      {shownName}
    </svelte:element>
    {#if full && !settling && (pertinent || spell.adjusted)}
      <span class="marks">
        {#if pertinent}
          <span class="mark ok"><Icon name="check" size={16} />{ro.incantation.card.pertinent}</span>
        {/if}
        {#if spell.adjusted}
          <span class="mark"><Icon name="cut" size={16} />{ro.incantation.card.adjusted}</span>
        {/if}
      </span>
    {/if}
  </div>

  {#if full && !settling}<p class="description">{spell.description}</p>{/if}

  <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
  <ul class="runes" role="list" bind:this={list} onkeydown={rove}>
    {#each runes as rune, index (rune.id)}
      <li>
        <RuneChip
          {rune}
          element={spell.element}
          showPoints={full}
          showQuote={full && showQuotes}
          placing={settling}
          order={index}
          tabindex={index === active ? 0 : -1}
        />
      </li>
    {/each}
  </ul>

  {#if full && !settling && spell.adjusted}
    <p class="sub">{ro.incantation.card.cutLabel}</p>
    <ul class="runes" role="list">
      {#each spell.cut as rune, index (rune.id)}
        <li>
          <RuneChip {rune} element={spell.element} cut showQuote={showQuotes} order={index} />
        </li>
      {/each}
    </ul>
  {/if}

  {#if full}
    <div class="balance">
      <span id={balanceId} class="sub">{ro.incantation.card.balance}</span>
      <div
        class="bar"
        role="meter"
        aria-labelledby={balanceId}
        aria-valuemin={0}
        aria-valuemax={spell.budget}
        aria-valuenow={power}
        aria-valuetext={balanceText}
      >
        <span class="fill" style:width="{(100 * power) / spell.budget}%"></span>
      </div>
      <span class="value">{balanceText}</span>
    </div>
  {/if}

  {#if full && !settling}<p class="summary">{spell.summary}</p>{/if}

  {#if variant !== "opponent" && !settling}
    <div class="foot">
      <p class="cost">
        <span class="mana">{ro.common.manaAmount(spell.mana)}</span>
        <span class="cooldown">{ro.common.separator} {cooldownText}</span>
      </p>
      {#if full && cardState === "chosen"}
        <span class="mark plain"><Icon name="check" size={16} />{ro.incantation.card.chosen}</span>
      {:else if full && castable}
        <Button
          variant="primary"
          tone={spell.element}
          label={ro.battle.cast(spell.mana)}
          ariaLabel={ro.battle.castLabel(spell.name, spell.mana)}
          disabled={reason !== undefined}
          describedby={reason === undefined ? undefined : reasonId}
          onclick={oncast}
        />
      {/if}
    </div>
    {#if full && castable && reason !== undefined}<p id={reasonId} class="reason">{reason}</p>{/if}
  {/if}

  {#if full}<p class="sr" aria-live="polite">{announcement}</p>{/if}
</article>

<style>
  .card {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    width: 480px;
    max-width: 100%;
    padding: var(--space-4);
    background: var(--panel);
    border: var(--border-hairline) solid var(--border);
    border-radius: var(--radius-lg);
    color: var(--text);
  }
  .compact {
    width: 300px;
    gap: var(--space-2);
    padding: var(--space-3);
  }
  .opponent {
    width: max-content;
    gap: var(--space-2);
    padding: var(--space-3);
  }
  .fire {
    --el-core: var(--fire-core);
  }
  .frost {
    --el-core: var(--frost-core);
  }
  p {
    margin: 0;
  }

  .head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--space-2);
  }
  .name {
    margin: 0;
    font: var(--type-title-md);
    color: var(--el-core);
  }
  .compact .name,
  .opponent .name {
    font: var(--type-spell-name);
  }
  .marks {
    display: flex;
    gap: var(--space-2);
  }
  .mark {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    height: 24px;
    padding: 0 var(--space-2);
    border-radius: var(--radius-sm);
    border: var(--border-hairline) solid var(--border-strong);
    font: var(--type-caption);
    font-weight: 600;
    color: var(--text-muted);
    white-space: nowrap;
  }
  .mark.ok {
    border-color: var(--ok);
    color: var(--ok);
  }
  .mark.plain {
    color: var(--text);
  }

  .description {
    font: var(--type-label);
    font-weight: 400;
    color: var(--text-muted);
  }
  .runes {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2) var(--space-3);
    align-items: flex-start;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .sub {
    font: var(--type-caption);
    font-weight: 500;
    color: var(--text-muted);
  }

  .balance {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }
  .bar {
    flex: 1;
    height: 8px;
    overflow: hidden;
    border-radius: var(--radius-sm);
    background: var(--bg);
    border: var(--border-hairline) solid var(--border);
  }
  .fill {
    display: block;
    height: 100%;
    background: var(--gold);
    transform-origin: left center;
  }
  .value {
    font: var(--type-num-md);
  }
  .summary {
    font: var(--type-ui);
  }

  .foot {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--space-3);
  }
  .mana {
    font: var(--type-ui-strong);
    color: var(--mana);
  }
  .cooldown {
    font: var(--type-caption);
    color: var(--text-muted);
  }
  .reason {
    font: var(--type-caption);
    color: var(--text-muted);
  }

  /* The ritual: the name writes itself letter by letter, the bar fills like a liquid. */
  .settling .name {
    animation: write calc(var(--letters) * var(--dur-name-letter)) steps(var(--letters)) both;
  }
  .settling .fill {
    animation: fill var(--dur-balance-fill) var(--ease-liquid) both;
  }
  @keyframes write {
    from {
      clip-path: inset(0 100% 0 0);
    }
  }
  @keyframes fill {
    from {
      transform: scaleX(0);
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

  @media (prefers-reduced-motion: reduce) {
    /* The whole name and the final value, at once. */
    .settling .name,
    .settling .fill {
      animation: none;
    }
  }
</style>
