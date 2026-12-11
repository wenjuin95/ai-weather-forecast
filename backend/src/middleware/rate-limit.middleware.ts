import { rateLimit, type RateLimitRequestHandler } from "express-rate-limit";

import type { RequestHandler } from "express";

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes

function createRateLimiter(limit: number, message: string): RequestHandler {
  const limiter: RateLimitRequestHandler = rateLimit({
    windowMs: WINDOW_MS,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      success: false,
      message,
    },
  });

  return limiter;
}

export function createAiRateLimiter() {
  return createRateLimiter(10, "Too many AI requests. Please try again later.");
}

export function createWeatherRateLimiter() {
  return createRateLimiter(
    60,
    "Too many weather requests. Please try again later.",
  );
}
