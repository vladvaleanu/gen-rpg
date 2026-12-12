/**
 * Why creating or joining a room failed, from the matchmaker's answer (docs/screens/03-lobby.md,
 * "Stări"). The screen shows the hand-written text of each kind, never the server's words.
 *
 * - `unknownPlayer`: the saved token is no longer known (the room's `onAuth`): back to the entry.
 * - `notFound`: no room has this code. `full`: the room is locked or both seats are taken.
 * - `closed`: the room was disposed while you joined. `unreachable`: anything else, the network.
 */
export type RoomFailure = "unknownPlayer" | "notFound" | "full" | "closed" | "unreachable";

export function roomFailure(error: unknown): RoomFailure {
  const message = error instanceof Error ? error.message : String(error);
  if (/unknown_player/.test(message)) return "unknownPlayer";
  if (/room_full|is locked|already full/.test(message)) return "full";
  if (/has been disposed/.test(message)) return "closed";
  if (/not found/.test(message)) return "notFound";
  return "unreachable";
}
