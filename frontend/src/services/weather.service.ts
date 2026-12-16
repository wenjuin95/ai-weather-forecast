import type {
  LocationSearchResponse,
  CurrentWeatherResponse,
  ReverseGeocodingResponse,
  Location,
  WeatherData,
} from "../types/weather";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const REQUEST_TIMEOUT = 15000;

/**
 * Convert HTTP status codes into user-friendly error messages.
 */
function getHttpErrorMessage(status: number, fallbackMessage: string): string {
  if (status === 400) {
    return "Invalid request. Please check your input and try again.";
  }

  if (status === 404) {
    return fallbackMessage;
  }

  if (status === 429) {
    return "Too many requests. Please wait a moment and try again.";
  }

  if (status >= 500) {
    return "The weather service is temporarily unavailable. Please try again later.";
  }

  return fallbackMessage;
}

/**
 * Make an API request with timeout and error handling.
 */
async function fetchApi(
  url: string,
  fallbackMessage: string,
): Promise<Response> {
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(REQUEST_TIMEOUT),
    });

    if (!response.ok) {
      throw new Error(getHttpErrorMessage(response.status, fallbackMessage));
    }

    return response;
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new Error(
        "The request took too long. Please check your connection and try again.",
      );
    }

    if (error instanceof TypeError) {
      throw new Error(
        "Unable to connect to the weather service. Please check your internet connection.",
      );
    }

    throw error;
  }
}

/**
 * Search for locations through the backend API.
 */
export async function searchLocations(query: string): Promise<Location[]> {
  const searchParams = new URLSearchParams({
    query,
  });

  const response = await fetchApi(
    `${API_BASE_URL}/api/weather/search?${searchParams.toString()}`,
    "Unable to search for locations. Please try again.",
  );

  const result = (await response.json()) as LocationSearchResponse;

  return result.results;
}

/**
 * Retrieve current weather through the backend API.
 */
export async function getCurrentWeather(
  latitude: number,
  longitude: number,
): Promise<WeatherData> {
  const searchParams = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
  });

  const response = await fetchApi(
    `${API_BASE_URL}/api/weather/current?${searchParams.toString()}`,
    "Unable to retrieve weather information. Please try again.",
  );

  const result = (await response.json()) as CurrentWeatherResponse;

  return result.data;
}

/**
 * Retrieve a location name from geographic coordinates.
 */
export async function reverseGeocode(
  latitude: number,
  longitude: number,
): Promise<Location> {
  const searchParams = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
  });

  const response = await fetchApi(
    `${API_BASE_URL}/api/weather/reverse?${searchParams.toString()}`,
    "Unable to identify your current location. Please try again.",
  );

  const result = (await response.json()) as ReverseGeocodingResponse;

  return result.data;
}