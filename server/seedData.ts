// Seeds the market database from the bundled data files (originally the
// SantaCruz_Immobiliare 2024-2025 / 2025-2026 Excel sheets).
// Safe to re-run: market tables are upserted, demo listings are replaced,
// agents' own data (analyses, manual listings) is never touched.
//   npm run db:seed  (also runs automatically on first boot when the DB is empty)
import { sql } from "drizzle-orm";
import {
  db, zonesTable, subzonesTable, zoneDevelopmentsTable, comparablesTable, marketStatsTable, propertiesTable,
} from "./db/index.js";
import { ZONES, SCZ_STR_MARKET } from "./data/zones.js";
import { SUBZONES } from "./data/subzones.js";
import { ZONE_DEVELOPMENTS } from "./data/zoneDevelopments.js";
import { COMPARABLES } from "./data/comparables.js";
import { SEED_PROPERTIES } from "./data/properties.js";

export async function seedMarketData() {
  // Zones
  for (const z of ZONES) {
    await db.insert(zonesTable).values({ ...z, updatedAt: new Date() })
      .onConflictDoUpdate({ target: zonesTable.id, set: { ...z, updatedAt: new Date() } });
  }
  console.log(`zones: ${ZONES.length}`);

  for (const s of SUBZONES) {
    await db.insert(subzonesTable).values(s).onConflictDoUpdate({ target: subzonesTable.id, set: s });
  }
  console.log(`subzones: ${SUBZONES.length}`);

  for (const d of Object.values(ZONE_DEVELOPMENTS)) {
    const row = { ...d, projects: d.projects as unknown as Record<string, unknown>[], updatedAt: new Date() };
    await db.insert(zoneDevelopmentsTable).values(row)
      .onConflictDoUpdate({ target: zoneDevelopmentsTable.zoneId, set: row });
  }
  console.log(`zone_developments: ${Object.keys(ZONE_DEVELOPMENTS).length}`);

  for (const c of COMPARABLES) {
    await db.insert(comparablesTable).values(c).onConflictDoUpdate({ target: comparablesTable.id, set: c });
  }
  console.log(`comparables: ${COMPARABLES.length}`);

  for (const [key, value] of Object.entries(SCZ_STR_MARKET)) {
    await db.insert(marketStatsTable).values({ key, value })
      .onConflictDoUpdate({ target: marketStatsTable.key, set: { value, updatedAt: new Date() } });
  }
  console.log(`market_stats: ${Object.keys(SCZ_STR_MARKET).length}`);

  // Demo listings keep their original ids (1-42) so shared links keep working
  await db.delete(propertiesTable).where(sql`${propertiesTable.source} = 'seed'`);
  for (const p of SEED_PROPERTIES) {
    await db.insert(propertiesTable).values({
      id: p.id, title: p.title, operationType: p.operationType, propertyType: p.propertyType,
      zone: p.zone, subzone: p.subzone ?? null, addressText: p.addressText,
      bedrooms: p.bedrooms ?? null, bathrooms: p.bathrooms ?? null, garages: p.garages,
      sqmBuilt: p.sqmBuilt ?? null, sqmLand: p.sqmLand ?? null, furnished: p.furnished,
      priceSaleUsd: p.priceSaleUsd ?? null, rentMonthlyUsd: p.rentMonthlyUsd ?? null,
      rentMonthlyBob: p.rentMonthlyBob ?? null, nightlyRateUsd: p.nightlyRateUsd ?? null,
      floor: p.floor ?? null, ageYears: p.ageYears ?? null, condition: p.condition ?? null,
      amenities: p.amenities, description: p.description, agentName: p.agentName, agentPhone: p.agentPhone,
      status: p.status, verified: p.verified, images: p.images ?? [], source: "seed",
    }).onConflictDoUpdate({ target: propertiesTable.id, set: { source: "seed", title: p.title } });
  }
  // Keep the serial ahead of the seeded ids so new listings don't collide
  await db.execute(sql`SELECT setval(pg_get_serial_sequence('properties','id'), GREATEST((SELECT MAX(id) FROM properties), 100))`);
  console.log(`properties (demo): ${SEED_PROPERTIES.length}`);

}
