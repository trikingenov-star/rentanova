import { pgTable, text, serial, jsonb, timestamp, integer, real, boolean, index } from "drizzle-orm/pg-core";

// ─────────────────────────────────────────────────────────────────────────────
// MARKET DATA — the "Excel" (SantaCruz_Immobiliare 2024-2026) lives here now.
// Seeded from server/data/*.ts with `npm run db:seed`; edit rows directly in
// the database to update market numbers without touching code.
// ─────────────────────────────────────────────────────────────────────────────

export const zonesTable = pgTable("zones", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  displayName: text("display_name").notNull(),
  demandIntensity: real("demand_intensity").notNull(),
  rentalLevel: real("rental_level").notNull(),
  shortTermAttractiveness: real("short_term_attractiveness").notNull(),
  investorAppeal: real("investor_appeal").notNull(),
  serviceDensity: real("service_density").notNull(),
  commercialDensity: real("commercial_density").notNull(),
  corporateDemand: real("corporate_demand").notNull(),
  tourismPotential: real("tourism_potential").notNull(),
  avgPricePerM2: real("avg_price_per_m2_bob").notNull(),
  avgTraditionalRentPerM2: real("avg_traditional_rent_per_m2_bob").notNull(),
  avgShortTermNightlyRate: real("avg_short_term_nightly_rate_bob").notNull(),
  baseOccupancyRate: real("base_occupancy_rate").notNull(),
  description: text("description").notNull(),
  nearbyPOIs: jsonb("nearby_pois").$type<string[]>().notNull().default([]),
  residents: integer("residents").notNull(),
  visitorsPerYear: integer("visitors_per_year").notNull(),
  securityScore: real("security_score").notNull(),
  liquidityScore: real("liquidity_score").notNull(),
  ltRentGrowthPct: real("lt_rent_growth_pct").notNull(),
  strNightRateGrowthPct: real("str_night_rate_growth_pct").notNull(),
  avgOccupancySTR: real("avg_occupancy_str").notNull(),
  strListingsEstimate: integer("str_listings_estimate").notNull(),
  demandTypes: jsonb("demand_types").$type<string[]>().notNull().default([]),
  dataQuality: integer("data_quality").notNull(),
  ltRentRangeFactor: jsonb("lt_rent_range_factor").$type<[number, number]>().notNull(),
  strRangeFactor: jsonb("str_range_factor").$type<[number, number]>().notNull(),
  dataLastUpdated: text("data_last_updated").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const subzonesTable = pgTable("subzones", {
  id: text("id").primaryKey(),
  zoneId: text("zone_id").notNull(),
  name: text("name").notNull(),
  displayName: text("display_name").notNull(),
  localAliases: jsonb("local_aliases").$type<string[]>().notNull().default([]),
  description: text("description"),
});

export const zoneDevelopmentsTable = pgTable("zone_developments", {
  zoneId: text("zone_id").primaryKey(),
  outlook: text("outlook").notNull(),
  outlookLabel: text("outlook_label").notNull(),
  currentAvgPriceUsd: real("current_avg_price_usd").notNull(),
  projected3yrGrowthPct: real("projected_3yr_growth_pct").notNull(),
  projected5yrGrowthPct: real("projected_5yr_growth_pct").notNull(),
  annualAppreciationPct: real("annual_appreciation_pct").notNull(),
  attractivenessScore: real("attractiveness_score").notNull(),
  attractivenessTrend: text("attractiveness_trend").notNull(),
  catalysts: jsonb("catalysts").$type<string[]>().notNull().default([]),
  risks: jsonb("risks").$type<string[]>().notNull().default([]),
  projects: jsonb("projects").$type<Record<string, unknown>[]>().notNull().default([]),
  investorNote: text("investor_note").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const comparablesTable = pgTable("comparables", {
  id: text("id").primaryKey(),
  address: text("address").notNull(),
  zone: text("zone").notNull(),
  propertyType: text("property_type").notNull(),
  builtAreaM2: real("built_area_m2").notNull(),
  bedrooms: integer("bedrooms").notNull(),
  bathrooms: integer("bathrooms").notNull(),
  furnished: boolean("furnished").notNull(),
  amenities: jsonb("amenities").$type<string[]>().notNull().default([]),
  floor: integer("floor"),
  ageYears: integer("age_years"),
  condition: text("condition"),
  monthlyRentTradicional: real("monthly_rent_tradicional_bob").notNull(),
  monthlyRentTemporal: real("monthly_rent_temporal_bob").notNull(),
  nightlyRateTuristico: real("nightly_rate_turistico_bob").notNull(),
  occupancyRate: real("occupancy_rate").notNull(),
  priceForSale: real("price_for_sale_bob"),
  dataSource: text("data_source").notNull(),
  lastUpdated: text("last_updated").notNull(),
}, (t) => [index("comparables_zone_idx").on(t.zone)]);

// City-wide STR market figures (AirROI etc.) as editable key/value rows
export const marketStatsTable = pgTable("market_stats", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ─────────────────────────────────────────────────────────────────────────────
// APP DATA — analyses, listings (demo + agents' own), client requests
// ─────────────────────────────────────────────────────────────────────────────

export const analysesTable = pgTable("analyses", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().default("demo"),
  title: text("title"),
  address: text("address").notNull(),
  zone: text("zone").notNull(),
  propertyType: text("property_type").notNull(),
  builtAreaM2: real("built_area_m2").notNull(),
  landAreaM2: real("land_area_m2"),
  bedrooms: integer("bedrooms").notNull(),
  bathrooms: integer("bathrooms").notNull(),
  parkingSpots: integer("parking_spots").default(0),
  floor: integer("floor"),
  ageYears: integer("age_years"),
  condition: text("condition"),
  furnished: boolean("furnished").default(false),
  amenities: jsonb("amenities").$type<string[]>().default([]),
  purchasePrice: real("purchase_price"),
  renovationCost: real("renovation_cost"),
  notaryCost: real("notary_cost"),
  agentCommission: real("agent_commission"),
  monthlyExpenses: real("monthly_expenses"),
  managementFee: real("management_fee"),
  maintenanceFee: real("maintenance_fee"),
  cleaningFee: real("cleaning_fee"),
  internetCost: real("internet_cost"),
  utilitiesCost: real("utilities_cost"),
  strategy: text("strategy").notNull().default("comparar"),
  result: jsonb("result").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (t) => [index("analyses_user_idx").on(t.userId)]);

export const propertiesTable = pgTable("properties", {
  id: serial("id").primaryKey(),
  userId: text("user_id"),
  title: text("title").notNull(),
  operationType: text("operation_type").notNull(), // venta | alquiler_tradicional | alquiler_temporal | airbnb
  propertyType: text("property_type").notNull(),   // departamento | casa | terreno | oficina | local_comercial | estudio | penthouse
  zone: text("zone").notNull(),
  subzone: text("subzone"),
  addressText: text("address_text").notNull(),
  latitude: real("latitude"),
  longitude: real("longitude"),
  bedrooms: integer("bedrooms"),
  bathrooms: integer("bathrooms"),
  garages: integer("garages").default(0),
  sqmBuilt: real("sqm_built"),
  sqmLand: real("sqm_land"),
  furnished: boolean("furnished").default(false),
  priceSaleUsd: real("price_sale_usd"),
  rentMonthlyUsd: real("rent_monthly_usd"),
  rentMonthlyBob: real("rent_monthly_bob"),
  nightlyRateUsd: real("nightly_rate_usd"),
  source: text("source").notNull().default("manual"), // seed | manual
  sourceUrl: text("source_url"),
  listedAt: timestamp("listed_at").defaultNow(),
  verified: boolean("verified").default(false),
  status: text("status").notNull().default("active"), // active | inactive | rented | sold
  amenities: jsonb("amenities").$type<string[]>().default([]),
  description: text("description"),
  images: jsonb("images").$type<string[]>().default([]),
  floor: integer("floor"),
  ageYears: integer("age_years"),
  condition: text("condition"),
  agentName: text("agent_name"),
  agentPhone: text("agent_phone"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (t) => [index("properties_zone_idx").on(t.zone), index("properties_source_idx").on(t.source)]);

export const propertyRequestsTable = pgTable("property_requests", {
  id: serial("id").primaryKey(),
  clientName: text("client_name").notNull(),
  clientPhone: text("client_phone"),
  zone: text("zone"),
  propertyType: text("property_type"),
  operationType: text("operation_type").notNull(),
  budgetMaxUsd: real("budget_max_usd"),
  budgetMaxBob: real("budget_max_bob"),
  bedroomsMin: integer("bedrooms_min"),
  bathroomsMin: integer("bathrooms_min"),
  garagesMin: integer("garages_min"),
  sqmMin: real("sqm_min"),
  furnished: boolean("furnished"),
  notes: text("notes"),
  agentName: text("agent_name"),
  status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type Property = typeof propertiesTable.$inferSelect;
export type Analysis = typeof analysesTable.$inferSelect;
