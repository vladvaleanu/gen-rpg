import type { ClassId } from "@arena/runes";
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

/** An answer the server refused, with its HTTP status (400 bad name, 401 unknown token, …). */
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number) {
    super(`api ${status}`);
    this.status = status;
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
  if (!response.ok) throw new ApiError(response.status);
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
  removeSpell: (token: string, id: string) =>
    call<void>(`/api/grimoar/${encodeURIComponent(id)}`, { method: "DELETE", token }),
};
