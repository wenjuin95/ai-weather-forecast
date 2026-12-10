import { Router } from "express";
import type { AppConfig } from "../config/env.js";
import { createChatWithWeatherHandler } from "../controllers/ai.controller.js";
import { createAiRateLimiter } from "../middleware/rate-limit.middleware.js";

export function createAiRoutes(config: AppConfig) {
  const router = Router();

  router.post(
    "/chat",
    createAiRateLimiter(config),
    createChatWithWeatherHandler(config),
  );

  return router;
}
