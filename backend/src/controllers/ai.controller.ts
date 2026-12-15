import type { AppConfig } from "../config/env.js";
import type { Request, Response } from "express";
import type { WeatherChatRequest } from "../types/ai.types.js";
import { getCurrentWeather } from "../services/weather/weather.service.js";
import {
  buildWeatherPrompt,
  buildWeatherSystemInstruction,
} from "../services/ai/weather-prompt.service.js";
import {
  generateGeminiResponse,
  GeminiRateLimitError,
} from "../services/ai/gemini.service.js";

export function handleWeatherAiError(error: unknown, res: Response): void {
  if (error instanceof GeminiRateLimitError) {
    console.warn("Gemini API rate limit reached.");

    const retryAfterSeconds = error.retryAfterSeconds;

    if (retryAfterSeconds !== undefined) {
      res.setHeader("Retry-After", String(retryAfterSeconds));
    }

    const estimatedResetAt =
      retryAfterSeconds !== undefined
        ? new Date(Date.now() + retryAfterSeconds * 1000).toISOString()
        : null;

    res.status(429).json({
      success: false,
      message: "The AI service has reached its usage limit.",
      retryAfter: retryAfterSeconds ?? null,
      estimatedResetAt,
    });

    return;
  }

  console.error(
    "Weather AI request failed:",
    error instanceof Error ? error.message : "Unknown error",
  );

  res.status(502).json({
    success: false,
    message: "Unable to generate a weather response right now.",
  });
}

export function createChatWithWeatherHandler(config: AppConfig) {
  return async function chatWithWeather(
    req: Request,
    res: Response,
  ): Promise<void> {
    const body = req.body as Partial<WeatherChatRequest>;

    const message = body.message?.trim();
    const location = body.location;

    //validate user input and location
    if (!message || message.length > 1000) {
      res.status(400).json({
        success: false,
        message: "Message must contain between 1 and 1000 characters.",
      });
      return;
    }

    if (
      !location ||
      typeof location.name !== "string" ||
      !location.name.trim() ||
      location.name.length > 100 ||
      typeof location.latitude !== "number" ||
      typeof location.longitude !== "number"
    ) {
      res.status(400).json({
        success: false,
        message:
          "A valid location is required. Location name must not exceed 100 characters.",
      });
      return;
    }

    //Rejects invalid coordinates before calling external APIs.
    if (
      !Number.isFinite(location.latitude) ||
      location.latitude < -90 ||
      location.latitude > 90 ||
      !Number.isFinite(location.longitude) ||
      location.longitude < -180 ||
      location.longitude > 180
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid location coordinates.",
      });
      return;
    }

    try {
      // retrieve actual weather data from Open-Meteo API
      const weather = await getCurrentWeather(
        location.latitude,
        location.longitude,
        config.googleWeatherApiKey,
      );

      //Passes the weather data and system instructions to Gemini.
      const prompt = buildWeatherPrompt(message, location.name, weather);

      const answer = await generateGeminiResponse(
        prompt,
        config.geminiApiKey,
        config.geminiModel,
        buildWeatherSystemInstruction(),
      );

      // Return the AI-generated answer to the client.
      res.status(200).json({
        success: true,
        answer,
      });
    } catch (error) {
      handleWeatherAiError(error, res);
    }
  };
}
