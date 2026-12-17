import { Router } from "express";

import type { AppConfig } from "../config/env.js";
import { createVisitorCounter } from "../controllers/visitor.controller.js";

export function createVisitorRoutes(config: AppConfig) {
  const router = Router();

  router.get("/", createVisitorCounter(config));

  return router;
}
