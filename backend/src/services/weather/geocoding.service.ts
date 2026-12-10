import type {
  GeocodingApiResponse,
  GeocodingLocation,
} from "../../types/weather.types.js";

const GEOCODING_API_URL = "https://geocoding-api.open-meteo.com/v1/search";

/**
 * Search for locations using the Open-Meteo Geocoding API.
 */
export async function searchLocations(
  query: string,
): Promise<GeocodingLocation[]> {
  const searchTerm = query.trim();

  // Validate the search term
  if (searchTerm.length < 2) {
    throw new Error("Location search must contain at least 2 characters.");
  }

  // Build the API query parameters
  const params = new URLSearchParams({
    name: searchTerm,
    count: "5",
    language: "en",
    format: "json",
  });

  const url = `${GEOCODING_API_URL}?${params.toString()}`;

  // Send the request to Open-Meteo
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Geocoding API request failed with status ${response.status}.`,
    );
  }

  const data = (await response.json()) as GeocodingApiResponse;

  // Return an empty array when no locations are found
  return data.results ?? [];
}
