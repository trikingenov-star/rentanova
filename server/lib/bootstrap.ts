import { sql } from "drizzle-orm";
import { db, pool, hasDatabase, zonesTable } from "../db/index.js";
import { SCHEMA_SQL } from "../db/migrations.js";
import { seedMarketData } from "../seedData.js";

// On a fresh database: create tables, then load the market data (zones,
// comparables, demo listings). Runs once per cold start; cheap afterwards.
export async function ensureSchema() {
  for (const stmt of SCHEMA_SQL) await pool.query(stmt);
}

let ready: Promise<void> | null = null;

export function ensureDatabase(): Promise<void> {
  if (!hasDatabase) return Promise.resolve();
  if (!ready) {
    ready = (async () => {
      await ensureSchema();
      const [{ count }] = (await db.select({ count: sql<number>`count(*)::int` }).from(zonesTable));
      if (count === 0) {
        console.log("[bootstrap] empty database → seeding market data");
        await seedMarketData();
      }
    })().catch(err => {
      ready = null; // retry on next request
      console.error("[bootstrap] failed:", err?.message ?? err);
    });
  }
  return ready;
}
