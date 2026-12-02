import { db, hasDatabase, marketStatsTable } from "../db/index.js";
import { eq } from "drizzle-orm";

// USD → BOB exchange rate.
// Bolivia moved from a fixed 6.96 peg to a floating regime in 2026, so the rate
// can no longer be hardcoded. Sources are tried in order; the last good value is
// stored in Postgres (market_stats.fx_usd_bob) and used if every source is down.
//   1. BCB official reference rate (bcb.gob.bo, HTML page "Bs 11,96/$us")
//   2. open.er-api.com (free, no key, JSON, market aggregate)

export interface FxInfo {
  rate: number;          // BOB per 1 USD
  date: string;          // YYYY-MM-DD the rate refers to
  source: "bcb" | "er-api" | "default";
  fetchedAt: string;     // ISO timestamp
  stale: boolean;        // true when older than MAX_AGE_MS
}

const KEY = "fx_usd_bob";
const REFRESH_AFTER_MS = 12 * 60 * 60 * 1000;
const MAX_AGE_MS = 3 * 24 * 60 * 60 * 1000;
const DEFAULT_RATE = 11.9; // only if nothing was ever fetched (Dec 2026 level)
const MAX_JUMP = 0.25;     // reject a new value that differs >25% from the last one

type Stored = Omit<FxInfo, "stale">;
let cache: Stored | null = null;

const plausible = (n: number, prev?: number) =>
  Number.isFinite(n) && n > 3 && n < 40 && (!prev || Math.abs(n / prev - 1) <= MAX_JUMP);

async function fromBcb(): Promise<Stored | null> {
  const res = await fetch("https://www.bcb.gob.bo/bcb_tco_publico_ultima_cotizacion.php", {
    headers: { "User-Agent": "Mozilla/5.0 (EmpowEReal fx updater)" },
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) return null;
  const html = await res.text();
  const m = html.match(/Bs\.?\s*([0-9]+[.,][0-9]+)\s*\/\s*\$us/i);
  if (!m) return null;
  return {
    rate: Number(m[1].replace(",", ".")),
    date: new Date().toISOString().slice(0, 10),
    source: "bcb",
    fetchedAt: new Date().toISOString(),
  };
}

async function fromErApi(): Promise<Stored | null> {
  const res = await fetch("https://open.er-api.com/v6/latest/USD", { signal: AbortSignal.timeout(6000) });
  if (!res.ok) return null;
  const j = (await res.json()) as { result?: string; rates?: Record<string, number> };
  const rate = j.rates?.BOB;
  if (j.result !== "success" || typeof rate !== "number") return null;
  return {
    rate: Math.round(rate * 1000) / 1000,
    date: new Date().toISOString().slice(0, 10),
    source: "er-api",
    fetchedAt: new Date().toISOString(),
  };
}

async function loadStored(): Promise<Stored | null> {
  if (!hasDatabase) return null;
  try {
    const [row] = await db.select().from(marketStatsTable).where(eq(marketStatsTable.key, KEY));
    return (row?.value as Stored) ?? null;
  } catch (err) {
    console.error("[fx] cannot read stored rate:", (err as Error).message);
    return null;
  }
}

async function save(v: Stored) {
  if (!hasDatabase) return;
  try {
    await db.insert(marketStatsTable).values({ key: KEY, value: v })
      .onConflictDoUpdate({ target: marketStatsTable.key, set: { value: v, updatedAt: new Date() } });
  } catch (err) {
    console.error("[fx] cannot save rate:", (err as Error).message);
  }
}

const withStale = (v: Stored): FxInfo => ({ ...v, stale: Date.now() - new Date(v.fetchedAt).getTime() > MAX_AGE_MS });

/** Fetch from the sources in order, store and return the new value (or the last known one). */
export async function refreshFx(): Promise<FxInfo> {
  const prev = cache ?? (await loadStored());
  for (const src of [fromBcb, fromErApi]) {
    try {
      const v = await src();
      if (v && plausible(v.rate, prev?.rate)) {
        cache = v;
        await save(v);
        return withStale(v);
      }
    } catch (err) {
      console.warn(`[fx] ${src.name} failed:`, (err as Error).message);
    }
  }
  const last = prev ?? { rate: DEFAULT_RATE, date: "", source: "default" as const, fetchedAt: new Date(0).toISOString() };
  cache = last;
  return withStale(last);
}

/** Current rate; refreshes lazily when the stored value is older than 12 h. */
export async function getFx(): Promise<FxInfo> {
  if (!cache) cache = await loadStored();
  if (cache && Date.now() - new Date(cache.fetchedAt).getTime() < REFRESH_AFTER_MS) return withStale(cache);
  return refreshFx();
}

export async function getUsdBobRate(): Promise<number> {
  return (await getFx()).rate;
}
