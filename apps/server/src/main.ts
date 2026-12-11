import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import { createApp } from "./app";
import { portFrom } from "./http";

const archiveRoot = fileURLToPath(new URL("../../../docs/design-archive/", import.meta.url));
const app = await createApp({ archiveRoot, env: process.env });

const server = createServer((request, response) => {
  const method = request.method ?? "GET";
  app(method, request.url ?? "/").then(
    ({ status, headers, body }) => {
      response.writeHead(status, headers);
      response.end(method === "HEAD" ? undefined : body);
    },
    (error: unknown) => {
      console.error(error);
      response.writeHead(500, { "content-type": "application/json; charset=utf-8" });
      response.end(JSON.stringify({ error: "internal" }));
    },
  );
});

const port = portFrom(process.env);
// "::" accepts IPv4 and IPv6, which Railway's network needs.
server.listen(port, "::", () => {
  console.log(`arena-server listening on port ${port}`);
});

for (const signal of ["SIGTERM", "SIGINT"] as const) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
  });
}
