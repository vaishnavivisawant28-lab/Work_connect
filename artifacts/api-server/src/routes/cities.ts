import { Router, type IRouter } from "express";
import { CITIES } from "../lib/cities";

const router: IRouter = Router();

router.get("/cities", (_req, res) => {
  res.json(CITIES);
});

export default router;
