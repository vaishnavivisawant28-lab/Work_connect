import { Router, type IRouter } from "express";
import { ListCategoriesResponse } from "@workspace/api-zod";
import { CATEGORIES } from "../lib/categories";

const router: IRouter = Router();

router.get("/categories", (_req, res) => {
  const data = ListCategoriesResponse.parse(CATEGORIES);
  res.json(data);
});

export default router;
