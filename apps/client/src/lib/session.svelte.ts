import { CLASS_IDS, type ClassId } from "@arena/runes";
import { ApiError, api, type Player } from "./api";

/**
 * Who plays (docs/screens/01-intrare.md, 02-clasa.md): the anonymous player's token lives in
 * localStorage, so a returning player skips the entry; the chosen class is kept the same way.
 * The room code of an invitation waits in sessionStorage while a new player goes through the
 * entry and the class.
 */

const TOKEN_KEY = "arena.token";
const CLASS_KEY = "arena.class";
const INVITE_KEY = "arena.invite";
const GREETED_KEY = "arena.greeted";

function savedClass(): ClassId | null {
  const saved = localStorage.getItem(CLASS_KEY);
  return (CLASS_IDS as readonly string[]).includes(saved ?? "") ? (saved as ClassId) : null;
}

class Session {
  player = $state<Player | null>(null);
  token = $state<string | null>(localStorage.getItem(TOKEN_KEY));
  classId = $state<ClassId | null>(savedClass());
  /** The saved token was checked with the server (whatever the answer). */
  ready = $state(false);
  /** The player came back with a saved token, instead of entering a name now. */
  returning = $state(false);
  /** The room code of the invitation link, kept until the player can join. */
  invite = $state<string | null>(sessionStorage.getItem(INVITE_KEY));

  /** The player behind the saved token, if the server still knows it. */
  async restore(): Promise<Player | null> {
    try {
      if (!this.token) return null;
      this.player = await api.me(this.token);
      this.returning = true;
      return this.player;
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) this.forget();
      return null;
    } finally {
      this.ready = true;
    }
  }

  async enter(name: string): Promise<Player> {
    const { token, ...player } = await api.enter(name);
    localStorage.setItem(TOKEN_KEY, token);
    this.token = token;
    this.player = player;
    this.returning = false;
    return player;
  }

  chooseClass(classId: ClassId): void {
    localStorage.setItem(CLASS_KEY, classId);
    this.classId = classId;
  }

  /** "Alt nume": a new player next time. */
  forget(): void {
    localStorage.removeItem(TOKEN_KEY);
    this.token = null;
    this.player = null;
    this.returning = false;
  }

  keepInvite(code: string): void {
    sessionStorage.setItem(INVITE_KEY, code);
    this.invite = code;
  }

  clearInvite(): void {
    sessionStorage.removeItem(INVITE_KEY);
    this.invite = null;
  }

  /** „Bine ai revenit”: once a session (docs/screens/03-lobby.md, "Revenire cu token"). */
  greetOnce(): boolean {
    if (!this.returning || sessionStorage.getItem(GREETED_KEY)) return false;
    sessionStorage.setItem(GREETED_KEY, "1");
    return true;
  }
}

export const session = new Session();
