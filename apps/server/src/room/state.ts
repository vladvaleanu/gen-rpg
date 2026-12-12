import { type SchemaType, schema, t } from "@colyseus/schema";
import type { PublicDuel } from "./duel";

/**
 * The public state of a room, synced to both clients by Colyseus (docs/DESIGN.md, "Multiplayer"
 * → "Reguli"): phase, turn, and for each fighter HP, mana, favor, statuses, status and clock.
 * Never the choice, the text or the improvisation: those stay in the duel and in private
 * messages.
 */

export const FighterState = schema(
  {
    player: t.string().default(""),
    name: t.string().default(""),
    classId: t.string().default(""),
    hp: t.number().default(0),
    maxHp: t.number().default(0),
    mana: t.number().default(0),
    favor: t.number().default(0),
    shield: t.number().default(0),
    iceShield: t.boolean().default(false),
    burn: t.number().default(0),
    pool: t.number().default(0),
    slowed: t.boolean().default(false),
    pulse: t.boolean().default(false),
    pulseDamage: t.number().default(0),
    status: t.string().default("idle"),
    prepared: t.boolean().default(false),
    deadline: t.number().default(0),
    connected: t.boolean().default(true),
    reconnectDeadline: t.number().default(0),
    /** The Colyseus session playing this fighter: a client finds its own seat by it. */
    sessionId: t.string().default(""),
  },
  "FighterState",
);
export type FighterState = SchemaType<typeof FighterState>;

export const ArenaState = schema(
  {
    phase: t.string().default("waiting"),
    turn: t.number().default(0),
    /** Fighters by player id ("p1", "p2"). */
    fighters: t.map(FighterState),
  },
  "ArenaState",
);
export type ArenaState = SchemaType<typeof ArenaState>;

/** Copies the duel's public state into the schema; Colyseus sends only what changed. */
export function syncState(
  state: ArenaState,
  view: PublicDuel,
  sessions: Readonly<Partial<Record<string, string>>> = {},
): void {
  state.phase = view.phase;
  state.turn = view.turn;
  for (const [player, fighter] of Object.entries(view.fighters)) {
    if (!fighter) continue;
    let target = state.fighters.get(player);
    if (!target) {
      target = new FighterState();
      target.player = player;
      state.fighters.set(player, target);
    }
    target.name = fighter.name;
    target.classId = fighter.classId;
    target.hp = fighter.hp;
    target.maxHp = fighter.maxHp;
    target.mana = fighter.mana;
    target.favor = fighter.favor;
    target.shield = fighter.shield;
    target.iceShield = fighter.iceShield;
    target.burn = fighter.burn;
    target.pool = fighter.pool;
    target.slowed = fighter.slowed;
    target.pulse = fighter.pulse;
    target.pulseDamage = fighter.pulseDamage;
    target.status = fighter.status;
    target.prepared = fighter.prepared;
    target.deadline = fighter.deadline;
    target.connected = fighter.connected;
    target.reconnectDeadline = fighter.reconnectDeadline;
    target.sessionId = sessions[player] ?? "";
  }
  for (const player of [...state.fighters.keys()]) {
    if (!(player in view.fighters)) state.fighters.delete(player);
  }
}
