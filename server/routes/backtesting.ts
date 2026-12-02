import { Router, Request, Response } from "express";
import { runBacktest } from "../services/backtestingEngine.js";

const router = Router();

let cachedResult: ReturnType<typeof runBacktest> | null = null;
let cacheTime = 0;
const CACHE_TTL_MS = 5 * 60 * 1000;

router.get("/", (_req: Request, res: Response) => {
  const now = Date.now();
  if (!cachedResult || now - cacheTime >= CACHE_TTL_MS) {
    cachedResult = runBacktest();
    cacheTime = now;
  }
  res.json(cachedResult);
});

export default router;
