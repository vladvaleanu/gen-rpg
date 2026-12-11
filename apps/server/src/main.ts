import { createServer, type IncomingMessage } from "node:http";
import { fileURLToPath } from "node:url";
import { createApp } from "./app";
import { portFrom } from "./http";

const archiveRoot = fileURLToPath(new URL("../../../docs/design-archive/", import.meta.url));
const app = await createApp({ archiveRoot, env: process.env });

/** Request bodies are small JSON: a name, an incantation, a choice. */
const MAX_BODY_BYTES = 16 * 1024;

function readBody(request: IncomingMessage): Promise<string | null> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    request.on("data", (chunk: Buffer) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        resolve(null);
        request.destroy();
        return;
      }
      chunks.push(chunk);
    });
    request.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    request.on("error", reject);
  });
}

const server = createServer((request, response) => {
  const method = request.method ?? "GET";
  readBody(request)
    .then((body) => {
      if (body === null) {
        return {
          status: 413,
          headers: { "content-type": "application/json; charset=utf-8" },
          body: JSON.stringify({ error: "too_large" }),
        };
      }
      return app(method, request.url ?? "/", body);
    })
    .then(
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
