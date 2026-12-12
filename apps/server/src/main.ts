import { fileURLToPath } from "node:url";
import { MockInterpreter } from "@arena/interpreter";
import { portFrom } from "./http";
import { startServer } from "./server";

const archiveRoot = fileURLToPath(new URL("../../../docs/design-archive/", import.meta.url));

// The language model comes with PR 4.3; until then every room reads incantations with the mock.
const server = await startServer({
  port: portFrom(process.env),
  archiveRoot,
  env: process.env,
  interpreter: new MockInterpreter(),
});
console.log(`arena-server listening on port ${server.port}`);

for (const signal of ["SIGTERM", "SIGINT"] as const) {
  process.on(signal, () => {
    server.close().then(
      () => process.exit(0),
      () => process.exit(1),
    );
  });
}
