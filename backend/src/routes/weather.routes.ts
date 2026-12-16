import { Router } from "express";

import type { AppConfig } from "../config/env.js";
import { createWeatherRateLimiter } from "../middleware/rate-limit.middleware.js";

import {
  searchWeatherLocations,
  createGetWeather,
  reverseWeatherLocation,
} from "../controllers/weather.controller.js";

export function createWeatherRoutes(config: AppConfig) {
  const router = Router();

  router.get(
    "/search",
    createWeatherRateLimiter(config),
    searchWeatherLocations,
  );

  router.get(
    "/current",
    createWeatherRateLimiter(config),
    createGetWeather(config.googleWeatherApiKey),
  );

  router.get(
    "/reverse",
    createWeatherRateLimiter(config),
    reverseWeatherLocation,
  );

  return router;
}
