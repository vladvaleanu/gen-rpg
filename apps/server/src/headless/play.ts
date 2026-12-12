import type { ClassId } from "@arena/runes";
import { Client, type Room } from "@colyseus/sdk";
import { ArenaState } from "../room/state";

/**
 * Two players without an interface play a whole match against a running server (PR 5.4): they
 * enter through the API, meet in a room by its code, prepare from their Grimoire and, every turn,
 * write an incantation and cast it from the improvisation slot, or pass when they cannot. The
 * same code runs in CI (against a local server) and against Railway (`pnpm headless`).
 */

/** What each class writes, turn after turn. */
const INCANTATIONS: Readonly<Record<ClassId, readonly string[]>> = {
  ashMage: ["Lance de foc care explodează", "Minge de foc", "Lance de foc care îl aprinde"],
  frostKnight: [
    "Ploaie de cioburi de gheață",
    "Lance de gheață",
    "Val de brumă care îl încetinește",
  ],
};

export interface HeadlessOptions {
  /** The server's base address, e.g. http://localhost:2567 or https://arena-de-cenusa.up.railway.app */
  readonly url: string;
  /** Upper bound for the whole match, in ms. */
  readonly timeoutMs?: number;
}

export interface SeatReport {
  readonly name: string;
  readonly classId: ClassId;
  readonly improvisations: number;
  readonly passes: number;
}

export interface HeadlessReport {
  readonly roomCode: string;
  readonly result: { winner: string | null; reason: string; turn: number };
  readonly turnsResolved: number;
  readonly seats: readonly [SeatReport, SeatReport];
}

type ArenaRoom = Room<ArenaState>;

async function api<T>(url: string, path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${url}${path}`, init);
  if (!response.ok) throw new Error(`${init.method ?? "GET"} ${path}: ${response.status}`);
  return (await response.json()) as T;
}

/** One headless player: it acts whenever the room waits for its choice, until the match ends. */
function drive(room: ArenaRoom, classId: ClassId, player: "p1" | "p2", spellIds: string[]) {
  const report = { improvisations: 0, passes: 0 };
  let preparedSent = false;
  let actedTurn = 0;
  let turnsResolved = 0;

  const finished = new Promise<HeadlessReport["result"]>((resolve) => {
    room.onMessage("match.finished", (message: { result: HeadlessReport["result"] }) =>
      resolve(message.result),
    );
  });
  room.onMessage("turn.resolved", () => {
    turnsResolved += 1;
  });
  room.onMessage("opponent.status", () => undefined);
  // The slots and cooldowns are for a HUD; this player always improvises or passes.
  room.onMessage("loadout", () => undefined);
  room.onMessage("choice.refused", () => {
    // Not enough mana or a slot on cooldown: pass this turn.
    report.passes += 1;
    room.send("choose", { kind: "pass" });
  });
  room.onMessage("incant.result", (message: { kind: string; status: string }) => {
    if (message.kind !== "commit") return;
    if (message.status === "ok") {
      report.improvisations += 1;
      room.send("choose", { kind: "cast", slot: "improvisation" });
    } else {
      report.passes += 1;
      room.send("choose", { kind: "pass" });
    }
  });

  const act = (state: ArenaState) => {
    if (state.phase === "preparing" && !preparedSent) {
      preparedSent = true;
      room.send("prepare", { spellIds: spellIds.slice(0, 3) });
    }
    const me = state.fighters.get(player);
    if (state.phase === "choosing" && state.turn > actedTurn && me?.status === "idle") {
      actedTurn = state.turn;
      const texts = INCANTATIONS[classId];
      room.send("incant.commit", { text: texts[(state.turn - 1) % texts.length] as string });
    }
  };
  room.onStateChange((state) => act(state));
  if (room.state) act(room.state);

  return { finished, report, turnsResolved: () => turnsResolved };
}

export async function playHeadlessMatch(options: HeadlessOptions): Promise<HeadlessReport> {
  const { url } = options;
  const ws = url.replace(/^http/, "ws");
  const seats = [
    { name: "Proba Mag", classId: "ashMage" as ClassId, player: "p1" as const },
    { name: "Proba Cavaler", classId: "frostKnight" as ClassId, player: "p2" as const },
  ];

  const entered = await Promise.all(
    seats.map(async (seat) => {
      const { token } = await api<{ token: string }>(url, "/api/jucatori", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: seat.name }),
      });
      const { spells } = await api<{ spells: { id: string }[] }>(
        url,
        `/api/grimoar?clasa=${seat.classId}`,
        {
          headers: { authorization: `Bearer ${token}` },
        },
      );
      return { ...seat, token, spellIds: spells.map((spell) => spell.id) };
    }),
  );
  const [first, second] = entered as [(typeof entered)[number], (typeof entered)[number]];

  const host = (await new Client(ws).create(
    "arena",
    { token: first.token, classId: first.classId },
    ArenaState,
  )) as unknown as ArenaRoom;
  const guest = (await new Client(ws).joinById(
    host.roomId,
    { token: second.token, classId: second.classId },
    ArenaState,
  )) as unknown as ArenaRoom;
  for (const room of [host, guest]) {
    const reconnection = (room as unknown as { reconnection?: { enabled: boolean } }).reconnection;
    if (reconnection) reconnection.enabled = false;
  }

  const a = drive(host, first.classId, "p1", first.spellIds);
  const b = drive(guest, second.classId, "p2", second.spellIds);
  const timeoutMs = options.timeoutMs ?? 5 * 60 * 1000;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`the match did not end in ${timeoutMs} ms`)),
      timeoutMs,
    );
  });
  try {
    const [result] = await Promise.race([Promise.all([a.finished, b.finished]), timeout]);
    return {
      roomCode: host.roomId,
      result,
      turnsResolved: a.turnsResolved(),
      seats: [
        { name: first.name, classId: first.classId, ...a.report },
        { name: second.name, classId: second.classId, ...b.report },
      ],
    };
  } finally {
    clearTimeout(timer);
    await Promise.allSettled([host.leave(), guest.leave()]);
  }
}
