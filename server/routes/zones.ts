import { Router } from "express";
import { ZONES, getZoneById } from "../data/zones.js";
import { SUBZONES, getSubzonesByZone } from "../data/subzones.js";

const router = Router();

router.get("/", (_req, res) => {
  res.json(ZONES);
});

// New: subzones (local nomenclature used by agents)
router.get("/subzones/all", (_req, res) => {
  res.json(SUBZONES);
});

router.get("/:zoneId", (req, res) => {
  const zone = getZoneById(req.params.zoneId);
  if (!zone) return res.status(404).json({ error: "Zona no encontrada" });
  res.json({ ...zone, subzones: getSubzonesByZone(zone.id) });
});

export default router;
