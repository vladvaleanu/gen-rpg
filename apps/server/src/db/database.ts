import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import { drizzle, type SqliteRemoteDatabase } from "drizzle-orm/sqlite-proxy";
import { migrate } from "drizzle-orm/sqlite-proxy/migrator";
import { schema } from "./schema";

/**
 * SQLite through Node's own `node:sqlite` (no native module to build), with Drizzle on top via
 * its proxy driver (docs/decisions/0011). One file on the Railway volume; `:memory:` in tests.
 */

export type Database = SqliteRemoteDatabase<typeof schema>;

export interface OpenDatabase {
  readonly db: Database;
  close(): void;
}

const MIGRATIONS = fileURLToPath(new URL("../../drizzle", import.meta.url));

/** Where the database lives: the Railway volume when there is one, else DATABASE_PATH. */
export function databasePath(env: Readonly<Record<string, string | undefined>>): string {
  const volume = env.RAILWAY_VOLUME_MOUNT_PATH;
  if (volume) return `${volume.replace(/\/$/, "")}/arena.sqlite`;
  return env.DATABASE_PATH || "./data/arena.sqlite";
}

export async function openDatabase(path: string): Promise<OpenDatabase> {
  if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });
  const sqlite = new DatabaseSync(path);
  sqlite.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");

  const db = drizzle(
    async (sql, params, method) => {
      const statement = sqlite.prepare(sql);
      if (method === "run") {
        statement.run(...params);
        return { rows: [] };
      }
      statement.setReturnArrays(true);
      if (method === "get") {
        const row = statement.get(...params);
        return { rows: (row as unknown[] | undefined) ?? [] };
      }
      return { rows: statement.all(...params) as unknown[] };
    },
    { schema },
  );

  await migrate(
    db,
    async (queries) => {
      sqlite.exec("BEGIN");
      try {
        for (const query of queries) sqlite.exec(query);
        sqlite.exec("COMMIT");
      } catch (error) {
        sqlite.exec("ROLLBACK");
        throw error;
      }
    },
    { migrationsFolder: MIGRATIONS },
  );

  return { db, close: () => sqlite.close() };
}
