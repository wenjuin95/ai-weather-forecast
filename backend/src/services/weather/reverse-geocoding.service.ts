
interface NominatimAddress {
  city?: string;
  town?: string;
  village?: string;
  municipality?: string;
  suburb?: string;
  district?: string;
  county?: string;
  state?: string;
  country?: string;
  country_code?: string;
}

interface NominatimResponse {
  name?: string;
  category?: string;
  type?: string;
  address?: NominatimAddress;
}

export interface ReverseGeocodingResult {
  name: string;
  latitude: number;
  longitude: number;
  admin1?: string;
  country?: string;
  country_code?: string;
}

const NOMINATIM_REVERSE_URL =
  "https://nominatim.openstreetmap.org/reverse";

const LOCALITY_TYPES = [
  "city",
  "town",
  "village",
  "hamlet",
  "suburb",
  "quarter",
  "neighbourhood",
];

function normalizeAdministrativeName(name: string): string {
  return name
    .replace(/\s+City Council$/i, "")
    .trim();
}

export async function reverseGeocode(
  latitude: number,
  longitude: number,
): Promise<ReverseGeocodingResult> {
  if (
    !Number.isFinite(latitude) ||
    latitude < -90 ||
    latitude > 90
  ) {
    throw new Error("Invalid latitude.");
  }

  if (
    !Number.isFinite(longitude) ||
    longitude < -180 ||
    longitude > 180
  ) {
    throw new Error("Invalid longitude.");
  }

  const params = new URLSearchParams({
    format: "jsonv2",
    lat: String(latitude),
    lon: String(longitude),
    zoom: "12",
    addressdetails: "1",
    "accept-language": "en",
  });

  const response = await fetch(
    `${NOMINATIM_REVERSE_URL}?${params.toString()}`,
    {
      headers: {
        "User-Agent":
          "AIWeatherForecast/1.0 (personal weather dashboard)",
      },
      signal: AbortSignal.timeout(10000),
    },
  );

  if (!response.ok) {
    throw new Error(
      `Reverse geocoding failed with status ${response.status}.`,
    );
  }

  const data = (await response.json()) as NominatimResponse;
  const address = data.address;

  if (!address) {
    throw new Error("No location information was found.");
  }

  const isLocality =
    data.category === "place" &&
    LOCALITY_TYPES.includes(data.type ?? "");

  const locality =
    (isLocality ? data.name : undefined) ??
    address.town ??
    address.village ??
    address.city ??
    address.municipality ??
    address.suburb ??
    address.district ??
    address.county ??
    address.state ??
    address.country;

  const administrativeCity = address.city
    ? normalizeAdministrativeName(address.city)
    : undefined;

  const name =
    locality &&
    administrativeCity &&
    locality.toLowerCase() !== administrativeCity.toLowerCase()
      ? `${locality}, ${administrativeCity}`
      : locality;

  if (!name) {
    throw new Error("Unable to determine the location name.");
  }

  return {
    name,
    latitude,
    longitude,
    admin1: address.state,
    country: address.country,
    country_code: address.country_code,
  };
}
