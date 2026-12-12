<script lang="ts">
/**
 * 08 · Rezultat, the minimal variant of PR 6.3 (docs/screens/08-rezultat.md): title, reason,
 * the numbers `match.finished` carries, your favor and your improvisations, and the way back to
 * the lobby. Keeping an improvisation and the rematch have no message on the server yet: the
 * rematch shows disabled, keeping waits for PR 8.4.
 */
import { catalog } from "@arena/runes";
import ResultSummary from "../components/ResultSummary.svelte";
import { ro } from "../copy/ro";
import { FAVOR_REASONS, type FighterView, game, type Seat } from "../lib/game.svelte";
import { router } from "../lib/router.svelte";
import { spellView } from "../lib/view";

const finished = $derived(game.finished);
const seat = $derived(game.seat);
const other = $derived<Seat | null>(seat === "p1" ? "p2" : seat === "p2" ? "p1" : null);
const fighters = $derived(game.lastRoom?.fighters ?? {});
const me = $derived<FighterView | undefined>(seat ? fighters[seat] : undefined);
const opponent = $derived<FighterView | undefined>(other ? fighters[other] : undefined);
const opponentName = $derived(opponent?.name ?? ro.battle.opponent.plate);

const outcome = $derived(
  !finished || finished.result.winner === null
    ? ("draw" as const)
    : finished.result.winner === seat
      ? ("victory" as const)
      : ("defeat" as const),
);

/** Life left, as the reason of a match decided by the turn limit reads it. */
const lifeShare = (fighter: FighterView | undefined) =>
  fighter && fighter.maxHp > 0 ? Math.round((100 * fighter.hp) / fighter.maxHp) : 0;

const reason = $derived.by(() => {
  if (!finished) return "";
  const { reason: why, turn } = finished.result;
  const limit = catalog.rules.turnLimit;
  if (why === "knockout") {
    if (outcome === "victory") return ro.result.reasons.opponentFell(opponentName, turn);
    return outcome === "defeat"
      ? ro.result.reasons.youFell(turn)
      : ro.result.reasons.bothFell(turn);
  }
  if (why === "turnLimit") {
    if (outcome === "draw") return ro.result.reasons.turnLimitEven(limit);
    return ro.result.reasons.turnLimit(limit, lifeShare(me), lifeShare(opponent));
  }
  return outcome === "defeat"
    ? ro.result.reasons.youForfeit
    : ro.result.reasons.opponentForfeit(opponentName);
});

/** The damage that reached the opponent's life, read from the final public state. */
const totalDamage = $derived(opponent ? Math.max(0, opponent.maxHp - opponent.hp) : 0);

const favor = $derived.by(() => {
  const mine = finished && seat ? finished.favor[seat] : undefined;
  return {
    value: mine?.final ?? 0,
    max: catalog.rules.maxFavor,
    sources: FAVOR_REASONS.filter((why) => (mine?.sources[why].count ?? 0) > 0).map((why) => ({
      label: ro.favor.sources[why],
      count: mine?.sources[why].count ?? 0,
      delta: mine?.sources[why].total ?? 0,
    })),
  };
});

const improvisations = $derived(
  (finished?.improvisations ?? []).map((spell) =>
    spellView({
      name: spell.name,
      form: spell.form,
      element: spell.element,
      effects: spell.effects,
    }),
  ),
);

/** Leaving clears the room at once; the lobby takes the place of the result in the history. */
function backToLobby() {
  void game.leave();
  router.replace("lobby");
}
</script>

<main class="result" data-screen="rezultat">
  {#if finished}
    <ResultSummary
      {outcome}
      {reason}
      turns={finished.result.turn}
      {totalDamage}
      {favor}
      {improvisations}
      {opponentName}
      rematchAvailable={false}
      onlobby={backToLobby}
      focusTitle
    />
  {/if}
</main>

<style>
  .result {
    min-height: 100vh;
    display: grid;
    place-items: center;
    padding: var(--space-12) var(--space-6);
    background: var(--sky);
    color: var(--text);
  }
</style>
