import {
  checkInput,
  FAVOR_REASONS,
  isSpellAllowed,
  type Match,
  type MatchResult,
  type MatchSpell,
  opponentOf,
  PLAYER_IDS,
  type PlayerId,
  playTurn,
  SLOT_IDS,
  startMatch,
  type TurnInput,
} from "@arena/engine";
import type { SpellInterpreter } from "@arena/interpreter";
import type {
  ChoiceRefusedMessage,
  ChooseMessage,
  IncantResultMessage,
  LoadoutMessage,
  MatchFinishedMessage,
  OpponentStatus,
  OpponentStatusMessage,
  TurnResolvedMessage,
} from "@arena/protocol";
import { type ClassId, resolveStats } from "@arena/runes";
import { INCANTATION_TIMEOUT_MS, type IncantationCache, incant } from "../incantation";

/**
 * One duel, as the room runs it (docs/DESIGN.md, "Multiplayer"): the state machine
 * waiting → preparing → choosing → resolving → choosing … → finished, the server's clocks, the
 * incantations and the automatic pass. It knows nothing of Colyseus: the room gives it a clock
 * and a way to send messages, and copies its public state into the schema.
 */

export const PHASES = ["waiting", "preparing", "choosing", "resolving", "finished"] as const;
export type RoomPhase = (typeof PHASES)[number];

/** The room's times (docs/DESIGN.md, "Resurse" and "Flow de ecrane"). Not balance values. */
export interface RoomTimes {
  readonly prepareMs: number;
  readonly chooseMs: number;
  /** How long the clients animate a resolved turn before the next choice. */
  readonly presentationMs: number;
  readonly incantationMs: number;
  /** How long a dropped player's seat waits (docs/DESIGN.md, "Multiplayer" → "Reconectare"). */
  readonly reconnectMs: number;
}

export const ROOM_TIMES: RoomTimes = {
  prepareMs: 30_000,
  chooseMs: 30_000,
  presentationMs: 3_000,
  incantationMs: INCANTATION_TIMEOUT_MS,
  reconnectMs: 60_000,
};

/** Two turns passed in a row without a connection lose the match (docs/screens/10-reconectare.md). */
export const MAX_MISSED_TURNS = 2;

/** At most 3 early readings a turn (docs/DESIGN.md, "Incantația"). */
export const PREVIEWS_PER_TURN = 3;

export interface Timer {
  clear(): void;
}

export interface Clock {
  setTimeout(callback: () => void, ms: number): Timer;
  now(): number;
}

export interface ServerMessages {
  loadout: LoadoutMessage;
  "incant.result": IncantResultMessage;
  "opponent.status": OpponentStatusMessage;
  "choice.refused": ChoiceRefusedMessage;
  "turn.resolved": TurnResolvedMessage;
  "match.finished": MatchFinishedMessage;
}

export interface DuelOutput {
  send<T extends keyof ServerMessages>(player: PlayerId, type: T, payload: ServerMessages[T]): void;
  broadcast<T extends keyof ServerMessages>(type: T, payload: ServerMessages[T]): void;
  /** The public state changed: the room copies it into the schema. */
  changed(): void;
  /** The match ended: its log and result, to keep. */
  finished?(record: Match["record"], result: MatchResult): void;
}

export interface Seat {
  readonly name: string;
  readonly classId: ClassId;
}

interface PlayerClock {
  timer: Timer | null;
  endsAt: number;
  /** Set while the clock is stopped by a channeling incantation. */
  remaining: number | null;
}

export interface PublicFighter {
  readonly name: string;
  readonly classId: ClassId;
  readonly hp: number;
  readonly maxHp: number;
  readonly mana: number;
  readonly favor: number;
  readonly shield: number;
  readonly iceShield: boolean;
  readonly burn: number;
  readonly pool: number;
  readonly slowed: boolean;
  readonly pulse: boolean;
  /** The direct damage of the pending Puls (0 without one): its chip says how hard it lands. */
  readonly pulseDamage: number;
  readonly status: OpponentStatus;
  readonly prepared: boolean;
  /** When the player's choice time ends (server time, ms); 0 when it is not running. */
  readonly deadline: number;
  readonly connected: boolean;
  /** When a dropped player's seat is given up (server time, ms); 0 while connected. */
  readonly reconnectDeadline: number;
}

export interface PublicDuel {
  readonly phase: RoomPhase;
  readonly turn: number;
  readonly fighters: Partial<Record<PlayerId, PublicFighter>>;
}

export interface DuelOptions {
  readonly seed: string;
  readonly interpreter: SpellInterpreter;
  readonly clock: Clock;
  readonly output: DuelOutput;
  readonly times?: RoomTimes;
  readonly cache?: IncantationCache;
  /** The hourly interpretation limit of a player; false refuses the incantation. */
  readonly allowInterpretation?: (player: PlayerId) => boolean;
  /** Telemetry: incantation times, cache hits. */
  readonly track?: (kind: string, data: Record<string, unknown>) => void;
}

export class Duel {
  phase: RoomPhase = "waiting";
  private readonly times: RoomTimes;
  private readonly seats: Partial<Record<PlayerId, Seat>> = {};
  private readonly connected: Record<PlayerId, boolean> = { p1: false, p2: false };
  private readonly prepared: Partial<Record<PlayerId, MatchSpell[]>> = {};
  private match: Match | null = null;
  private phaseTimer: Timer | null = null;
  /** When the preparation ends (server time, ms). */
  private prepareEndsAt = 0;
  private clocks: Partial<Record<PlayerId, PlayerClock>> = {};
  private choices: Partial<Record<PlayerId, TurnInput>> = {};
  private committed: Partial<Record<PlayerId, MatchSpell>> = {};
  private commitUsed: Record<PlayerId, boolean> = { p1: false, p2: false };
  private previews: Record<PlayerId, number> = { p1: 0, p2: 0 };
  private channeling: Record<PlayerId, boolean> = { p1: false, p2: false };
  private readonly improvisations: Record<PlayerId, MatchSpell[]> = { p1: [], p2: [] };
  private readonly reconnectBy: Record<PlayerId, number> = { p1: 0, p2: 0 };
  private readonly missed: Record<PlayerId, number> = { p1: 0, p2: 0 };
  /** The committed incantation of the turn, sent again after a reconnection. */
  private lastCommit: Partial<Record<PlayerId, IncantResultMessage>> = {};

  constructor(private readonly options: DuelOptions) {
    this.times = options.times ?? ROOM_TIMES;
  }

  /** Seats a player; the match prepares once both are in. Null when the room is full. */
  join(seat: Seat): PlayerId | null {
    const player = PLAYER_IDS.find((id) => !this.seats[id]);
    if (!player || this.phase !== "waiting") return null;
    this.seats[player] = seat;
    this.connected[player] = true;
    if (this.seats.p1 && this.seats.p2) this.startPreparing();
    this.options.output.changed();
    return player;
  }

  /** A player left before the match: the seat frees up. */
  leave(player: PlayerId): void {
    this.connected[player] = false;
    if (this.phase === "waiting") delete this.seats[player];
    this.options.output.changed();
  }

  /** The connection dropped: the seat waits; the player's clock keeps running and passes for them. */
  disconnected(player: PlayerId): void {
    if (this.phase === "finished") return;
    this.connected[player] = false;
    this.reconnectBy[player] = this.options.clock.now() + this.times.reconnectMs;
    this.options.output.changed();
  }

  /** Back in time: the public state syncs by itself; the private part of the turn is sent again. */
  reconnected(player: PlayerId): void {
    this.connected[player] = true;
    this.reconnectBy[player] = 0;
    this.missed[player] = 0;
    const commit = this.lastCommit[player];
    if (commit && this.phase === "choosing")
      this.options.output.send(player, "incant.result", commit);
    if (this.phase === "choosing" || this.phase === "resolving") this.sendLoadout(player);
    this.options.output.changed();
  }

  /** Gone for good (not back in time, or left on purpose): during the match, a forfeit. */
  abandon(player: PlayerId): void {
    if (this.phase === "waiting") this.leave(player);
    else if (this.phase !== "finished") this.forfeit(player);
  }

  prepare(player: PlayerId, grimoire: readonly MatchSpell[]): boolean {
    const seat = this.seats[player];
    if (this.phase !== "preparing" || !seat || this.prepared[player]) return false;
    const ids = new Set<string>();
    for (const spell of grimoire) {
      if (!isSpellAllowed(seat.classId, spell) || ids.has(spell.id)) return false;
      ids.add(spell.id);
    }
    this.prepared[player] = [...grimoire];
    if (this.prepared.p1 && this.prepared.p2) this.startMatch();
    this.options.output.changed();
    return true;
  }

  async incant(player: PlayerId, kind: "preview" | "commit", text: string): Promise<void> {
    const { output } = this.options;
    const refuse = (
      reason: "notChoosing" | "previewLimit" | "alreadyCommitted" | "busy" | "rateLimited",
    ) => output.send(player, "incant.result", { kind, status: "refused", reason });
    const seat = this.seats[player];
    if (this.phase !== "choosing" || !seat || this.choices[player]) return refuse("notChoosing");
    if (this.channeling[player]) return refuse("busy");
    if (kind === "preview" && this.previews[player] >= PREVIEWS_PER_TURN)
      return refuse("previewLimit");
    if (kind === "commit" && this.commitUsed[player]) return refuse("alreadyCommitted");

    const turn = this.turn();
    if (kind === "preview") {
      this.previews[player] += 1;
    } else {
      // The improvisation of the turn is spent; the clock stops while the spell is channeled.
      this.commitUsed[player] = true;
      this.channeling[player] = true;
      this.pauseClock(player);
      this.setStatus(player, "channeling");
    }

    const allow = this.options.allowInterpretation;
    const { hash, result, cached, ms, limited } = await incant(
      this.options.interpreter,
      seat.classId,
      text,
      this.times.incantationMs,
      this.options.cache,
      allow ? () => allow(player) : undefined,
    );
    this.options.track?.("incantation", {
      kind,
      status: result.status,
      cached,
      ms,
      interpreter: this.options.interpreter.id,
    });
    if (this.phase !== "choosing" || this.turn() !== turn) return;

    if (limited) {
      if (kind === "commit") {
        this.channeling[player] = false;
        this.commitUsed[player] = false;
        this.resumeClock(player);
        this.setStatus(player, "idle");
      }
      refuse("rateLimited");
      return;
    }
    if (kind === "commit") {
      this.channeling[player] = false;
      // A dissipated incantation does not spend the improvisation (docs/DESIGN.md, "Eșecuri").
      if (result.status === "dissipated") this.commitUsed[player] = false;
      if (result.status === "ok") {
        const spell: MatchSpell = {
          id: `imp-${hash.slice(0, 12)}`,
          name: result.spell.name,
          form: result.spell.form,
          element: result.spell.element,
          effects: [...result.spell.effects],
          visual: result.spell.visual,
          seed: result.spell.seed,
        };
        this.committed[player] = spell;
        this.improvisations[player].push(spell);
      }
      this.resumeClock(player);
      this.setStatus(player, "idle");
    }
    if (result.status === "ok") {
      const message: IncantResultMessage = { kind, status: "ok", spell: result.spell };
      if (kind === "commit") this.lastCommit[player] = message;
      output.send(player, "incant.result", message);
    } else if (result.status === "rejected") {
      output.send(player, "incant.result", {
        kind,
        status: "rejected",
        category: result.category,
        ...(result.quote === undefined ? {} : { quote: result.quote }),
      });
    } else output.send(player, "incant.result", { kind, status: "dissipated" });
  }

  choose(player: PlayerId, message: ChooseMessage): void {
    const refuse = (reason: ChoiceRefusedMessage["reason"]) =>
      this.options.output.send(player, "choice.refused", { reason });
    if (this.phase !== "choosing" || !this.match || this.channeling[player]) {
      refuse("notChoosing");
      return;
    }
    if (this.choices[player]) {
      refuse("alreadyChosen");
      return;
    }
    const improvisation = this.committed[player];
    const input: TurnInput = {
      ...(improvisation ? { improvisation } : {}),
      action: message.kind === "pass" ? { kind: "pass", timedOut: false } : message,
    };
    const problem = checkInput(this.match.state, player, input);
    if (problem) {
      refuse(problem);
      return;
    }
    this.lockChoice(player, input);
  }

  publicState(): PublicDuel {
    const fighters: Partial<Record<PlayerId, PublicFighter>> = {};
    for (const player of PLAYER_IDS) {
      const seat = this.seats[player];
      if (!seat) continue;
      const fighter = this.match?.state.fighters[player];
      const clock = this.clocks[player];
      fighters[player] = {
        name: seat.name,
        classId: seat.classId,
        hp: fighter?.hp ?? 0,
        maxHp: fighter?.maxHp ?? 0,
        mana: fighter?.mana ?? 0,
        favor: fighter?.favor ?? 0,
        shield: fighter?.shield?.value ?? 0,
        iceShield: fighter?.shield?.ice ?? false,
        burn: fighter?.burn?.turnsLeft ?? 0,
        pool: fighter?.pool?.turnsLeft ?? 0,
        slowed: (fighter?.slowPenalty ?? 0) > 0,
        pulse: fighter?.pendingPulse !== null && fighter?.pendingPulse !== undefined,
        pulseDamage: fighter?.pendingPulse
          ? resolveStats(fighter.pendingPulse.spell).directDamage
          : 0,
        status: this.statusOf(player),
        prepared: this.prepared[player] !== undefined,
        deadline: this.deadlineOf(player, clock),
        connected: this.connected[player],
        reconnectDeadline: this.reconnectBy[player],
      };
    }
    return { phase: this.phase, turn: this.turn(), fighters };
  }

  /** The end of the player's running clock: the 30 s of preparation, or of the choice. */
  private deadlineOf(player: PlayerId, clock: PlayerClock | undefined): number {
    if (this.phase === "preparing") return this.prepared[player] ? 0 : this.prepareEndsAt;
    return clock && clock.remaining === null && clock.timer ? clock.endsAt : 0;
  }

  dispose(): void {
    this.phaseTimer?.clear();
    for (const player of PLAYER_IDS) this.clocks[player]?.timer?.clear();
  }

  /**
   * The player's own slots and cooldowns, for their HUD only: the Grimoire spells of the opponent
   * stay hidden until cast (docs/DESIGN.md, "Multiplayer" → "Mesaje").
   */
  private sendLoadout(player: PlayerId): void {
    if (!this.match) return;
    const { turn, fighters } = this.match.state;
    const fighter = fighters[player];
    this.options.output.send(player, "loadout", {
      turn,
      slots: SLOT_IDS.map((slot) => ({
        slot,
        spell: fighter.slots[slot],
        cooldown: fighter.cooldowns[slot],
      })),
    });
  }

  private turn(): number {
    return this.match?.state.turn ?? 0;
  }

  private statusOf(player: PlayerId): OpponentStatus {
    if (this.choices[player]) return "ready";
    return this.channeling[player] ? "channeling" : "idle";
  }

  private setStatus(player: PlayerId, status: OpponentStatus): void {
    this.options.output.broadcast("opponent.status", { player, status });
    this.options.output.changed();
  }

  private startPreparing(): void {
    this.phase = "preparing";
    this.prepareEndsAt = this.options.clock.now() + this.times.prepareMs;
    // When the time is up, whoever has not confirmed enters with no Grimoire spells.
    this.phaseTimer = this.options.clock.setTimeout(() => this.startMatch(), this.times.prepareMs);
  }

  private startMatch(): void {
    if (this.phase !== "preparing") return;
    this.phaseTimer?.clear();
    const { p1, p2 } = this.seats as Record<PlayerId, Seat>;
    this.match = startMatch({
      seed: this.options.seed,
      players: {
        p1: { classId: p1.classId, grimoire: this.prepared.p1 ?? [] },
        p2: { classId: p2.classId, grimoire: this.prepared.p2 ?? [] },
      },
    });
    for (const player of PLAYER_IDS) this.sendLoadout(player);
    this.startChoosing();
  }

  private startChoosing(): void {
    this.phase = "choosing";
    this.choices = {};
    this.committed = {};
    this.commitUsed = { p1: false, p2: false };
    this.previews = { p1: 0, p2: 0 };
    this.channeling = { p1: false, p2: false };
    this.lastCommit = {};
    for (const player of PLAYER_IDS) this.startClock(player, this.times.chooseMs);
    this.options.output.changed();
  }

  private startClock(player: PlayerId, ms: number): void {
    const { clock } = this.options;
    this.clocks[player]?.timer?.clear();
    this.clocks[player] = {
      timer: clock.setTimeout(() => this.expire(player), ms),
      endsAt: clock.now() + ms,
      remaining: null,
    };
  }

  private pauseClock(player: PlayerId): void {
    const state = this.clocks[player];
    if (!state?.timer) return;
    state.timer.clear();
    state.timer = null;
    state.remaining = Math.max(0, state.endsAt - this.options.clock.now());
  }

  private resumeClock(player: PlayerId): void {
    const state = this.clocks[player];
    if (!state || state.remaining === null) return;
    this.startClock(player, state.remaining);
  }

  /** The 30 s ran out: an automatic pass, keeping a committed improvisation in its slot. */
  private expire(player: PlayerId): void {
    if (this.phase !== "choosing" || this.choices[player] || this.channeling[player]) return;
    if (this.connected[player]) {
      this.missed[player] = 0;
    } else {
      this.missed[player] += 1;
      if (this.missed[player] >= MAX_MISSED_TURNS) {
        this.forfeit(player);
        return;
      }
    }
    const improvisation = this.committed[player];
    this.lockChoice(player, {
      ...(improvisation ? { improvisation } : {}),
      action: { kind: "pass", timedOut: true },
    });
  }

  private lockChoice(player: PlayerId, input: TurnInput): void {
    this.clocks[player]?.timer?.clear();
    this.clocks[player] = { timer: null, endsAt: 0, remaining: null };
    this.choices[player] = input;
    this.setStatus(player, "ready");
    const { p1, p2 } = this.choices;
    if (p1 && p2) this.resolve(p1, p2);
  }

  private resolve(p1: TurnInput, p2: TurnInput): void {
    if (!this.match) return;
    const { output, clock } = this.options;
    this.phase = "resolving";
    const turn = this.match.state.turn;
    this.match = playTurn(this.match, { p1, p2 });
    const events = this.match.turns.at(-1)?.events ?? [];
    output.broadcast("turn.resolved", { turn, events: [...events] });
    for (const player of PLAYER_IDS) this.sendLoadout(player);
    output.changed();
    if (this.match.state.result) {
      this.finish(this.match.state.result);
      return;
    }
    this.phaseTimer = clock.setTimeout(() => this.startChoosing(), this.times.presentationMs);
  }

  /** The player lost by leaving: the opponent wins, whatever the HP (reason `forfeit`). */
  private forfeit(loser: PlayerId): void {
    // Before the match, the engine match starts first, so the log has a setup to keep.
    if (!this.match) this.startMatch();
    this.phaseTimer?.clear();
    for (const player of PLAYER_IDS) this.clocks[player]?.timer?.clear();
    if (!this.match) return;
    this.finish({ winner: opponentOf(loser), reason: "forfeit", turn: this.match.state.turn });
  }

  private finish(result: MatchResult): void {
    if (!this.match) return;
    this.phase = "finished";
    const { state } = this.match;
    const favor = Object.fromEntries(
      PLAYER_IDS.map((player) => {
        const fighter = state.fighters[player];
        return [
          player,
          {
            final: fighter.favor,
            sources: Object.fromEntries(
              FAVOR_REASONS.map((reason) => [reason, fighter.favorSources[reason]]),
            ),
          },
        ];
      }),
    ) as MatchFinishedMessage["favor"];
    for (const player of PLAYER_IDS) {
      this.options.output.send(player, "match.finished", {
        result,
        favor,
        // Each player sees only their own improvisations.
        improvisations: this.improvisations[player],
      });
    }
    this.options.output.finished?.(this.match.record, result);
    this.options.output.changed();
  }

  /** The whole match log, for the tests and, later, for storage (PR 5.2). */
  record(): Match["record"] | null {
    return this.match?.record ?? null;
  }
}
