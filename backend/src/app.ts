import type { AppConfig } from "./config/env.js";
import express, { type ErrorRequestHandler } from "express";
import cors from "cors";
import helmet from "helmet";
import healthRoutes from "./routes/health.routes.js";
import { createWeatherRoutes } from "./routes/weather.routes.js";
import { createAiRoutes } from "./routes/ai.routes.js";
import { createVisitorRoutes } from "./routes/visitor.routes.js";

export function createApp(config: AppConfig) {
  const app = express();

  // Security headers
  app.use(helmet());

  // CORS configuration
  app.use(
    cors({
      origin: config.corsOrigins,
      methods: ["GET", "POST"],
      allowedHeaders: ["Content-Type"],
    }),
  );

  // JSON request parsing
  app.use(express.json({ limit: "10kb" }));

  // Route registration
  app.use("/api", healthRoutes);
  app.use("/api/weather", createWeatherRoutes(config));
  app.use("/api/ai", createAiRoutes(config));
  app.use("/api/visitors", createVisitorRoutes(config));

  // Centralized error handling
  const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
    const status =
      typeof error === "object" &&
      error !== null &&
      "status" in error &&
      typeof error.status === "number"
        ? error.status
        : 500;

    // Handle malformed JSON request bodies
    if (
      typeof error === "object" &&
      error !== null &&
      "type" in error &&
      error.type === "entity.parse.failed"
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid JSON request body.",
      });
      return;
    }

    if (status === 413) {
      res.status(413).json({
        success: false,
        message: "Request payload is too large. Maximum size is 10 KB.",
      });
      return;
    }

    console.error(
      "Unhandled application error:",
      error instanceof Error ? error.message : "Unknown error",
    );

    res.status(500).json({
      success: false,
      message: "An unexpected server error occurred.",
    });
  };

  app.use(errorHandler);

  return app;
}
