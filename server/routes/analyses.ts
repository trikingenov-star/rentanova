import { Router } from "express";
import { db, analysesTable } from "../db/index.js";
import { analyzeProperty } from "../services/analysisEngine.js";
import { desc, eq } from "drizzle-orm";
import { COMPARABLES } from "../data/comparables.js";
import { getZoneById } from "../data/zones.js";
import { getUserId } from "../lib/auth.js";

const router = Router();

type Row = typeof analysesTable.$inferSelect;

function rowToProperty(row: Row) {
  return {
    address: row.address, zone: row.zone, propertyType: row.propertyType,
    builtAreaM2: row.builtAreaM2, landAreaM2: row.landAreaM2 ?? undefined,
    bedrooms: row.bedrooms, bathrooms: row.bathrooms, parkingSpots: row.parkingSpots ?? undefined,
    floor: row.floor ?? undefined, ageYears: row.ageYears ?? undefined, condition: row.condition ?? undefined,
    furnished: row.furnished ?? false, amenities: (row.amenities as string[] | null) ?? [],
    purchasePrice: row.purchasePrice ?? undefined, renovationCost: row.renovationCost ?? undefined,
    notaryCost: row.notaryCost ?? undefined, agentCommission: row.agentCommission ?? undefined,
    monthlyExpenses: row.monthlyExpenses ?? undefined, managementFee: row.managementFee ?? undefined,
    maintenanceFee: row.maintenanceFee ?? undefined, cleaningFee: row.cleaningFee ?? undefined,
    internetCost: row.internetCost ?? undefined, utilitiesCost: row.utilitiesCost ?? undefined,
    strategy: row.strategy,
  };
}

function rowToAnalysis(row: Row, result?: unknown) {
  return {
    id: String(row.id),
    title: row.title ?? `${row.propertyType} en ${row.zone}`,
    property: rowToProperty(row),
    result: result ?? row.result,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

router.get("/", async (req, res) => {
  try {
    const { zone, strategy, limit = "20" } = req.query;
    const userId = getUserId(req);
    const rows = await db.select().from(analysesTable)
      .where(eq(analysesTable.userId, userId))
      .orderBy(desc(analysesTable.createdAt))
      .limit(Math.min(parseInt(String(limit), 10) || 20, 100));

    let filtered = rows;
    if (zone && typeof zone === "string") filtered = filtered.filter(r => r.zone === zone);
    if (strategy && typeof strategy === "string") filtered = filtered.filter(r => r.strategy === strategy);

    res.json(filtered.map(r => rowToAnalysis(r)));
  } catch (err: unknown) {
    console.error("Error fetching analyses", err);
    res.status(500).json({ error: "Error al obtener los análisis" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { property, title } = req.body;
    if (!property) return res.status(400).json({ error: "Se requiere el objeto 'property'" });

    const result = analyzeProperty(property);

    const [inserted] = await db.insert(analysesTable).values({
      userId: getUserId(req),
      title: title ?? `${property.propertyType} en ${property.zone}`,
      address: property.address,
      zone: property.zone,
      propertyType: property.propertyType,
      builtAreaM2: property.builtAreaM2,
      landAreaM2: property.landAreaM2,
      bedrooms: property.bedrooms,
      bathrooms: property.bathrooms,
      parkingSpots: property.parkingSpots ?? 0,
      floor: property.floor,
      ageYears: property.ageYears,
      condition: property.condition,
      furnished: property.furnished ?? false,
      amenities: property.amenities ?? [],
      purchasePrice: property.purchasePrice,
      renovationCost: property.renovationCost,
      notaryCost: property.notaryCost,
      agentCommission: property.agentCommission,
      monthlyExpenses: property.monthlyExpenses,
      managementFee: property.managementFee,
      maintenanceFee: property.maintenanceFee,
      cleaningFee: property.cleaningFee,
      internetCost: property.internetCost,
      utilitiesCost: property.utilitiesCost,
      strategy: property.strategy ?? "comparar",
      result: result as unknown as Record<string, unknown>,
    }).returning();

    res.status(201).json({
      id: String(inserted!.id),
      title: inserted!.title ?? `${inserted!.propertyType} en ${inserted!.zone}`,
      property,
      result,
      createdAt: inserted!.createdAt.toISOString(),
      updatedAt: inserted!.updatedAt.toISOString(),
    });
  } catch (err: unknown) {
    console.error("Error creating analysis", err);
    const message = err instanceof Error ? err.message : "Error al crear el análisis";
    res.status(500).json({ error: message });
  }
});

router.get("/:analysisId", async (req, res) => {
  try {
    const id = parseInt(req.params.analysisId, 10);
    if (isNaN(id)) return res.status(400).json({ error: "ID inválido" });

    const [row] = await db.select().from(analysesTable).where(eq(analysesTable.id, id));
    if (!row) return res.status(404).json({ error: "Análisis no encontrado" });

    // Always re-compute with latest engine so ROI/cap rate reflect current model
    let result: unknown;
    try { result = analyzeProperty(rowToProperty(row)); } catch { result = row.result; }

    res.json(rowToAnalysis(row, result));
  } catch (err: unknown) {
    console.error("Error fetching analysis", err);
    res.status(500).json({ error: "Error al obtener el análisis" });
  }
});

router.delete("/:analysisId", async (req, res) => {
  try {
    const id = parseInt(req.params.analysisId, 10);
    if (isNaN(id)) return res.status(400).json({ error: "ID inválido" });
    await db.delete(analysesTable).where(eq(analysesTable.id, id));
    res.status(204).send();
  } catch (err: unknown) {
    console.error("Error deleting analysis", err);
    res.status(500).json({ error: "Error al eliminar el análisis" });
  }
});

router.get("/:analysisId/report", async (req, res) => {
  try {
    const id = parseInt(req.params.analysisId, 10);
    if (isNaN(id)) return res.status(400).json({ error: "ID inválido" });

    const [row] = await db.select().from(analysesTable).where(eq(analysesTable.id, id));
    if (!row) return res.status(404).json({ error: "Análisis no encontrado" });

    const zone = getZoneById(row.zone);
    const comparables = COMPARABLES.filter(c => c.zone === row.zone).slice(0, 5);

    const neighborhoodInsights = {
      description: zone?.description ?? "Zona de Santa Cruz de la Sierra",
      nearbyPOIs: zone?.nearbyPOIs ?? [],
      strengths: [
        `Índice de demanda: ${zone?.demandIntensity ?? 0}/100`,
        `Atractivo para inversión: ${zone?.investorAppeal ?? 0}/100`,
        `Densidad de servicios: ${zone?.serviceDensity ?? 0}/100`,
      ],
      risks: [
        `Riesgo de vacancia: ${(zone?.baseOccupancyRate ?? 0) < 0.65 ? "moderado" : "bajo"}`,
        "Evalúe la competencia en plataformas digitales antes de fijar tarifas",
      ],
    };

    res.json({ analysis: rowToAnalysis(row), comparables, neighborhoodInsights, generatedAt: new Date().toISOString() });
  } catch (err: unknown) {
    console.error("Error generating report", err);
    res.status(500).json({ error: "Error al generar el reporte" });
  }
});

export default router;
