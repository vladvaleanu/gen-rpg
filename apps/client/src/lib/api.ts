import type { ClassId, FinalSpell, RejectionCategory } from "@arena/runes";
import { SERVER_URL } from "./server";

/**
 * The players' API on the server (`/api`, docs/decisions/0011): entry, the player behind a token,
 * and the Grimoire per class. Every call carries the token as `Authorization: Bearer …`.
 */

export interface Player {
  readonly id: string;
  readonly name: string;
}

export interface GrimoireSpell {
  readonly id: string;
  readonly classId: ClassId;
  readonly name: string;
  readonly form: string;
  readonly element: string;
  readonly effects: readonly string[];
  readonly incantation: string | null;
  readonly starter: boolean;
}

/** What reading an incantation gave: the spell (and whether it is already kept) or why not. */
export type Reading =
  | { readonly status: "ok"; readonly spell: FinalSpell; readonly alreadySaved: string | null }
  | { readonly status: "rejected"; readonly category: RejectionCategory; readonly quote?: string }
  | { readonly status: "dissipated" }
  | { readonly status: "rateLimited" };

/** An answer the server refused, with its HTTP status (400 bad name, 401 unknown token, …). */
export class ApiError extends Error {
  readonly status: number;
  /** For 422, 429 and 503 on a reading: the reading the server gave. */
  readonly reading: Reading | null;

  constructor(status: number, reading: Reading | null = null) {
    super(`api ${status}`);
    this.status = status;
    this.reading = reading;
  }
}

async function call<T>(path: string, init: RequestInit & { token?: string } = {}): Promise<T> {
  const { token, ...request } = init;
  const response = await fetch(`${SERVER_URL}${path}`, {
    ...request,
    headers: {
      ...(request.body ? { "content-type": "application/json" } : {}),
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!response.ok) {
    const reading = [422, 429, 503].includes(response.status)
      ? ((await response.json().catch(() => null)) as Reading | null)
      : null;
    throw new ApiError(response.status, reading);
  }
  return response.status === 204 ? (undefined as T) : ((await response.json()) as T);
}

export const api = {
  enter: (name: string) =>
    call<Player & { token: string }>("/api/jucatori", {
      method: "POST",
      body: JSON.stringify({ name }),
    }),
  me: (token: string) => call<Player>("/api/jucatori/eu", { token }),
  grimoire: (token: string, classId: ClassId) =>
    call<{ spells: GrimoireSpell[] }>(`/api/grimoar?clasa=${classId}`, { token }).then(
      (r) => r.spells,
    ),
  /** Reads an incantation without keeping it. Rejections and limits come back as readings. */
  read: async (token: string, classId: ClassId, text: string): Promise<Reading> => {
    try {
      return await call<Reading>("/api/grimoar/descifrare", {
        method: "POST",
        token,
        body: JSON.stringify({ classId, text }),
      });
    } catch (error) {
      if (error instanceof ApiError && error.reading) return error.reading;
      throw error;
    }
  },
  /** Keeps the spell these words give (read again from the cache). */
  save: (token: string, classId: ClassId, text: string) =>
    call<{ spell: GrimoireSpell; card: FinalSpell }>("/api/grimoar", {
      method: "POST",
      token,
      body: JSON.stringify({ classId, text }),
    }),
  removeSpell: (token: string, id: string) =>
    call<void>(`/api/grimoar/${encodeURIComponent(id)}`, { method: "DELETE", token }),
};
