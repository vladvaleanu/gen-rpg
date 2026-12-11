import { createServer } from "node:http";
import { handleRequest, portFrom } from "./http";

const server = createServer((request, response) => {
  const { status, body } = handleRequest(request.method ?? "GET", request.url ?? "/", process.env);
  response.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  response.end(request.method === "HEAD" ? undefined : JSON.stringify(body));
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
