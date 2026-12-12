import { fileURLToPath } from "node:url";
import { MockInterpreter } from "@arena/interpreter";
import { databasePath, openDatabase } from "./db/database";
import { createStore } from "./db/store";
import { portFrom } from "./http";
import { startServer } from "./server";

const archiveRoot = fileURLToPath(new URL("../../../docs/design-archive/", import.meta.url));
const clientRoot = fileURLToPath(new URL("../../client/dist", import.meta.url));

const path = databasePath(process.env);
const database = await openDatabase(path);
console.log(`database at ${path}`);

// The language model comes with PR 4.3; until then every room reads incantations with the mock.
const server = await startServer({
  port: portFrom(process.env),
  archiveRoot,
  clientRoot,
  env: process.env,
  interpreter: new MockInterpreter(),
  store: createStore(database.db),
});
console.log(`arena-server listening on port ${server.port}`);

for (const signal of ["SIGTERM", "SIGINT"] as const) {
  process.on(signal, () => {
    server.close().then(
      () => {
        database.close();
        process.exit(0);
      },
      () => process.exit(1),
    );
  });
}
