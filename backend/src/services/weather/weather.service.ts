import type { WeatherApiResponse } from "../../types/weather.types.js";

const WEATHER_API_URL = "https://api.open-meteo.com/v1/forecast";

/**
 * Retrieve current weather information using coordinates.
 */
export async function getCurrentWeather(
  latitude: number,
  longitude: number,
): Promise<WeatherApiResponse> {
  // Validate coordinates
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
    throw new Error("Invalid latitude value.");
  }

  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    throw new Error("Invalid longitude value.");
  }

  // Build API query parameters
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),

    current: [
      "temperature_2m",
      "relative_humidity_2m",
      "apparent_temperature",
      "precipitation",
      "weather_code",
      "wind_speed_10m",
      "wind_direction_10m",
      "uv_index",
      "visibility",
      "surface_pressure",
    ].join(","),

    hourly: [
      "temperature_2m",
      "relative_humidity_2m",
      "apparent_temperature",
      "precipitation_probability",
      "precipitation",
      "weather_code",
      "wind_speed_10m",
    ].join(","),

    daily: ["sunrise", "sunset"].join(","),

    forecast_hours: "24",
    forecast_days: "1",
    timezone: "auto",
  });

  const url = `${WEATHER_API_URL}?${params.toString()}`;

  // Request weather information
  const response = await fetch(url);

  if (!response.ok) {
    const errorBody = await response.text();

    console.error("Weather API upstream error:", {
      status: response.status,
      statusText: response.statusText,
      retryAfter: response.headers.get("retry-after"),
      rateLimitLimit: response.headers.get("x-ratelimit-limit"),
      rateLimitRemaining: response.headers.get("x-ratelimit-remaining"),
      rateLimitReset: response.headers.get("x-ratelimit-reset"),
      body: errorBody.slice(0, 1000),
    });

    throw new Error(
      `Weather API request failed with status ${response.status}.`,
    );
  }

  const data = (await response.json()) as WeatherApiResponse;

  return data;
}
