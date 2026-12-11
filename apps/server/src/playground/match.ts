import { randomUUID } from "node:crypto";
import { ro } from "@arena/client/copy";
import {
  checkInput,
  type FighterClass,
  type FighterState,
  type InputProblem,
  isBot,
  type Match,
  type MatchEvent,
  type MatchSpell,
  opponentOf,
  PLAYER_IDS,
  type PlayerId,
  playTurn,
  SLOT_IDS,
  type SlotId,
  STRATEGIES,
  startMatch,
  type TurnInput,
} from "@arena/engine";
import type { SpellInterpreter } from "@arena/interpreter";
import {
  BOTS,
  CLASSES,
  catalog,
  type FinalSpell,
  rejectionMessage,
  resolveStats,
  runeLabel,
} from "@arena/runes";
import { incant } from "../incantation";

/**
 * The rules playground (PR 3.8, docs/screens/11-mod-local.md): local matches kept in memory,
 * two players on one computer, or one player against the Golem. The engine resolves every turn;
 * incantations go through the server pipeline with the test interpreter. Development only.
 */

/** At most 3 incantations a turn (docs/DESIGN.md, "Multiplayer" → "Limite anti-abuz"). */
export const PREVIEWS_PER_TURN = 3;
export const MAX_MATCHES = 100;
export const MATCH_TTL_MS = 6 * 60 * 60 * 1000;
const NAME_MAX = 16;

export interface PlayerSetup {
  readonly name: string;
  readonly classId: FighterClass;
}

interface LocalMatch {
  readonly id: string;
  readonly names: Readonly<Record<PlayerId, string>>;
  match: Match;
  pending: Partial<Record<PlayerId, TurnInput>>;
  candidates: Partial<Record<PlayerId, MatchSpell>>;
  previews: Record<PlayerId, number>;
  resolution: ResolutionView | null;
  touched: number;
}

export interface SpellCardView {
  readonly name: string;
  readonly runes: string;
  readonly quotes: readonly string[];
  readonly cut: readonly string[];
  readonly adjusted: boolean;
  readonly mana: number;
  readonly castLabel: string;
  readonly description: string;
}

export interface SlotView {
  readonly slot: SlotId;
  readonly key: number;
  readonly name: string;
  readonly runes: string;
  readonly mana: number;
  readonly castLabel: string;
  readonly castable: boolean;
  readonly note: string | null;
}

export interface FighterView {
  readonly name: string;
  readonly classLabel: string;
  readonly bot: boolean;
  readonly hp: string;
  readonly hpShare: number;
  readonly mana: string;
  readonly statuses: readonly string[];
  readonly favor: string;
  readonly chosen: boolean;
  readonly slots: readonly SlotView[];
  readonly candidate: SpellCardView | null;
  readonly incantationsLeft: number;
}

export interface ResolutionView {
  readonly title: string;
  readonly lines: readonly string[];
}

export interface ResultView {
  readonly title: string;
  readonly reason: string;
  readonly favor: readonly string[];
}

/** The texts of the handover to the second player, with both names in place. */
export interface HandoverView {
  readonly next: string;
  readonly chose: string;
  readonly handover: string;
  readonly clockNote: string;
  readonly stepFirst: string;
  readonly stepSecond: string;
}

export interface MatchView {
  readonly id: string;
  readonly turn: number;
  readonly turnLabel: string;
  readonly fighters: Readonly<Record<PlayerId, FighterView>>;
  readonly handover: HandoverView;
  readonly resolution: ResolutionView | null;
  readonly result: ResultView | null;
}

/** A request the playground cannot play, with the hand-written reason. */
export class PlaygroundError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "PlaygroundError";
    this.status = status;
  }
}

function classLabel(classId: FighterClass): string {
  return isBot(classId) ? BOTS[classId].label : CLASSES[classId].label;
}

function runesOf(spell: Pick<MatchSpell, "form" | "element" | "effects">): string {
  return [spell.form, spell.element, ...spell.effects].map(runeLabel).join(" + ");
}

function cleanName(name: string, fallback: string): string {
  const trimmed = name.replace(/\s+/g, " ").trim().slice(0, NAME_MAX);
  return trimmed.length > 0 ? trimmed : fallback;
}

function problemText(fighter: FighterState, slot: SlotId, problem: InputProblem): string {
  const spell = fighter.slots[slot];
  switch (problem) {
    case "notEnoughMana":
      return ro.failures.needMana(spell ? resolveStats(spell).mana : 0, fighter.mana);
    case "onCooldown":
      return ro.battle.slots.onCooldown(fighter.cooldowns[slot]);
    case "emptySlot":
      return ro.battle.cardEmpty;
    default:
      return ro.failures.dissipated;
  }
}

function cardOf(spell: FinalSpell): SpellCardView {
  return {
    name: spell.name,
    runes: runesOf(spell),
    quotes: spell.quotes.map((quote) => `„${quote.quote}” → ${runeLabel(quote.id)}`),
    cut: spell.dropped.map((rune) =>
      rune.quote ? `„${rune.quote}” → ${runeLabel(rune.id)}` : runeLabel(rune.id),
    ),
    adjusted: spell.adjusted,
    mana: resolveStats(spell).mana,
    castLabel: ro.battle.cast(resolveStats(spell).mana),
    description: spell.description,
  };
}

function statusesOf(fighter: FighterState): string[] {
  const out: string[] = [];
  if (fighter.shield) {
    const label = fighter.shield.ice ? ro.statuses.iceShield : ro.statuses.shield;
    out.push(`${label} ${fighter.shield.value}`);
  }
  if (fighter.burn) {
    out.push(
      `${ro.statuses.burn} ${fighter.burn.damagePerTurn} · ${ro.common.turns(fighter.burn.turnsLeft)}`,
    );
  }
  if (fighter.pool) {
    out.push(
      `${ro.statuses.pool} ${fighter.pool.damagePerTurn} · ${ro.common.turns(fighter.pool.turnsLeft)}`,
    );
  }
  if (fighter.slowPenalty > 0) out.push(ro.statuses.slow);
  if (fighter.pendingPulse) out.push(`${ro.statuses.pulse}: ${fighter.pendingPulse.spell.name}`);
  return out;
}

function fighterView(local: LocalMatch, player: PlayerId): FighterView {
  const state = local.match.state;
  const fighter = state.fighters[player];
  const slots = SLOT_IDS.flatMap((slot, index): SlotView[] => {
    const spell = fighter.slots[slot];
    if (!spell) return [];
    const problem = checkInput(state, player, { action: { kind: "cast", slot } });
    return [
      {
        slot,
        key: index + 1,
        name: spell.name,
        runes: runesOf(spell),
        mana: resolveStats(spell).mana,
        castLabel: ro.battle.cast(resolveStats(spell).mana),
        castable: problem === null,
        note:
          problem === "onCooldown"
            ? ro.playground.cooldownShort(fighter.cooldowns[slot])
            : problem === "notEnoughMana"
              ? ro.playground.noMana
              : null,
      },
    ];
  });
  const candidate = local.candidates[player];
  return {
    name: local.names[player],
    classLabel: classLabel(fighter.classId),
    bot: isBot(fighter.classId),
    hp: ro.common.hp(fighter.hp, fighter.maxHp),
    hpShare: fighter.hp / fighter.maxHp,
    mana: ro.common.manaAmount(fighter.mana),
    statuses: statusesOf(fighter),
    favor: ro.favor.value(fighter.favor, catalog.rules.maxFavor),
    chosen: local.pending[player] !== undefined,
    slots,
    candidate: candidate ? candidateCard(candidate) : null,
    incantationsLeft: Math.max(0, PREVIEWS_PER_TURN - local.previews[player]),
  };
}

const candidateCards = new WeakMap<MatchSpell, SpellCardView>();
function candidateCard(spell: MatchSpell): SpellCardView {
  return candidateCards.get(spell) as SpellCardView;
}

function resultView(local: LocalMatch): ResultView | null {
  const { state } = local.match;
  const result = state.result;
  if (!result) return null;
  const name = (player: PlayerId) => local.names[player];
  let reason: string;
  if (result.reason === "knockout") {
    reason = result.winner
      ? ro.result.reasons.opponentFell(name(opponentOf(result.winner)), result.turn)
      : ro.result.reasons.bothFell(result.turn);
  } else {
    const share = (player: PlayerId) =>
      Math.round((state.fighters[player].hp / state.fighters[player].maxHp) * 100);
    reason = result.winner
      ? `${name(result.winner)}. ${ro.result.reasons.turnLimit(result.turn, share(result.winner), share(opponentOf(result.winner)))}`
      : ro.result.reasons.turnLimitEven(result.turn);
  }
  const favor = PLAYER_IDS.flatMap((player) => {
    const fighter = state.fighters[player];
    const sources = Object.entries(fighter.favorSources)
      .filter(([, source]) => source.count > 0)
      .map(
        ([source, value]) =>
          `${ro.favor.sources[source as keyof typeof ro.favor.sources]}: ${ro.favor.sourceCount(value.count, ro.favor.delta(value.total))}`,
      );
    return [
      ro.result.opponentFavor(name(player), fighter.favor, catalog.rules.maxFavor),
      ...sources,
    ];
  });
  return {
    title: result.winner ? `${name(result.winner)} · ${ro.result.victory}` : ro.result.draw,
    reason,
    favor,
  };
}

export function viewOf(local: LocalMatch): MatchView {
  const { state } = local.match;
  return {
    id: local.id,
    turn: state.turn,
    turnLabel: ro.battle.turnOfLimit(state.turn, catalog.rules.turnLimit),
    fighters: { p1: fighterView(local, "p1"), p2: fighterView(local, "p2") },
    handover: {
      next: ro.local.next(local.names.p2),
      chose: ro.local.chose(local.names.p1),
      handover: ro.local.handover(local.names.p1, local.names.p2),
      clockNote: ro.local.clockNote(local.names.p2),
      stepFirst: ro.local.steps.chooses(local.names.p1),
      stepSecond: ro.local.steps.chooses(local.names.p2),
    },
    resolution: local.resolution,
    result: resultView(local),
  };
}

/**
 * One line per event, from the announcer's templates and the numbers of the log. The announcer
 * names fighters by class, so the Romanian forms always agree (`ro.announcer`); when both have
 * the same class, the player's name follows in brackets. Mana and favor lines use the names.
 */
export function describeEvents(
  events: readonly MatchEvent[],
  names: Readonly<Record<PlayerId, string>>,
  classes: Readonly<Record<PlayerId, FighterClass>>,
): string[] {
  const { announcer, battle } = ro;
  const spellNames = new Map<string, string>();
  const mirror = classes.p1 === classes.p2;
  const tag = (player: PlayerId) => (mirror ? ` (${names[player]})` : "");
  const subject = (player: PlayerId) => `${announcer.fighter[classes[player]]}${tag(player)}`;
  const object = (player: PlayerId) => `${announcer.fighterObject[classes[player]]}${tag(player)}`;
  const genitive = (player: PlayerId) =>
    `${announcer.fighterGenitive[classes[player]]}${tag(player)}`;
  const spellOf = (player: PlayerId, id: string) => spellNames.get(`${player}:${id}`) ?? id;
  const lines: string[] = [];
  for (const event of events) {
    switch (event.type) {
      case "cast":
        spellNames.set(`${event.player}:${event.spell.id}`, event.spell.name);
        lines.push(
          `${announcer.cast(subject(event.player), event.spell.name)} ${runesOf(event.spell)}, ${ro.common.manaAmount(event.manaSpent)}.`,
        );
        break;
      case "pass":
        lines.push(
          event.timedOut
            ? announcer.timeout(subject(event.player))
            : announcer.pass(subject(event.player)),
        );
        break;
      case "shieldApplied":
        lines.push(
          announcer.shieldUp(
            subject(event.player),
            spellOf(event.player, event.spellId),
            event.value,
          ),
        );
        break;
      case "pulsePending":
        lines.push(announcer.pulsePending(subject(event.player)));
        break;
      case "dodged":
        lines.push(announcer.dodged(subject(event.player)));
        break;
      case "hit": {
        const parts = [battle.log.hit(event.damage)];
        if (event.absorbed > 0) parts.push(battle.log.absorbed(event.absorbed));
        const line =
          event.damage === 0
            ? announcer.absorbed(object(event.target))
            : announcer.hit(spellOf(event.attacker, event.spellId), object(event.target));
        lines.push(`${line} ${parts.join(", ")}.`);
        break;
      }
      case "statusApplied":
        lines.push(
          event.status === "burn"
            ? announcer.burnApplied(subject(event.player))
            : announcer.poolApplied(object(event.player)),
        );
        break;
      case "slowApplied":
        lines.push(
          `${announcer.slowed(genitive(event.player))} ${battle.log.slowed(event.manaPenalty)}.`,
        );
        break;
      case "shieldEnded":
        if (event.reason === "broken")
          lines.push(announcer.iceShieldBroken(genitive(event.player)));
        break;
      case "statusTick": {
        const line =
          event.status === "burn"
            ? announcer.burnTick(object(event.player))
            : announcer.poolTick(object(event.player));
        const numbers =
          event.status === "burn"
            ? battle.log.burnTick(event.damage)
            : battle.log.poolTick(event.damage);
        lines.push(`${line} ${numbers}.`);
        break;
      }
      case "statusEnded":
        if (event.reason === "extinguished")
          lines.push(announcer.burnExtinguished(object(event.player)));
        break;
      case "manaRegen":
        lines.push(`${names[event.player]}: ${battle.log.regen(event.amount)}.`);
        break;
      case "favor":
        lines.push(
          `${names[event.player]} · ${ro.favor.logLine(ro.favor.delta(event.change), ro.favor.reasons[event.reason])}.`,
        );
        break;
      case "matchEnded":
        if (event.reason === "knockout") {
          lines.push(
            event.winner ? announcer.falls(subject(opponentOf(event.winner))) : announcer.bothFall,
          );
        }
        break;
      default:
        break;
    }
  }
  return lines;
}

export interface PlaygroundOptions {
  readonly interpreter: SpellInterpreter;
  readonly now?: () => number;
}

/** The playground's matches, in memory: they end with the server or after six quiet hours. */
export function createPlayground(options: PlaygroundOptions) {
  const now = options.now ?? Date.now;
  const matches = new Map<string, LocalMatch>();

  function sweep(): void {
    const limit = now() - MATCH_TTL_MS;
    for (const [id, local] of matches) if (local.touched < limit) matches.delete(id);
    while (matches.size >= MAX_MATCHES) {
      const oldest = [...matches.values()].sort((a, b) => a.touched - b.touched)[0];
      if (!oldest) break;
      matches.delete(oldest.id);
    }
  }

  function get(id: string): LocalMatch {
    const local = matches.get(id);
    if (!local) throw new PlaygroundError(404, ro.playground.gone);
    local.touched = now();
    return local;
  }

  function resolveIfReady(local: LocalMatch): void {
    const { p1, p2 } = local.pending;
    if (!p1 || !p2) return;
    const turn = local.match.state.turn;
    local.match = playTurn(local.match, { p1, p2 });
    const events = local.match.turns.at(-1)?.events ?? [];
    const classes = {
      p1: local.match.state.fighters.p1.classId,
      p2: local.match.state.fighters.p2.classId,
    };
    local.resolution = {
      title: ro.battle.log.turnHeading(turn),
      lines: describeEvents(events, local.names, classes),
    };
    local.pending = {};
    local.candidates = {};
    local.previews = { p1: 0, p2: 0 };
  }

  return {
    create(players: readonly [PlayerSetup, PlayerSetup]): MatchView {
      sweep();
      const [first, second] = players;
      if (isBot(first.classId)) throw new PlaygroundError(400, ro.playground.firstPlayer);
      const id = randomUUID();
      const local: LocalMatch = {
        id,
        names: {
          p1: cleanName(first.name, ro.playground.defaultNames[0]),
          p2: isBot(second.classId)
            ? BOTS[second.classId].label
            : cleanName(second.name, ro.playground.defaultNames[1]),
        },
        match: startMatch({
          seed: id,
          players: {
            p1: { classId: first.classId, grimoire: [] },
            p2: { classId: second.classId, grimoire: [] },
          },
        }),
        pending: {},
        candidates: {},
        previews: { p1: 0, p2: 0 },
        resolution: null,
        touched: now(),
      };
      matches.set(id, local);
      return viewOf(local);
    },

    view(id: string): MatchView {
      return viewOf(get(id));
    },

    async incant(
      id: string,
      player: PlayerId,
      text: string,
    ): Promise<{ view: MatchView; failure: string | null }> {
      const local = get(id);
      const fighter = local.match.state.fighters[player];
      if (local.match.state.result || local.pending[player]) {
        throw new PlaygroundError(409, ro.battle.chosen);
      }
      if (isBot(fighter.classId)) throw new PlaygroundError(400, ro.playground.golemNote);
      if (local.previews[player] >= PREVIEWS_PER_TURN) {
        throw new PlaygroundError(429, ro.incantation.usedThisTurn);
      }
      local.previews[player] += 1;
      const { hash, result } = await incant(options.interpreter, fighter.classId, text);
      if (result.status === "dissipated")
        return { view: viewOf(local), failure: ro.failures.dissipated };
      if (result.status === "rejected") {
        return { view: viewOf(local), failure: rejectionMessage(result.category, fighter.classId) };
      }
      const { spell } = result;
      const candidate: MatchSpell = {
        id: `imp-${hash.slice(0, 12)}`,
        name: spell.name,
        form: spell.form,
        element: spell.element,
        effects: [...spell.effects],
        visual: spell.visual,
        seed: spell.seed,
      };
      candidateCards.set(candidate, cardOf(spell));
      local.candidates[player] = candidate;
      return { view: viewOf(local), failure: null };
    },

    choose(
      id: string,
      player: PlayerId,
      action:
        | { kind: "cast"; slot: SlotId; improvise: boolean }
        | { kind: "pass"; timedOut: boolean },
    ): MatchView {
      const local = get(id);
      const state = local.match.state;
      if (state.result || local.pending[player]) throw new PlaygroundError(409, ro.battle.chosen);
      const fighter = state.fighters[player];
      let input: TurnInput;
      if (action.kind === "pass") {
        input = { action };
      } else {
        const improvisation = action.improvise ? local.candidates[player] : undefined;
        if (action.improvise && !improvisation)
          throw new PlaygroundError(400, ro.battle.slots.emptyImprovisation);
        input = improvisation
          ? { improvisation, action: { kind: "cast", slot: "improvisation" } }
          : { action: { kind: "cast", slot: action.slot } };
        const problem = checkInput(state, player, input);
        if (problem) {
          const slot = input.action.kind === "cast" ? input.action.slot : action.slot;
          throw new PlaygroundError(400, problemText(fighter, slot, problem));
        }
      }
      local.pending[player] = input;
      const other = opponentOf(player);
      if (isBot(state.fighters[other].classId) && !local.pending[other]) {
        local.pending[other] = STRATEGIES.mixed(state, other);
      }
      local.resolution = null;
      resolveIfReady(local);
      return viewOf(local);
    },

    /** A new match with the same players and classes. */
    rematch(id: string): MatchView {
      const local = get(id);
      const { p1, p2 } = local.match.state.fighters;
      return this.create([
        { name: local.names.p1, classId: p1.classId },
        { name: local.names.p2, classId: p2.classId },
      ]);
    },

    size(): number {
      return matches.size;
    },
  };
}

export type Playground = ReturnType<typeof createPlayground>;
