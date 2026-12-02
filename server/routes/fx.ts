import { Router, type IRouter } from "express";
import { getFx, refreshFx } from "../services/fxRate.js";

const router: IRouter = Router();

// GET /api/fx — current USD→BOB rate used for every BOB conversion
router.get("/fx", async (_req, res) => {
  res.setHeader("Cache-Control", "public, max-age=300");
  res.json(await getFx());
});

// GET /api/fx/refresh — called once a day by the Vercel cron (see vercel.json).
// When CRON_SECRET is set, Vercel sends it as a Bearer token and we require it.
router.get("/fx/refresh", async (req, res) => {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.authorization !== `Bearer ${secret}`) {
    return res.status(401).json({ error: "unauthorized" });
  }
  res.json(await refreshFx());
});

export default router;
