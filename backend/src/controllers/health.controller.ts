import type { Request, Response } from "express";

/**
 * Handles the health check endpoint.
 * @param _req - The incoming request object (not used).
 * @param res - The response object used to send the health check response.
 */
export function getHealth(_req: Request, res: Response): void {
  res.status(200).json({
    success: true,
    message: "AI Weather Chatbot API is running.",
    timestamp: new Date().toISOString(),
  });
}
