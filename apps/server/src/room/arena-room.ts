import { type PlayerId, playerIdSchema } from "@arena/engine";
import type { SpellInterpreter } from "@arena/interpreter";
import { chooseMessageSchema, incantMessageSchema, prepareMessageSchema } from "@arena/protocol";
import { classIdSchema } from "@arena/runes";
import { type Client, Room } from "@colyseus/core";
import { z } from "zod";
import { Duel, ROOM_TIMES, type RoomTimes } from "./duel";
import { ArenaState, syncState } from "./state";

/**
 * The Colyseus room of one duel: it seats the two players, checks every message with zod and
 * hands it to the duel, and copies the duel's public state into the schema. The rules live in the
 * engine; the state machine and the clocks live in `Duel`.
 */

export const ARENA_ROOM = "arena";

/** Join options: the name and class a player enters with. Accounts come with PR 5.2. */
export const joinOptionsSchema = z.object({
  name: z.string().trim().min(3).max(16),
  classId: classIdSchema,
});

export interface ArenaRoomSettings {
  readonly interpreter: SpellInterpreter;
  readonly times?: RoomTimes;
}

type ArenaClient = Client<{ userData: { player: PlayerId } }>;

export function createArenaRoom(settings: ArenaRoomSettings) {
  return class ArenaRoom extends Room<{ state: ArenaState; client: ArenaClient }> {
    override maxClients = 2;
    override state = new ArenaState();
    duel!: Duel;

    override onCreate(): void {
      this.duel = new Duel({
        seed: this.roomId,
        interpreter: settings.interpreter,
        times: settings.times ?? ROOM_TIMES,
        clock: {
          setTimeout: (callback, ms) => this.clock.setTimeout(callback, ms),
          now: () => Date.now(),
        },
        output: {
          send: (player, type, payload) => this.clientOf(player)?.send(type, payload),
          broadcast: (type, payload) => this.broadcast(type, payload),
          changed: () => syncState(this.state, this.duel.publicState()),
        },
      });

      this.onMessage("prepare", (client, message) => {
        const parsed = prepareMessageSchema.safeParse(message);
        const player = this.playerOf(client);
        if (parsed.success && player) this.duel.prepare(player, parsed.data.grimoire);
      });
      for (const kind of ["preview", "commit"] as const) {
        this.onMessage(`incant.${kind}`, (client, message) => {
          const parsed = incantMessageSchema.safeParse(message);
          const player = this.playerOf(client);
          if (parsed.success && player) void this.duel.incant(player, kind, parsed.data.text);
        });
      }
      this.onMessage("choose", (client, message) => {
        const parsed = chooseMessageSchema.safeParse(message);
        const player = this.playerOf(client);
        if (parsed.success && player) this.duel.choose(player, parsed.data);
      });
    }

    override onJoin(client: ArenaClient, options: unknown): void {
      const parsed = joinOptionsSchema.safeParse(options);
      if (!parsed.success) throw new Error("invalid_join_options");
      const player = this.duel.join(parsed.data);
      if (!player) throw new Error("room_full");
      client.userData = { player };
      if (this.duel.phase !== "waiting") void this.lock();
    }

    override onLeave(client: ArenaClient): void {
      const player = this.playerOf(client);
      if (player) this.duel.leave(player);
    }

    override onDispose(): void {
      this.duel.dispose();
    }

    /** A thrown error in a message or a timer must not take the server down. */
    override onUncaughtException(error: Error, method: string): void {
      console.error(`arena room ${this.roomId}: ${method}`, error);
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
