import { Router } from "express";
import { db, analysesTable } from "../db/index.js";
import { desc, eq } from "drizzle-orm";
import { getUserId } from "../lib/auth.js";

const router = Router();

type StoredResult = {
  bestStrategy?: string;
  scores?: { overall?: number };
  [key: string]: unknown;
};

function bestOf(result: StoredResult) {
  const bestStrategy = result?.bestStrategy ?? "tradicional";
  const s = result?.[bestStrategy] as { base?: { roiNet?: number; monthlyRent?: number } } | undefined;
  return { bestStrategy, roi: s?.base?.roiNet ?? 0, rent: s?.base?.monthlyRent ?? 0, score: result?.scores?.overall ?? 0 };
}

router.get("/summary", async (req, res) => {
  try {
    const analyses = await db.select().from(analysesTable)
      .where(eq(analysesTable.userId, getUserId(req)))
      .orderBy(desc(analysesTable.createdAt));

    if (analyses.length === 0) {
      return res.json({
        totalAnalyses: 0, averageRoi: 0, averageMonthlyRent: 0, topZone: "Equipetrol",
        bestStrategy: "turistico", analysesThisMonth: 0, averageInvestmentScore: 0,
      });
    }

    let totalRoi = 0, totalMonthlyRent = 0, totalScore = 0, thisMonthCount = 0;
    const zoneCounts: Record<string, number> = {};
    const strategyCounts: Record<string, number> = {};
    const now = new Date();

    for (const a of analyses) {
      const b = bestOf(a.result as StoredResult);
      totalRoi += b.roi;
      totalMonthlyRent += b.rent;
      totalScore += b.score;
      zoneCounts[a.zone] = (zoneCounts[a.zone] ?? 0) + 1;
      strategyCounts[b.bestStrategy] = (strategyCounts[b.bestStrategy] ?? 0) + 1;
      const createdAt = new Date(a.createdAt);
      if (createdAt.getMonth() === now.getMonth() && createdAt.getFullYear() === now.getFullYear()) thisMonthCount++;
    }

    res.json({
      totalAnalyses: analyses.length,
      averageRoi: Math.round((totalRoi / analyses.length) * 100) / 100,
      averageMonthlyRent: Math.round(totalMonthlyRent / analyses.length),
      topZone: Object.entries(zoneCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Equipetrol",
      bestStrategy: Object.entries(strategyCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "turistico",
      analysesThisMonth: thisMonthCount,
      averageInvestmentScore: Math.round((totalScore / analyses.length) * 10) / 10,
    });
  } catch (err: unknown) {
    console.error("Error fetching dashboard summary", err);
    res.status(500).json({ error: "Error al obtener el resumen" });
  }
});

router.get("/recent-analyses", async (req, res) => {
  try {
    const rows = await db.select().from(analysesTable)
      .where(eq(analysesTable.userId, getUserId(req)))
      .orderBy(desc(analysesTable.createdAt)).limit(10);

    const STRATEGY_LABELS: Record<string, string> = { tradicional: "Tradicional", temporal: "Temporal", turistico: "Turístico" };

    res.json(rows.map(row => {
      const b = bestOf(row.result as StoredResult);
      return {
        id: String(row.id), address: row.address, zone: row.zone, propertyType: row.propertyType,
        bedrooms: row.bedrooms, strategy: STRATEGY_LABELS[b.bestStrategy] ?? b.bestStrategy,
        investmentScore: b.score, estimatedMonthlyRent: b.rent, roi: b.roi,
        createdAt: row.createdAt.toISOString(),
      };
    }));
  } catch (err: unknown) {
    console.error("Error fetching recent analyses", err);
    res.status(500).json({ error: "Error al obtener los análisis recientes" });
  }
});

export default router;
