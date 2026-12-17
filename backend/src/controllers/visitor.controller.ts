import type { Request, Response } from "express";
import type { AppConfig } from "../config/env.js";

export function createVisitorCounter(config: AppConfig) {
  return async (_req: Request, res: Response): Promise<void> => {
    try {
      if (!config.visitorDb) {
        res.status(503).json({
          success: false,
          message: "Visitor counter is currently unavailable.",
        });
        return;
      }

      await config.visitorDb
        .prepare(
          "UPDATE visitor_stats SET total_visits = total_visits + 1 WHERE id = 1",
        )
        .run();

      const result = await config.visitorDb
        .prepare("SELECT total_visits FROM visitor_stats WHERE id = 1")
        .first<{ total_visits: number }>();

      if (!result) {
        throw new Error("Visitor counter record not found.");
      }

      res.json({
        success: true,
        totalVisits: result.total_visits,
      });
    } catch (error) {
      console.error("Visitor counter error:", error);

      res.status(500).json({
        success: false,
        message: "Unable to retrieve visitor count.",
      });
    }
  };
}
