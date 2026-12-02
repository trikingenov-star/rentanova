import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import zonesRouter from "./zones.js";
import comparablesRouter from "./comparables.js";
import estimateRouter from "./estimate.js";
import analysesRouter from "./analyses.js";
import dashboardRouter from "./dashboard.js";
import backtestingRouter from "./backtesting.js";
import tendenciasRouter from "./tendencias.js";
import propertiesRouter from "./properties.js";
import misPropiedadesRouter from "./mis-propiedades.js";
import fxRouter from "./fx.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(fxRouter);
router.use("/zones", zonesRouter);
router.use("/comparables", comparablesRouter);
router.use("/estimate", estimateRouter);
router.use("/analyses", analysesRouter);
router.use("/dashboard", dashboardRouter);
router.use("/backtesting", backtestingRouter);
router.use("/tendencias", tendenciasRouter);
router.use("/properties", propertiesRouter);
router.use("/mis-propiedades", misPropiedadesRouter);

export default router;
