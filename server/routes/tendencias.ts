import { Router, Request, Response } from "express";
import { getZonesByAttractiveness } from "../data/zoneDevelopments.js";

const router = Router();

router.get("/", (_req: Request, res: Response) => {
  res.json({ zones: getZonesByAttractiveness(), updatedAt: "2026-04-20" });
});

export default router;
