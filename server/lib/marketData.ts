import { db, hasDatabase, zonesTable, subzonesTable, zoneDevelopmentsTable, comparablesTable, marketStatsTable } from "../db/index.js";
import { setZones, SCZ_STR_MARKET, type ZoneProfile } from "../data/zones.js";
import { setSubzones, type SubZone } from "../data/subzones.js";
import { setZoneDevelopments, type ZoneDevelopmentProfile } from "../data/zoneDevelopments.js";
import { setComparables, type ComparableProperty } from "../data/comparables.js";
import { getUsdBobRate } from "../services/fxRate.js";

// Market data is read from Postgres and cached in memory. The engines keep
// working off the in-memory structures, so the DB is the source of truth and
// the bundled TS data is only a fallback (e.g. before the first seed).
const TTL_MS = 5 * 60 * 1000;
const BASE_FX = 6.9; // rate used to derive the BOB columns of the stored (USD-based) market data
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

  // The market data (Excel SantaCruz_Immobiliare) is quoted in USD; every BOB column in it
  // is simply USD × 6.90. We keep the stored rows untouched and re-express the BOB values
  // with the live rate, so the engine always reasons in today's bolivianos.
  const k = (await getUsdBobRate()) / BASE_FX;
  const sc = (v: number | null) => (v === null ? null : Math.round(v * k * 100) / 100);

  setZones(zones.map(({ updatedAt: _u, ...z }) => ({
    ...z, dataQuality: z.dataQuality as 1 | 2 | 3,
    avgPricePerM2: Math.round(z.avgPricePerM2 * k),
    avgTraditionalRentPerM2: sc(z.avgTraditionalRentPerM2)!,
    avgShortTermNightlyRate: sc(z.avgShortTermNightlyRate)!,
  }) as ZoneProfile));
  if (subzones.length) setSubzones(subzones.map(s => ({ ...s, description: n(s.description) }) as SubZone));
  if (devs.length) setZoneDevelopments(devs.map(({ updatedAt: _u, ...d }) => d as unknown as ZoneDevelopmentProfile));
  if (comps.length) setComparables(comps.map(c => ({
    ...c, floor: n(c.floor), ageYears: n(c.ageYears), condition: n(c.condition),
    monthlyRentTradicional: Math.round(c.monthlyRentTradicional * k),
    monthlyRentTemporal: Math.round(c.monthlyRentTemporal * k),
    nightlyRateTuristico: Math.round(c.nightlyRateTuristico * k),
    priceForSale: c.priceForSale === null ? undefined : Math.round(c.priceForSale * k),
  }) as ComparableProperty));
  const BOB_STATS = new Set(["adrBob", "annualRevenueAvgBob", "monthlyRevenueAvgBob"]);
  for (const s of stats) {
    if (s.key.startsWith("fx_")) continue; // live FX rate is served by services/fxRate, not the engine
    const v = BOB_STATS.has(s.key) && typeof s.value === "number" ? Math.round((s.value as number) * k * 10) / 10 : s.value;
    (SCZ_STR_MARKET as Record<string, unknown>)[s.key] = v;
  }
  (SCZ_STR_MARKET as Record<string, unknown>).exchangeRate = Math.round(k * BASE_FX * 100) / 100;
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
