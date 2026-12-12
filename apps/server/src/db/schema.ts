import type { MatchRecord, MatchResult } from "@arena/engine";
import type { EffectId, VisualLayers } from "@arena/runes";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

/**
 * The database (docs/DESIGN.md, "Arhitectură și stack"; docs/decisions/0011): anonymous players,
 * the Grimoire, the interpretation cache, match logs and telemetry. Spells and interpretations
 * keep choices (runes, priorities, words, name, seed), never numbers: those come from the catalog.
 * Times are milliseconds since the epoch.
 */

export const players = sqliteTable("players", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  /** SHA-256 of the token the client keeps; the token itself is never stored. */
  tokenHash: text("token_hash").notNull().unique(),
  createdAt: integer("created_at").notNull(),
  lastSeenAt: integer("last_seen_at").notNull(),
});

export const grimoireSpells = sqliteTable(
  "grimoire_spells",
  {
    id: text("id").primaryKey(),
    playerId: text("player_id")
      .notNull()
      .references(() => players.id, { onDelete: "cascade" }),
    classId: text("class_id").notNull(),
    name: text("name").notNull(),
    form: text("form").notNull(),
    element: text("element").notNull(),
    effects: text("effects", { mode: "json" }).$type<EffectId[]>().notNull(),
    visual: text("visual", { mode: "json" }).$type<VisualLayers>().notNull(),
    seed: text("seed").notNull(),
    /** The player's own words; only they see them. Null for the starter spells. */
    incantation: text("incantation"),
    starter: integer("starter", { mode: "boolean" }).notNull().default(false),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [index("grimoire_by_player").on(table.playerId, table.classId)],
);

export const interpretations = sqliteTable("interpretations", {
  /** The incantation hash: normalized text, class, lexicon version. */
  key: text("key").primaryKey(),
  classId: text("class_id").notNull(),
  lexiconVersion: integer("lexicon_version").notNull(),
  interpreter: text("interpreter").notNull(),
  /** The interpreter's raw answer; steps 5–7 run again on every use, with the current catalog. */
  choice: text("choice", { mode: "json" }).notNull(),
  createdAt: integer("created_at").notNull(),
  lastUsedAt: integer("last_used_at").notNull(),
  hits: integer("hits").notNull().default(0),
});

export const matches = sqliteTable("matches", {
  /** The room's id. */
  id: text("id").primaryKey(),
  p1PlayerId: text("p1_player_id"),
  p2PlayerId: text("p2_player_id"),
  /** Setup and inputs: replaying it gives the same match (docs/decisions/0007). */
  record: text("record", { mode: "json" }).$type<MatchRecord>().notNull(),
  result: text("result", { mode: "json" }).$type<MatchResult>().notNull(),
  lexiconVersion: integer("lexicon_version").notNull(),
  balanceVersion: integer("balance_version").notNull(),
  finishedAt: integer("finished_at").notNull(),
});

export const telemetry = sqliteTable(
  "telemetry",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    at: integer("at").notNull(),
    kind: text("kind").notNull(),
    data: text("data", { mode: "json" }).$type<Record<string, unknown>>().notNull(),
  },
  (table) => [index("telemetry_by_kind").on(table.kind, table.at)],
);

export const schema = { players, grimoireSpells, interpretations, matches, telemetry };
