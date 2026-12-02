import { Router, type IRouter } from "express";
import { marketDataSource } from "../lib/marketData.js";
import { hasDatabase } from "../db/index.js";

const router: IRouter = Router();

router.get("/healthz", (_req, res) => {
  res.json({ status: "ok", database: hasDatabase, marketData: marketDataSource });
});

export default router;
