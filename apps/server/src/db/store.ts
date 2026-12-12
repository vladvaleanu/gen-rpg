import { createHash, randomBytes, randomUUID } from "node:crypto";
import type { MatchRecord, MatchResult, MatchSpell } from "@arena/engine";
import {
  type ClassId,
  catalog,
  defaultVisuals,
  type EffectId,
  type ElementId,
  type FormId,
} from "@arena/runes";
import { and, eq, sql } from "drizzle-orm";
import type { Database } from "./database";
import { grimoireSpells, interpretations, matches, players, telemetry } from "./schema";

/**
 * What the server keeps between matches and deploys: anonymous players, their Grimoire, the
 * interpretation cache, match logs and telemetry (docs/DESIGN.md, "Arhitectură și stack").
 */

export interface Player {
  readonly id: string;
  readonly name: string;
}

export interface GrimoireSpell extends MatchSpell {
  readonly classId: ClassId;
  /** The player's own words; null for a starter spell. */
  readonly incantation: string | null;
  readonly starter: boolean;
}

/**
 * The 3 starter spells of each class (docs/DESIGN.md, "Flow de ecrane": "Prima dată, Grimoarul are
 * 3 vrăji de start pe clasă"). Choices only; their numbers come from the catalog.
 */
const STARTERS: Readonly<Record<ClassId, readonly [string, FormId, readonly EffectId[]][]>> = {
  ashMage: [
    ["Sferă de lavă", "projectile", ["explosion"]],
    ["Lance de jar", "projectile", ["burn"]],
    ["Val de jar", "wave", ["pool"]],
  ],
  frostKnight: [
    ["Spin de gheață", "projectile", ["volley"]],
    ["Val de brumă", "wave", ["slow"]],
    ["Colț de brumă", "projectile", ["pierce"]],
  ],
};
const CLASS_ELEMENT: Readonly<Record<ClassId, ElementId>> = {
  ashMage: "fire",
  frostKnight: "frost",
};

export function starterSpells(classId: ClassId): MatchSpell[] {
  return STARTERS[classId].map(([name, form, effects], index) => {
    const runes = { form, element: CLASS_ELEMENT[classId], effects: [...effects] };
    return {
      id: `start-${classId}-${index + 1}`,
      name,
      ...runes,
      visual: defaultVisuals(runes),
      seed: `start-${classId}-${index + 1}`,
    };
  });
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export interface StoreOptions {
  readonly now?: () => number;
}

export function createStore(db: Database, options: StoreOptions = {}) {
  const now = options.now ?? Date.now;

  type SpellRow = typeof grimoireSpells.$inferSelect;
  const toSpell = (row: SpellRow): GrimoireSpell => ({
    id: row.id,
    classId: row.classId as ClassId,
    name: row.name,
    form: row.form as FormId,
    element: row.element as ElementId,
    effects: row.effects,
    visual: row.visual,
    seed: row.seed,
    incantation: row.incantation,
    starter: row.starter,
  });

  return {
    /** A new anonymous player; the token goes to the client and is never stored as is. */
    async createPlayer(name: string): Promise<{ player: Player; token: string }> {
      const token = randomBytes(32).toString("base64url");
      const player = { id: randomUUID(), name };
      const time = now();
      await db
        .insert(players)
        .values({ ...player, tokenHash: hashToken(token), createdAt: time, lastSeenAt: time });
      return { player, token };
    },

    async playerByToken(token: string): Promise<Player | null> {
      const rows = await db
        .select({ id: players.id, name: players.name })
        .from(players)
        .where(eq(players.tokenHash, hashToken(token)));
      const player = rows[0];
      if (!player) return null;
      await db.update(players).set({ lastSeenAt: now() }).where(eq(players.id, player.id));
      return player;
    },

    /** The player's Grimoire for a class; the first time, the starter spells. */
    async grimoire(playerId: string, classId: ClassId): Promise<GrimoireSpell[]> {
      const where = and(eq(grimoireSpells.playerId, playerId), eq(grimoireSpells.classId, classId));
      let rows = await db.select().from(grimoireSpells).where(where).orderBy(sql`rowid`);
      if (rows.length === 0) {
        const time = now();
        await db
          .insert(grimoireSpells)
          .values(
            starterSpells(classId).map((spell) => ({
              ...spell,
              id: `${playerId}:${spell.id}`,
              playerId,
              classId,
              incantation: null,
              starter: true,
              createdAt: time,
            })),
          )
          // Two requests may arrive together for a new player: the starter spells go in once.
          .onConflictDoNothing();
        rows = await db.select().from(grimoireSpells).where(where).orderBy(sql`rowid`);
      }
      return rows.map(toSpell);
    },

    async saveSpell(
      playerId: string,
      classId: ClassId,
      spell: Omit<MatchSpell, "id">,
      incantation: string,
    ): Promise<GrimoireSpell> {
      const id = randomUUID();
      await db.insert(grimoireSpells).values({
        ...spell,
        id,
        playerId,
        classId,
        incantation,
        starter: false,
        createdAt: now(),
      });
      return { ...spell, id, classId, incantation, starter: false };
    },

    async removeSpell(playerId: string, spellId: string): Promise<boolean> {
      const where = and(eq(grimoireSpells.playerId, playerId), eq(grimoireSpells.id, spellId));
      const found = await db.select({ id: grimoireSpells.id }).from(grimoireSpells).where(where);
      if (found.length === 0) return false;
      await db.delete(grimoireSpells).where(where);
      return true;
    },

    /** The interpreter's saved answer for an incantation hash, if any. */
    async cachedChoice(key: string): Promise<unknown> {
      const rows = await db
        .select({ choice: interpretations.choice })
        .from(interpretations)
        .where(eq(interpretations.key, key));
      const row = rows[0];
      if (!row) return undefined;
      await db
        .update(interpretations)
        .set({ hits: sql`${interpretations.hits} + 1`, lastUsedAt: now() })
        .where(eq(interpretations.key, key));
      return row.choice;
    },

    async cacheChoice(
      key: string,
      classId: ClassId,
      interpreter: string,
      choice: unknown,
    ): Promise<void> {
      const time = now();
      await db
        .insert(interpretations)
        .values({
          key,
          classId,
          interpreter,
          choice,
          lexiconVersion: catalog.lexiconVersion,
          createdAt: time,
          lastUsedAt: time,
        })
        .onConflictDoNothing();
    },

    async saveMatch(match: {
      id: string;
      players: { p1: string | null; p2: string | null };
      record: MatchRecord;
      result: MatchResult;
    }): Promise<void> {
      await db
        .insert(matches)
        .values({
          id: match.id,
          p1PlayerId: match.players.p1,
          p2PlayerId: match.players.p2,
          record: match.record,
          result: match.result,
          lexiconVersion: catalog.lexiconVersion,
          balanceVersion: catalog.balanceVersion,
          finishedAt: now(),
        })
        .onConflictDoNothing();
    },

    async match(id: string): Promise<{ record: MatchRecord; result: MatchResult } | null> {
      const rows = await db
        .select({ record: matches.record, result: matches.result })
        .from(matches)
        .where(eq(matches.id, id));
      return rows[0] ?? null;
    },

    async track(kind: string, data: Record<string, unknown>): Promise<void> {
      await db.insert(telemetry).values({ at: now(), kind, data });
    },

    async telemetry(kind: string): Promise<Record<string, unknown>[]> {
      const rows = await db
        .select({ data: telemetry.data })
        .from(telemetry)
        .where(eq(telemetry.kind, kind));
      return rows.map((row) => row.data);
    },
  };
}

export type Store = ReturnType<typeof createStore>;
