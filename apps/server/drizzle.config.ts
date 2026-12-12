import { defineConfig } from "drizzle-kit";

/** Generates the SQL migrations from src/db/schema.ts: `pnpm --filter @arena/server db:generate`. */
export default defineConfig({
  dialect: "sqlite",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
});
