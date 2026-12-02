import { Router } from "express";
import { analyzeProperty } from "../services/analysisEngine.js";

const router = Router();

router.post("/", (req, res) => {
  try {
    const inputs = req.body;
    if (!inputs.zone || !inputs.builtAreaM2 || !inputs.propertyType) {
      return res.status(400).json({ error: "Faltan campos requeridos: zone, builtAreaM2, propertyType" });
    }
    res.json(analyzeProperty(inputs));
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error en el análisis";
    res.status(400).json({ error: message });
  }
});

export default router;
