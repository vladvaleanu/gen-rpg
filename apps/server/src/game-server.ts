import type { Server as HttpServer, IncomingMessage, ServerResponse } from "node:http";
import { createNodeMatchmakingMiddleware, matchMaker, Server } from "@colyseus/core";
import { setTransport } from "@colyseus/core/Transport";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { ARENA_ROOM, type ArenaRoomSettings, createArenaRoom } from "./room/arena-room";

/**
 * Colyseus on the server's own HTTP server, on the same port (docs/decisions/0010): the
 * matchmaking routes (`/matchmake/*`) run first, every other request goes on to the app's
 * handler, and the WebSocket transport takes the upgrades. `listen()` is not used: it would answer
 * every other path with 404.
 */
export async function attachGameServer(httpServer: HttpServer, settings: ArenaRoomSettings) {
  const matchmake = createNodeMatchmakingMiddleware();
  const transport = new WebSocketTransport({ server: httpServer });
  const gameServer = new Server({ transport, greet: false, gracefullyShutdown: false });
  gameServer.define(ARENA_ROOM, createArenaRoom(settings));
  setTransport(transport);
  await matchMaker.accept();

  return {
    /** Runs the matchmaking routes; calls `next` for every other request. */
    handle(request: IncomingMessage, response: ServerResponse, next: () => void): void {
      void matchmake(request, response, next);
    },
    async shutdown(): Promise<void> {
      await gameServer.gracefullyShutdown(false);
    },
  };
}
