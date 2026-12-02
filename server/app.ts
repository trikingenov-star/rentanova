import express, { type Express } from "express";
import cors from "cors";
import router from "./routes/index.js";
import { ensureMarketData } from "./lib/marketData.js";
import { ensureDatabase } from "./lib/bootstrap.js";

const app: Express = express();

app.use(cors());
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));

// Make sure the market data (zones, comparables…) is loaded from the DB
app.use("/api", async (_req, _res, next) => {
  await ensureDatabase();
  await ensureMarketData();
  next();
});

app.use("/api", router);

export default app;
