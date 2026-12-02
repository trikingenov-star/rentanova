import { Router } from "express";
import { db, propertiesTable } from "../db/index.js";
import { eq, and, desc } from "drizzle-orm";
import { getUserId } from "../lib/auth.js";
import { getUsdBobRate } from "../services/fxRate.js";
import { withLiveBob } from "./properties.js";

const router = Router();

const num = (v: unknown) => (v === null || v === undefined || v === "" ? null : Number(v));

// GET /api/mis-propiedades — the logged-in agent's own listings
router.get("/", async (req, res) => {
  try {
    const props = await db.select().from(propertiesTable)
      .where(and(eq(propertiesTable.source, "manual"), eq(propertiesTable.userId, getUserId(req))))
      .orderBy(desc(propertiesTable.createdAt));
    const rate = await getUsdBobRate();
    res.json({ total: props.length, properties: props.map(p => withLiveBob(p, rate)) });
  } catch (err) {
    console.error("Error cargando propiedades:", err);
    res.status(500).json({ error: "Error al cargar propiedades" });
  }
});

// POST /api/mis-propiedades — create a listing
router.post("/", async (req, res) => {
  try {
    const {
      title, operationType, propertyType, zone, subzone, addressText,
      bedrooms, bathrooms, garages, sqmBuilt, sqmLand, furnished,
      priceSaleUsd, rentMonthlyUsd, nightlyRateUsd,
      floor, ageYears, condition, amenities, description,
      agentName, agentPhone, images,
    } = req.body;

    if (!title || !operationType || !propertyType || !zone || !addressText) {
      return res.status(400).json({ error: "Faltan campos obligatorios: título, tipo de operación, tipo de propiedad, zona, dirección" });
    }

    const BOB_RATE = await getUsdBobRate();
    const rent = num(rentMonthlyUsd);

    const [created] = await db.insert(propertiesTable).values({
      userId: getUserId(req),
      title, operationType, propertyType, zone,
      subzone: subzone || null,
      addressText,
      bedrooms: num(bedrooms),
      bathrooms: num(bathrooms),
      garages: num(garages) ?? 0,
      sqmBuilt: num(sqmBuilt),
      sqmLand: num(sqmLand),
      furnished: Boolean(furnished),
      priceSaleUsd: num(priceSaleUsd),
      rentMonthlyUsd: rent,
      rentMonthlyBob: rent ? Math.round(rent * BOB_RATE) : null,
      nightlyRateUsd: num(nightlyRateUsd),
      floor: num(floor),
      ageYears: num(ageYears),
      condition: condition || null,
      amenities: Array.isArray(amenities) ? amenities : [],
      description: description || null,
      agentName: agentName || null,
      agentPhone: agentPhone || null,
      images: Array.isArray(images) ? images : [],
      source: "manual",
      status: "active",
      verified: false,
    }).returning();

    res.status(201).json(created);
  } catch (err) {
    console.error("Error creando propiedad:", err);
    res.status(500).json({ error: "Error al crear propiedad" });
  }
});

// PATCH /api/mis-propiedades/:id/status — mark as rented / sold / active (new)
router.patch("/:id/status", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  const status = String(req.body?.status ?? "");
  if (isNaN(id) || !["active", "inactive", "rented", "sold"].includes(status)) {
    return res.status(400).json({ error: "Datos inválidos" });
  }
  const [updated] = await db.update(propertiesTable)
    .set({ status, updatedAt: new Date() })
    .where(and(eq(propertiesTable.id, id), eq(propertiesTable.source, "manual"), eq(propertiesTable.userId, getUserId(req))))
    .returning();
  if (!updated) return res.status(404).json({ error: "Propiedad no encontrada" });
  res.json(updated);
});

// DELETE /api/mis-propiedades/:id
router.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: "ID inválido" });

    const [deleted] = await db.delete(propertiesTable)
      .where(and(eq(propertiesTable.id, id), eq(propertiesTable.source, "manual"), eq(propertiesTable.userId, getUserId(req))))
      .returning();

    if (!deleted) return res.status(404).json({ error: "Propiedad no encontrada o no se puede eliminar" });
    res.json({ success: true, deleted: deleted.id });
  } catch (err) {
    console.error("Error eliminando propiedad:", err);
    res.status(500).json({ error: "Error al eliminar propiedad" });
  }
});

export default router;
