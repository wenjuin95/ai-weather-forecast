export interface AppConfig {
  port: number;
  geminiApiKey: string | undefined;
  geminiModel: string;
  googleWeatherApiKey: string | undefined;
  corsOrigins: string[];
  rateLimiter?: Env["RATE_LIMITER"];
  visitorDb?: D1Database;
}

type EnvironmentVariables = Record<string, string | undefined>;

/**
 * Loads and validates the application configuration.
 */
export function loadConfig(env: EnvironmentVariables): AppConfig {
  // Read and validate PORT
  const portValue = env.PORT ?? "3000";
  const port = Number(portValue);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(
      `Invalid PORT value: "${portValue}". PORT must be an integer between 1 and 65535.`,
    );
  }

  // Read API keys
  const geminiApiKey = env.GEMINI_API_KEY?.trim() || undefined;
  const googleWeatherApiKey = env.GOOGLE_WEATHER_API_KEY?.trim() || undefined;

  // Read Gemini model
  const geminiModel = env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";

  // Read and validate CORS origins
  const corsOrigins = (env.CORS_ORIGINS ?? "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  return {
    port,
    geminiApiKey,
    geminiModel,
    googleWeatherApiKey,
    corsOrigins,
  };
}
