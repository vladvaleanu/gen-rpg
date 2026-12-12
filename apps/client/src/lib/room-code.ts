/**
 * Room codes as the player types or pastes them (docs/design-system/components.md, "RoomCode"):
 * 5 letters, A–Z without O and I. The server draws codes from the same alphabet
 * (apps/server/src/limits.ts); the client cannot import it, so it is repeated here.
 */
export const ROOM_CODE_LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
export const ROOM_CODE_LENGTH = 5;

const isCodeLetter = (letter: string) => ROOM_CODE_LETTERS.includes(letter);

/** Lower case becomes upper case; any other character is ignored; at most 5 letters. */
export function filterRoomCode(text: string): string {
  return [...text.toUpperCase()].filter(isCodeLetter).join("").slice(0, ROOM_CODE_LENGTH);
}

/**
 * A pasted link or code: the last 5-letter word made only of the alphabet
 * (`…/#/lupta/KVRTM` → `KVRTM`), otherwise the filtered text.
 */
export function extractRoomCode(text: string): string {
  const words = text.toUpperCase().split(/[^A-Z]+/);
  for (let i = words.length - 1; i >= 0; i--) {
    const word = words[i] ?? "";
    if (word.length === ROOM_CODE_LENGTH && [...word].every(isCodeLetter)) return word;
  }
  return filterRoomCode(text);
}

/** „K V R T M”: the letters one by one, for screen readers. */
export function spokenRoomCode(code: string): string {
  return [...code].join(" ");
}
