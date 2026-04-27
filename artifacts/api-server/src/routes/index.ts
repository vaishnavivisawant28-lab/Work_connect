import { Router, type IRouter } from "express";
import healthRouter from "./health";
import categoriesRouter from "./categories";
import jobsRouter from "./jobs";

const router: IRouter = Router();

router.use(healthRouter);
router.use(categoriesRouter);
router.use(jobsRouter);

export default router;
