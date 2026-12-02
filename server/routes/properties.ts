import { Router } from "express";
import { and, eq, or } from "drizzle-orm";
import { db, propertiesTable, type Property } from "../db/index.js";
import { SEED_PROPERTIES, type SeedProperty } from "../data/properties.js";
import { getUsdBobRate } from "../services/fxRate.js";

const router = Router();

// DB row → the SeedProperty shape the frontend expects (null → undefined)
export function toListing(p: Property): SeedProperty {
  const u = <T>(v: T | null) => (v === null ? undefined : v);
  return {
    id: p.id, title: p.title,
    operationType: p.operationType as SeedProperty["operationType"],
    propertyType: p.propertyType as SeedProperty["propertyType"],
    zone: p.zone, subzone: u(p.subzone), addressText: p.addressText,
    bedrooms: u(p.bedrooms), bathrooms: u(p.bathrooms), garages: p.garages ?? 0,
    sqmBuilt: u(p.sqmBuilt), sqmLand: u(p.sqmLand), furnished: !!p.furnished,
    priceSaleUsd: u(p.priceSaleUsd), rentMonthlyUsd: u(p.rentMonthlyUsd), rentMonthlyBob: u(p.rentMonthlyBob),
    nightlyRateUsd: u(p.nightlyRateUsd), floor: u(p.floor), ageYears: u(p.ageYears), condition: u(p.condition),
    amenities: (p.amenities as string[]) ?? [], description: p.description ?? "",
    agentName: p.agentName ?? "", agentPhone: p.agentPhone ?? "",
    status: p.status as SeedProperty["status"], verified: !!p.verified,
    images: (p.images as string[]) ?? [],
  };
}

// Public listings = demo/seed listings + every agent's own active listings.
// USD is the source of truth; the BOB equivalent is recomputed with the live rate on every read.
export function withLiveBob<T extends { rentMonthlyUsd?: number | null; rentMonthlyBob?: number | null }>(p: T, rate: number): T {
  return p.rentMonthlyUsd ? { ...p, rentMonthlyBob: Math.round(p.rentMonthlyUsd * rate) } : p;
}

async function loadActive(): Promise<SeedProperty[]> {
  const rate = await getUsdBobRate();
  try {
    const rows = await db.select().from(propertiesTable)
      .where(and(eq(propertiesTable.status, "active"), or(eq(propertiesTable.source, "seed"), eq(propertiesTable.source, "manual"))))
      .orderBy(propertiesTable.id);
    if (rows.length > 0) return rows.map(toListing).map(p => withLiveBob(p, rate));
  } catch (err) {
    console.error("[properties] DB unavailable, using bundled demo listings", err);
  }
  return SEED_PROPERTIES.filter(p => p.status === "active").map(p => withLiveBob(p, rate));
}

// GET /api/properties — filtros: operationType, propertyType, zone, subzone,
// bedroomsMin, sqmMin, sqmMax, priceMin, priceMax, furnished, garagesMin,
// search, limit (50), offset (0)
router.get("/", async (req, res) => {
  let results = await loadActive();

  const {
    operationType, propertyType, zone, subzone, bedroomsMin, sqmMin, sqmMax, priceMin, priceMax,
    furnished, garagesMin, search, limit = "50", offset = "0",
  } = req.query as Record<string, string>;

  const priceOf = (p: SeedProperty) => p.priceSaleUsd ?? p.rentMonthlyUsd ?? p.nightlyRateUsd ?? 0;

  if (operationType) results = results.filter(p => p.operationType === operationType);
  if (propertyType) results = results.filter(p => p.propertyType === propertyType);
  if (zone) results = results.filter(p => p.zone === zone);
  if (subzone) results = results.filter(p => p.subzone === subzone);
  if (bedroomsMin) results = results.filter(p => (p.bedrooms ?? 0) >= parseInt(bedroomsMin, 10));
  if (sqmMin) results = results.filter(p => (p.sqmBuilt ?? 0) >= parseFloat(sqmMin));
  if (sqmMax) results = results.filter(p => (p.sqmBuilt ?? 9999) <= parseFloat(sqmMax));
  if (priceMin) results = results.filter(p => priceOf(p) >= parseFloat(priceMin));
  if (priceMax) results = results.filter(p => priceOf(p) <= parseFloat(priceMax));
  if (furnished !== undefined && furnished !== "") results = results.filter(p => p.furnished === (furnished === "true"));
  if (garagesMin) results = results.filter(p => (p.garages ?? 0) >= parseInt(garagesMin, 10));
  if (search) {
    const q = search.toLowerCase();
    results = results.filter(p =>
      p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) ||
      p.addressText.toLowerCase().includes(q) || p.zone.toLowerCase().includes(q));
  }

  const total = results.length;
  const off = parseInt(offset, 10) || 0;
  const lim = parseInt(limit, 10) || 50;
  res.json({ total, offset: off, limit: lim, properties: results.slice(off, off + lim) });
});

// GET /api/properties/export.xml — feed para portales (Infocasas, OLX, Encuentra24)
router.get("/export.xml", async (_req, res) => {
  const props = await loadActive();
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  const propToXml = (p: SeedProperty) => {
    const precio = p.priceSaleUsd
      ? `<precio_venta_usd>${p.priceSaleUsd}</precio_venta_usd>`
      : p.rentMonthlyUsd
        ? `<precio_alquiler_usd>${p.rentMonthlyUsd}</precio_alquiler_usd><precio_alquiler_bob>${p.rentMonthlyBob ?? 0}</precio_alquiler_bob>`
        : p.nightlyRateUsd ? `<precio_noche_usd>${p.nightlyRateUsd}</precio_noche_usd>` : "";
    const imgs = (p.images ?? []).map(url => `      <url>${esc(url)}</url>`).join("\n");
    return `  <propiedad>
    <id>${p.id}</id>
    <titulo>${esc(p.title)}</titulo>
    <descripcion>${esc(p.description)}</descripcion>
    <tipo>${esc(p.propertyType)}</tipo>
    <operacion>${esc(p.operationType)}</operacion>
    ${precio}
    <moneda>USD</moneda>
    <dormitorios>${p.bedrooms ?? 0}</dormitorios>
    <banos>${p.bathrooms ?? 0}</banos>
    <parqueos>${p.garages}</parqueos>
    <superficie_m2>${p.sqmBuilt ?? 0}</superficie_m2>
    <superficie_terreno_m2>${p.sqmLand ?? 0}</superficie_terreno_m2>
    <piso>${p.floor ?? 0}</piso>
    <antiguedad_anos>${p.ageYears ?? 0}</antiguedad_anos>
    <estado>${esc(p.condition ?? "")}</estado>
    <amueblado>${p.furnished ? "si" : "no"}</amueblado>
    <zona>${esc(p.zone)}</zona>
    <subzona>${esc(p.subzone ?? "")}</subzona>
    <direccion>${esc(p.addressText)}</direccion>
    <ciudad>Santa Cruz de la Sierra</ciudad>
    <pais>Bolivia</pais>
    <amenidades>${p.amenities.map(a => `<item>${esc(a)}</item>`).join("")}</amenidades>
    <imagenes>
${imgs}
    </imagenes>
    <agente>${esc(p.agentName)}</agente>
    <telefono_agente>${esc(p.agentPhone)}</telefono_agente>
    <verificado>${p.verified ? "si" : "no"}</verificado>
  </propiedad>`;
  };

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Feed inmobiliario RentaNova — Santa Cruz de la Sierra, Bolivia -->
<!-- Compatible con: Infocasas, OLX Bolivia, Encuentra24 -->
<!-- Generado: ${new Date().toISOString()} | Total: ${props.length} propiedades -->
<propiedades>
${props.map(propToXml).join("\n")}
</propiedades>`;

  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Content-Disposition", 'attachment; filename="rentanova-propiedades.xml"');
  res.send(xml);
});

// GET /api/properties/export.json
router.get("/export.json", async (_req, res) => {
  const props = await loadActive();
  res.setHeader("Content-Disposition", 'attachment; filename="rentanova-propiedades.json"');
  res.json({
    meta: { source: "RentaNova", ciudad: "Santa Cruz de la Sierra", pais: "Bolivia", generado: new Date().toISOString(), total: props.length },
    propiedades: props,
  });
});

// GET /api/properties/:id — must stay AFTER the export routes
router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) return res.status(400).json({ error: "ID inválido" });
  try {
    const [row] = await db.select().from(propertiesTable).where(eq(propertiesTable.id, id));
    if (row) return res.json(toListing(row));
  } catch {
    // fall through to bundled data
  }
  const prop = SEED_PROPERTIES.find(p => p.id === id);
  if (!prop) return res.status(404).json({ error: "Propiedad no encontrada" });
  res.json(prop);
});

export default router;
