import { type MatchSpell, type PlayerId, playerIdSchema } from "@arena/engine";
import type { SpellInterpreter } from "@arena/interpreter";
import { chooseMessageSchema, incantMessageSchema, prepareMessageSchema } from "@arena/protocol";
import { type ClassId, classIdSchema } from "@arena/runes";
import { type Client, Room } from "@colyseus/core";
import { z } from "zod";
import type { Player, Store } from "../db/store";
import {
  createRateLimiter,
  createRoomCode,
  MESSAGE_WINDOW_MS,
  MESSAGES_PER_WINDOW,
  type RateLimiter,
} from "../limits";
import { Duel, ROOM_TIMES, type RoomTimes } from "./duel";
import { ArenaState, syncState } from "./state";

/**
 * The Colyseus room of one duel: it checks the player's token, seats the two players, checks every
 * message with zod and hands it to the duel, copies the duel's public state into the schema, and
 * keeps the finished match. The rules live in the engine; the state machine and the clocks in
 * `Duel`.
 */

export const ARENA_ROOM = "arena";

/** Join options: the player's token (from the entry screen) and the class for this match. */
export const joinOptionsSchema = z.object({
  token: z.string().min(16).max(128),
  classId: classIdSchema,
});

export interface ArenaRoomSettings {
  readonly interpreter: SpellInterpreter;
  readonly store: Store;
  readonly times?: RoomTimes;
  /** The hourly interpretation limit, shared with the API. */
  readonly interpretations?: RateLimiter;
}

interface Seated {
  readonly player: PlayerId;
  readonly account: Player;
  readonly classId: ClassId;
}

interface Auth {
  readonly account: Player;
  readonly classId: ClassId;
}

type ArenaClient = Client<{ userData: Seated; auth: Auth }>;

function asMatchSpell(spell: MatchSpell): MatchSpell {
  const { id, name, form, element, effects, visual, seed } = spell;
  return { id, name, form, element, effects, visual, seed };
}

export function createArenaRoom(settings: ArenaRoomSettings) {
  const { store } = settings;
  const times = settings.times ?? ROOM_TIMES;
  /** The codes of the open rooms: a new room never takes one in use. */
  const codes = new Set<string>();
  const track = (kind: string, data: Record<string, unknown>) => {
    store.track(kind, data).catch((error: unknown) => console.error("telemetry", error));
  };

  return class ArenaRoom extends Room<{ state: ArenaState; client: ArenaClient }> {
    override maxClients = 2;
    override state = new ArenaState();
    duel!: Duel;
    private readonly accounts: Partial<Record<PlayerId, string>> = {};
    private readonly sessions: Partial<Record<PlayerId, string>> = {};

    private readonly messageLimit = createRateLimiter(MESSAGES_PER_WINDOW, MESSAGE_WINDOW_MS);

    override onCreate(): void {
      // The room's id is its code: 5 letters to share (docs/DESIGN.md, "Camere private").
      this.roomId = createRoomCode((code) => codes.has(code));
      codes.add(this.roomId);
      void this.setPrivate(true);
      this.duel = new Duel({
        seed: this.roomId,
        interpreter: settings.interpreter,
        times,
        allowInterpretation: (player) =>
          settings.interpretations?.take(this.accounts[player] ?? player) ?? true,
        cache: {
          get: (key) => store.cachedChoice(key),
          put: (key, classId, interpreter, choice) =>
            store.cacheChoice(key, classId, interpreter, choice),
        },
        track,
        clock: {
          setTimeout: (callback, ms) => this.clock.setTimeout(callback, ms),
          now: () => Date.now(),
        },
        output: {
          send: (player, type, payload) => this.clientOf(player)?.send(type, payload),
          broadcast: (type, payload) => this.broadcast(type, payload),
          changed: () => syncState(this.state, this.duel.publicState(), this.sessions),
          finished: (record, result) => {
            store
              .saveMatch({
                id: this.roomId,
                players: { p1: this.accounts.p1 ?? null, p2: this.accounts.p2 ?? null },
                record,
                result,
              })
              .catch((error: unknown) => console.error("save match", error));
            track("match", { turns: result.turn, reason: result.reason, winner: result.winner });
          },
        },
      });

      this.onMessage("prepare", (client, message) => {
        if (!this.accept(client)) return;
        const parsed = prepareMessageSchema.safeParse(message);
        const seated = client.userData;
        if (!parsed.success || !seated) return;
        void this.prepare(seated, parsed.data.spellIds);
      });
      for (const kind of ["preview", "commit"] as const) {
        this.onMessage(`incant.${kind}`, (client, message) => {
          if (!this.accept(client)) return;
          const parsed = incantMessageSchema.safeParse(message);
          const player = this.playerOf(client);
          if (parsed.success && player) void this.duel.incant(player, kind, parsed.data.text);
        });
      }
      this.onMessage("choose", (client, message) => {
        if (!this.accept(client)) return;
        const parsed = chooseMessageSchema.safeParse(message);
        const player = this.playerOf(client);
        if (parsed.success && player) this.duel.choose(player, parsed.data);
      });
    }

    /** Only a known player enters: the token comes from the entry screen. */
    override async onAuth(_client: ArenaClient, options: unknown): Promise<Auth> {
      const parsed = joinOptionsSchema.safeParse(options);
      if (!parsed.success) throw new Error("invalid_join_options");
      const account = await store.playerByToken(parsed.data.token);
      if (!account) throw new Error("unknown_player");
      return { account, classId: parsed.data.classId };
    }

    override onJoin(client: ArenaClient, _options: unknown, auth: Auth): void {
      const player = this.duel.join({ name: auth.account.name, classId: auth.classId });
      if (!player) throw new Error("room_full");
      this.accounts[player] = auth.account.id;
      this.sessions[player] = client.sessionId;
      syncState(this.state, this.duel.publicState(), this.sessions);
      client.userData = { player, account: auth.account, classId: auth.classId };
      client.send("seat", { player });
      if (this.duel.phase !== "waiting") void this.lock();
    }

    /** A dropped connection: the seat waits (docs/DESIGN.md, "Reconectare"); turns pass meanwhile. */
    override onDrop(client: ArenaClient): void {
      const player = this.playerOf(client);
      if (!player) return;
      this.duel.disconnected(player);
      // Not back in time: the promise rejects and Colyseus calls onLeave.
      Promise.resolve(this.allowReconnection(client, times.reconnectMs / 1000)).catch(
        () => undefined,
      );
    }

    override onReconnect(client: ArenaClient): void {
      const player = this.playerOf(client);
      if (player) this.duel.reconnected(player);
    }

    /** Gone for good: before the match the seat frees up; during it, the player forfeits. */
    override onLeave(client: ArenaClient): void {
      const player = this.playerOf(client);
      if (player) this.duel.abandon(player);
    }

    override onDispose(): void {
      codes.delete(this.roomId);
      this.duel.dispose();
    }

    /** Too many messages from one client in a short time: the extra ones are ignored. */
    private accept(client: ArenaClient): boolean {
      return this.messageLimit.take(client.sessionId);
    }

    /** A thrown error in a message or a timer must not take the server down. */
    override onUncaughtException(error: Error, method: string): void {
      console.error(`arena room ${this.roomId}: ${method}`, error);
    }

    /** The chosen spells, from the player's own Grimoire for the class; unknown ids are refused. */
    private async prepare(seated: Seated, spellIds: readonly string[]): Promise<void> {
      if (new Set(spellIds).size !== spellIds.length) return;
      const grimoire = await store.grimoire(seated.account.id, seated.classId);
      const spells = spellIds.map((id) => grimoire.find((spell) => spell.id === id));
      if (spells.some((spell) => !spell)) return;
      this.duel.prepare(seated.player, (spells as MatchSpell[]).map(asMatchSpell));
    }

    private playerOf(client: ArenaClient): PlayerId | null {
      const parsed = playerIdSchema.safeParse(client.userData?.player);
      return parsed.success ? parsed.data : null;
    }

    private clientOf(player: PlayerId): ArenaClient | undefined {
      return this.clients.find((client) => client.userData?.player === player);
    }
  };
}
