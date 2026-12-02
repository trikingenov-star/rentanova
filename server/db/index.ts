import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema.js";

const { Pool } = pg;

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.DATABASE_URL_UNPOOLED;
export const hasDatabase = !!url;
if (!url) console.warn("[db] DATABASE_URL not set — running on bundled market data, saving is disabled");

const isLocal = !!url && /localhost|127\.0\.0\.1/.test(url);

export const pool = new Pool({
  connectionString: url ?? "postgres://invalid@localhost:1/none",
  // Serverless: keep the pool tiny; hosted Postgres (Neon/Supabase) needs SSL
  max: process.env.VERCEL ? 1 : 5,
  ssl: url && !isLocal ? { rejectUnauthorized: false } : undefined,
});
export const db = drizzle(pool, { schema });

export * from "./schema.js";
