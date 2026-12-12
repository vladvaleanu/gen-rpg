import type { ClassId, EffectId, ElementId, FormId } from "@arena/runes";
import { Client, type Room } from "@colyseus/sdk";
import type { SlotId } from "./battle";
import { SERVER_URL } from "./server";

/**
 * The connection to a room (docs/DESIGN.md, "Multiplayer"): create one or join one by its 5-letter
 * code, then mirror its public state as plain reactive data for the screens. The reconnection
 * token stays in sessionStorage, for PR 5.3's 60 s of grace after a reload.
 */

export type Seat = "p1" | "p2";

export interface FighterView {
  readonly player: Seat;
  readonly name: string;
  readonly classId: string;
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
  /** The pending Puls's direct damage, 0 without one. */
  readonly pulseDamage: number;
  readonly status: string;
  readonly prepared: boolean;
  readonly deadline: number;
  readonly connected: boolean;
  readonly reconnectDeadline: number;
  readonly sessionId: string;
}

export interface RoomView {
  readonly code: string;
  readonly phase: string;
  readonly turn: number;
  readonly fighters: Partial<Record<Seat, FighterView>>;
}

/** The crowd's reasons, as `match.finished` counts them (@arena/engine, FAVOR_REASONS). */
export const FAVOR_REASONS = ["improvisation", "newSpell", "interaction", "repeat"] as const;
export type FavorReason = (typeof FAVOR_REASONS)[number];

/** An improvisation of the match, as the server keeps it: runes and a name, no numbers. */
export interface MatchSpellView {
  readonly id: string;
  readonly name: string;
  readonly form: FormId;
  readonly element: ElementId;
  readonly effects: readonly EffectId[];
}

/** `loadout` (@arena/protocol): your own slots, their spells and the turns before each is ready. */
export interface Loadout {
  /** The turn about to be chosen. */
  readonly turn: number;
  readonly slots: readonly {
    readonly slot: SlotId;
    readonly spell: MatchSpellView | null;
    readonly cooldown: number;
  }[];
}

/** `choice.refused` (@arena/protocol): why the server did not take your choice. */
export type ChoiceRefusal =
  | "matchFinished"
  | "emptySlot"
  | "onCooldown"
  | "notEnoughMana"
  | "improvisationNotAllowed"
  | "duplicateSpellId"
  | "notChoosing"
  | "alreadyChosen";

/** `match.finished` (@arena/protocol): each player receives only their own improvisations. */
export interface MatchFinished {
  readonly result: {
    readonly winner: Seat | null;
    readonly reason: "knockout" | "turnLimit" | "forfeit";
    readonly turn: number;
  };
  readonly favor: Record<
    Seat,
    {
      readonly final: number;
      readonly sources: Record<FavorReason, { readonly count: number; readonly total: number }>;
    }
  >;
  readonly improvisations: readonly MatchSpellView[];
}

const RECONNECT_KEY = "arena.reconnect";

interface ArenaStateShape {
  phase: string;
  turn: number;
  fighters: { forEach(callback: (fighter: FighterView, key: string) => void): void };
}

function snapshot(code: string, state: ArenaStateShape): RoomView {
  const fighters: RoomView["fighters"] = {};
  state.fighters.forEach((fighter, key) => {
    if (key === "p1" || key === "p2") fighters[key] = { ...fighter, player: key };
  });
  return { code, phase: state.phase, turn: state.turn, fighters };
}

class Game {
  room = $state<RoomView | null>(null);
  /** The last state seen, kept after the room closes: the result reads the final life from it. */
  lastRoom = $state<RoomView | null>(null);
  seat = $state<Seat | null>(null);
  /** The end of the match, kept after the room closes so the result stays on screen. */
  finished = $state<MatchFinished | null>(null);
  /** Your slots and cooldowns, from the server's `loadout`; sent before the battle screen opens. */
  loadout = $state<Loadout | null>(null);
  /** The room closed without you leaving it (the server went away, the connection dropped). */
  lost = $state(false);
  private connection: Room | null = null;
  /**
   * The matchmaking calls carry no cookies: the token travels in the join options. The SDK asks
   * for credentials by default, which a cross-origin call in development (Vite on 5173, the
   * server on 2567) may only make if the server allows credentials; it does not need to.
   */
  private readonly client = new Client(SERVER_URL, {
    fetchFn: (url, init) => fetch(url, { ...init, credentials: "omit" }),
  });
  private readonly handlers = new Map<string, Set<(payload: unknown) => void>>();

  /** "Creează cameră": a new room with a code to share. */
  async create(token: string, classId: ClassId): Promise<string> {
    return this.attach(await this.client.create("arena", { token, classId }));
  }

  /** "Intră în cameră": the room behind a code. */
  async join(code: string, token: string, classId: ClassId): Promise<string> {
    return this.attach(await this.client.joinById(code.toUpperCase(), { token, classId }));
  }

  /** Your fighter and the opponent's, once seated. */
  get me(): FighterView | undefined {
    return this.seat ? this.room?.fighters[this.seat] : undefined;
  }

  get opponent(): FighterView | undefined {
    return this.seat ? this.room?.fighters[this.seat === "p1" ? "p2" : "p1"] : undefined;
  }

  send(type: string, payload: unknown): void {
    this.connection?.send(type, payload);
  }

  /** Listens to a server message (`turn.resolved`, `match.finished`, …); returns the unsubscribe. */
  on<T>(type: string, handler: (payload: T) => void): () => void {
    let set = this.handlers.get(type);
    if (!set) {
      set = new Set();
      this.handlers.set(type, set);
    }
    set.add(handler as (payload: unknown) => void);
    return () => set?.delete(handler as (payload: unknown) => void);
  }

  async leave(): Promise<void> {
    sessionStorage.removeItem(RECONNECT_KEY);
    const connection = this.connection;
    this.connection = null;
    this.room = null;
    this.lastRoom = null;
    this.seat = null;
    this.finished = null;
    this.loadout = null;
    this.lost = false;
    await connection?.leave();
  }

  private attach(room: Room): string {
    this.connection = room;
    this.finished = null;
    this.loadout = null;
    this.lost = false;
    const code = room.roomId;
    sessionStorage.setItem(RECONNECT_KEY, room.reconnectionToken);
    room.onMessage("seat", (payload: { player: Seat }) => {
      this.seat = payload.player;
    });
    room.onMessage("*", (type: string | number, payload: unknown) => {
      if (type === "match.finished") {
        // Sent before the state patch that says `finished`, so the phase is still the last one.
        // An opponent who leaves during the preparation closes the room for you
        // (docs/screens/04-pregatire.md), even though the server counts it as a forfeit.
        if (this.room?.phase === "preparing") {
          void this.leave();
          this.lost = true;
          return;
        }
        this.finished = payload as MatchFinished;
      }
      if (type === "loadout") this.loadout = payload as Loadout;
      for (const handler of this.handlers.get(String(type)) ?? []) handler(payload);
    });
    room.onStateChange((state: ArenaStateShape) => {
      const view = snapshot(code, state);
      this.room = view;
      this.lastRoom = view;
      // The seat, from the public state; the "seat" message may arrive first or not at all.
      for (const fighter of Object.values(view.fighters)) {
        if (fighter?.sessionId === room.sessionId) this.seat = fighter.player;
      }
    });
    room.onLeave(() => {
      if (this.connection !== room) return;
      this.connection = null;
      this.room = null;
      this.lost = true;
    });
    return code;
  }
}

export const game = new Game();
