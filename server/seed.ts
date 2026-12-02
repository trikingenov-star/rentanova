// CLI: create tables if needed and (re)seed market data.  npm run db:seed
import { pool } from "./db/index.js";
import { ensureSchema } from "./lib/bootstrap.js";
import { seedMarketData } from "./seedData.js";

ensureSchema()
  .then(() => seedMarketData())
  .then(async () => { console.log("✅ Seed completo"); await pool.end(); })
  .catch(async (err) => { console.error(err); await pool.end(); process.exit(1); });
