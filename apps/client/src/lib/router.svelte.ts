import { type Route, routeFrom } from "./routes";

/** The current screen, kept in sync with the address bar's hash. */
class Router {
  current = $state<Route>(routeFrom(window.location.hash));

  constructor() {
    window.addEventListener("hashchange", () => {
      this.current = routeFrom(window.location.hash);
    });
  }

  go(route: Route): void {
    window.location.hash = `#/${route}`;
  }
}

export const router = new Router();
