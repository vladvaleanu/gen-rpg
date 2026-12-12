import type { Route, RouteTarget } from "./routes";

/**
 * Where the player may be (docs/screens/README.md, "Fluxul"): a screen that needs a player, a
 * class or a room sends the player back to the step that is missing; inside a room the room's
 * phase decides the screen. Pure: App applies the answer.
 */

export interface FlowState {
  readonly at: RouteTarget;
  readonly hasPlayer: boolean;
  readonly hasClass: boolean;
  /** The room's phase, or null without a room. */
  readonly phase: string | null;
  /** `match.finished` arrived (the result stays even after the room closes). */
  readonly finished: boolean;
}

export interface Redirect {
  readonly to: RouteTarget;
  /** The invitation's code, kept while the player goes through the entry and the class. */
  readonly invite?: string;
}

/** The screen of each room phase (docs/screens/README.md, "Stările camerei și ecranele"). */
export function screenOfPhase(phase: string): Route {
  switch (phase) {
    case "waiting":
      return "lobby";
    case "preparing":
      return "pregatire";
    case "finished":
      return "rezultat";
    default:
      return "lupta";
  }
}

const IN_ROOM: readonly Route[] = ["pregatire", "lupta", "rezultat"];
/** Screens outside a room that need a player and a class: the lobby and the Grimoire. */
const NEEDS_CLASS: readonly Route[] = ["lobby", "grimoar"];

/** The redirect the flow asks for, or null when the player may stay. */
export function redirectFor(state: FlowState): Redirect | null {
  const { at, hasPlayer, hasClass, phase, finished } = state;
  if (at.route === "ui-lab" || at.route === "scena-lab") return null;

  if (finished || phase !== null) {
    const screen = finished ? "rezultat" : screenOfPhase(phase ?? "");
    // A finished match waits for `match.finished` before it shows the result.
    if (screen === "rezultat" && !finished) return null;
    return at.route === screen ? null : { to: { route: screen } };
  }

  if (IN_ROOM.includes(at.route)) return { to: { route: "lobby" } };
  const invite = at.route === "lobby" ? at.param : undefined;
  const keep = invite === undefined ? {} : { invite };
  if ((at.route === "clasa" || NEEDS_CLASS.includes(at.route)) && !hasPlayer) {
    return { to: { route: "intrare" }, ...keep };
  }
  if (NEEDS_CLASS.includes(at.route) && !hasClass) return { to: { route: "clasa" }, ...keep };
  return null;
}

/** After the entry or the class, the next step: the class first, then the lobby (with the invitation). */
export function nextStep(hasClass: boolean, invite: string | null): RouteTarget {
  if (!hasClass) return { route: "clasa" };
  return invite ? { route: "lobby", param: invite } : { route: "lobby" };
}
