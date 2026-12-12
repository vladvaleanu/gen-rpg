/**
 * Where the game server is: the same origin in production (the server serves the client,
 * docs/decisions/0012); port 2567 on this machine while Vite serves the client in development.
 */
export function serverUrl(location: Pick<Location, "origin" | "hostname">, dev: boolean): string {
  return dev ? `http://${location.hostname}:2567` : location.origin;
}
