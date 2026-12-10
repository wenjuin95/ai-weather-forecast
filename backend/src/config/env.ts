export interface AppConfig {
  port: number;
  geminiApiKey: string | undefined;
  geminiModel: string;
  corsOrigins: string[];
  rateLimiter?: Env["RATE_LIMITER"];
}

type EnvironmentVariables = Record<string, string | undefined>;

/**
 * Loads and validates the application configuration from environment variables.
 * @param env - An object representing the environment variables.
 * @returns The validated application configuration.
 * @throws Will throw an error if any required environment variable is missing or invalid.
 */
export function loadConfig(env: EnvironmentVariables): AppConfig {
  // Read and validate PORT
  const portValue = env.PORT ?? "3000";
  const port = Number(portValue);

  //valid tcp port must be between 1 and 65535
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(
      `Invalid PORT value: "${portValue}". PORT must be an integer between 1 and 65535.`,
    );
  }

  // Read Gemini API key
  const geminiApiKey = env.GEMINI_API_KEY?.trim() || undefined;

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
    corsOrigins,
  };
}
