import { db, hasDatabase, zonesTable, subzonesTable, zoneDevelopmentsTable, comparablesTable, marketStatsTable } from "../db/index.js";
import { setZones, SCZ_STR_MARKET, type ZoneProfile } from "../data/zones.js";
import { setSubzones, type SubZone } from "../data/subzones.js";
import { setZoneDevelopments, type ZoneDevelopmentProfile } from "../data/zoneDevelopments.js";
import { setComparables, type ComparableProperty } from "../data/comparables.js";

// Market data is read from Postgres and cached in memory. The engines keep
// working off the in-memory structures, so the DB is the source of truth and
// the bundled TS data is only a fallback (e.g. before the first seed).
const TTL_MS = 5 * 60 * 1000;
let loadedAt = 0;
let inflight: Promise<void> | null = null;
export let marketDataSource: "database" | "bundled" = "bundled";

const n = <T>(v: T | null): T | undefined => (v === null ? undefined : v);

async function load() {
  if (!hasDatabase) return;
  const [zones, subzones, devs, comps, stats] = await Promise.all([
    db.select().from(zonesTable),
    db.select().from(subzonesTable),
    db.select().from(zoneDevelopmentsTable),
    db.select().from(comparablesTable),
    db.select().from(marketStatsTable),
  ]);
  if (zones.length === 0) return; // not seeded yet → keep bundled data

  setZones(zones.map(({ updatedAt: _u, ...z }) => ({ ...z, dataQuality: z.dataQuality as 1 | 2 | 3 }) as ZoneProfile));
  if (subzones.length) setSubzones(subzones.map(s => ({ ...s, description: n(s.description) }) as SubZone));
  if (devs.length) setZoneDevelopments(devs.map(({ updatedAt: _u, ...d }) => d as unknown as ZoneDevelopmentProfile));
  if (comps.length) setComparables(comps.map(c => ({
    ...c, floor: n(c.floor), ageYears: n(c.ageYears), condition: n(c.condition), priceForSale: n(c.priceForSale),
  }) as ComparableProperty));
  for (const s of stats) {
    if (s.key.startsWith("fx_")) continue; // live FX rate is served by services/fxRate, not the engine
    (SCZ_STR_MARKET as Record<string, unknown>)[s.key] = s.value;
  }
  marketDataSource = "database";
}

export async function ensureMarketData(): Promise<void> {
  if (Date.now() - loadedAt < TTL_MS) return;
  if (!inflight) {
    inflight = load()
      .catch(err => console.error("[marketData] using bundled data:", err?.message ?? err))
      .finally(() => { loadedAt = Date.now(); inflight = null; });
  }
  return inflight;
}

export function invalidateMarketData() {
  loadedAt = 0;
}
