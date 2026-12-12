import { hashOf, type Route, routeFrom } from "./routes";

/** The current screen and its argument, kept in sync with the address bar's hash. */
class Router {
  current = $state<Route>(routeFrom(window.location.hash).route);
  /** The screen's argument: the room code of `#/lobby/KVRTM`. */
  param = $state<string | undefined>(routeFrom(window.location.hash).param);

  constructor() {
    window.addEventListener("hashchange", () => this.read());
  }

  /** A step the player takes: the back button returns here. */
  go(route: Route, param?: string): void {
    window.location.hash = hashOf(route, param);
  }

  /** A step the flow takes for the player (a redirect, a phase change): no history entry. */
  replace(route: Route, param?: string): void {
    window.history.replaceState(window.history.state, "", hashOf(route, param));
    this.read();
  }

  private read(): void {
    const target = routeFrom(window.location.hash);
    this.current = target.route;
    this.param = target.param;
  }
}

export const router = new Router();
