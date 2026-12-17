declare global {
  namespace Cloudflare {
    interface Env {
      GOOGLE_WEATHER_API_KEY: string;
      VISITOR_DB: D1Database;
    }
  }
}

import { env } from "cloudflare:workers";
import { httpServerHandler } from "cloudflare:node";

import { createApp } from "./app.js";
import { loadConfig } from "./config/env.js";

const config = {
  ...loadConfig({
    PORT: env.PORT,
    GEMINI_API_KEY: env.GEMINI_API_KEY,
    GEMINI_MODEL: env.GEMINI_MODEL,
    GOOGLE_WEATHER_API_KEY: env.GOOGLE_WEATHER_API_KEY,
    CORS_ORIGINS: env.CORS_ORIGINS,
  }),
  rateLimiter: env.RATE_LIMITER,
  visitorDb: env.VISITOR_DB,
};

const app = createApp(config);

app.listen(config.port);

export default httpServerHandler({
  port: config.port,
});

export { RateLimiter } from "./durable-objects/rate-limiter.js";
