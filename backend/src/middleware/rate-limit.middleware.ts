import { rateLimit, type RateLimitRequestHandler } from "express-rate-limit";

import type { RequestHandler } from "express";
import type { AppConfig } from "../config/env.js";

const WINDOW_MS = 15 * 60 * 1000;

function createRateLimiter(
  config: AppConfig,
  key: string,
  limit: number,
  message: string,
): RequestHandler {
  // Cloudflare Workers: use the Durable Object.
  if (config.rateLimiter) {
    return async (req, res, next) => {
      try {
        const clientIp = req.get("cf-connecting-ip") || req.ip || "unknown";

        const id = config.rateLimiter!.idFromName(clientIp);
        const stub = config.rateLimiter!.get(id);

        const response = await stub.fetch("https://rate-limiter/check", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            key,
            limit,
            windowMs: WINDOW_MS,
          }),
        });

        if (!response.ok) {
          throw new Error("Durable Object rate limiter request failed.");
        }

        const result = (await response.json()) as {
          allowed: boolean;
          limit: number;
          remaining: number;
          resetAt: number;
        };

        const secondsUntilReset = Math.max(
          0,
          Math.ceil((result.resetAt - Date.now()) / 1000),
        );

        res.setHeader("RateLimit-Limit", result.limit);
        res.setHeader("RateLimit-Remaining", result.remaining);
        res.setHeader("RateLimit-Reset", secondsUntilReset);

        if (!result.allowed) {
          res.setHeader("Retry-After", secondsUntilReset);

          res.status(429).json({
            success: false,
            message,
          });

          return;
        }

        next();
      } catch (error) {
        next(error);
      }
    };
  }

  // Local Node.js development: use express-rate-limit.
  const localLimiter: RateLimitRequestHandler = rateLimit({
    windowMs: WINDOW_MS,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      success: false,
      message,
    },
  });

  return localLimiter;
}

export function createAiRateLimiter(config: AppConfig) {
  return createRateLimiter(
    config,
    "ai",
    10,
    "Too many AI requests. Please try again later.",
  );
}

export function createWeatherRateLimiter(config: AppConfig) {
  return createRateLimiter(
    config,
    "weather",
    60,
    "Too many weather requests. Please try again later.",
  );
}
