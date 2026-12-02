import { Router } from "express";
import { COMPARABLES } from "../data/comparables.js";
import { findSimilarComparables } from "../services/comparablesEngine.js";

const router = Router();

router.get("/", (req, res) => {
  const { zone, propertyType, bedrooms, builtAreaM2, furnished, similarity } = req.query;

  if (similarity === "true" && zone) {
    const target = {
      zone: String(zone),
      propertyType: typeof propertyType === "string" ? propertyType : "departamento",
      bedrooms: bedrooms !== undefined ? parseInt(String(bedrooms), 10) : 2,
      builtAreaM2: builtAreaM2 !== undefined ? parseInt(String(builtAreaM2), 10) : 70,
      furnished: furnished === "true" ? true : furnished === "false" ? false : undefined,
    };
    res.json(findSimilarComparables(target, { limit: 8, requireSameZone: false }));
    return;
  }

  let results = [...COMPARABLES];
  if (zone && typeof zone === "string") results = results.filter(c => c.zone === zone);
  if (propertyType && typeof propertyType === "string") results = results.filter(c => c.propertyType === propertyType);
  if (bedrooms !== undefined) {
    const bd = parseInt(String(bedrooms), 10);
    if (!isNaN(bd)) results = results.filter(c => Math.abs(c.bedrooms - bd) <= 1);
  }
  res.json(results);
});

export default router;
