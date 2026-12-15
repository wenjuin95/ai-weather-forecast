import type {
  WeatherApiResponse,
  WeatherCondition,
  WeatherHourly,
} from "../../types/weather.types.js";

const GOOGLE_WEATHER_API_URL = "https://weather.googleapis.com/v1";

interface GoogleTemperature {
  degrees?: number;
}

interface GoogleCondition {
  type?: string;
  description?: {
    text?: string;
  };
  iconBaseUri?: string;
}

interface GooglePrecipitation {
  probability?: {
    percent?: number;
  };
  qpf?: {
    quantity?: number;
  };
}

interface GoogleWind {
  direction?: {
    degrees?: number;
  };
  speed?: {
    value?: number;
  };
}

interface GoogleCurrentResponse {
  currentTime?: string;
  timeZone?: {
    id?: string;
  };
  temperature?: GoogleTemperature;
  feelsLikeTemperature?: GoogleTemperature;
  weatherCondition?: GoogleCondition;
  precipitation?: GooglePrecipitation;
  wind?: GoogleWind;
  relativeHumidity?: number;
  uvIndex?: number;
  airPressure?: {
    meanSeaLevelMillibars?: number;
  };
  visibility?: {
    distance?: number;
  };
}

interface GoogleHourlyResponse {
  timeZone?: {
    id?: string;
  };
  forecastHours?: Array<{
    interval?: {
      startTime?: string;
    };
    temperature?: GoogleTemperature;
    feelsLikeTemperature?: GoogleTemperature;
    weatherCondition?: GoogleCondition;
    precipitation?: GooglePrecipitation;
    wind?: GoogleWind;
    relativeHumidity?: number;
  }>;
}

interface GoogleDailyResponse {
  timeZone?: {
    id?: string;
  };
  forecastDays?: Array<{
    sunEvents?: {
      sunriseTime?: string;
      sunsetTime?: string;
    };
  }>;
}

function requireNumber(value: number | undefined, field: string): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error(`Google Weather API returned invalid ${field}.`);
  }

  return value;
}

function getNumber(value: number | undefined, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function getNullableNumber(value: number | undefined): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function requireString(value: string | undefined, field: string): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`Google Weather API returned invalid ${field}.`);
  }

  return value;
}

function normalizeCondition(
  condition: GoogleCondition | undefined,
): WeatherCondition {
  return {
    type: condition?.type ?? "TYPE_UNSPECIFIED",
    description: condition?.description?.text ?? "Unknown Weather Condition",
    iconBaseUri: condition?.iconBaseUri,
  };
}

async function fetchGoogleWeather<T>(
  endpoint: string,
  latitude: number,
  longitude: number,
  apiKey: string,
  additionalParams: Record<string, string> = {},
): Promise<T> {
  const params = new URLSearchParams({
    key: apiKey,
    "location.latitude": String(latitude),
    "location.longitude": String(longitude),
    unitsSystem: "METRIC",
    languageCode: "en",
    ...additionalParams,
  });

  const url = `${GOOGLE_WEATHER_API_URL}/${endpoint}?${params.toString()}`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Google Weather API request failed with status ${response.status}.`,
    );
  }

  return (await response.json()) as T;
}

/**
 * Retrieve current conditions and a 24-hour forecast using Google Weather API.
 */
export async function getCurrentWeather(
  latitude: number,
  longitude: number,
  apiKey?: string,
): Promise<WeatherApiResponse> {
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
    throw new Error("Invalid latitude value.");
  }

  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    throw new Error("Invalid longitude value.");
  }

  if (!apiKey?.trim()) {
    throw new Error("Google Weather API key is not configured.");
  }

  const [currentData, hourlyData, dailyData] = await Promise.all([
    fetchGoogleWeather<GoogleCurrentResponse>(
      "currentConditions:lookup",
      latitude,
      longitude,
      apiKey,
    ),

    fetchGoogleWeather<GoogleHourlyResponse>(
      "forecast/hours:lookup",
      latitude,
      longitude,
      apiKey,
      {
        hours: "24",
        pageSize: "24",
      },
    ),

    fetchGoogleWeather<GoogleDailyResponse>(
      "forecast/days:lookup",
      latitude,
      longitude,
      apiKey,
      {
        days: "1",
        pageSize: "1",
      },
    ),
  ]);

  const hourly: WeatherHourly[] = (hourlyData.forecastHours ?? []).map(
    (hour) => {
      const temperatureC = getNumber(
        hour.temperature?.degrees,
        getNumber(currentData.temperature?.degrees, 0),
      );

      return {
        time: requireString(
          hour.interval?.startTime,
          "hourly forecast timestamp",
        ),

        temperatureC,

        feelsLikeC: getNumber(hour.feelsLikeTemperature?.degrees, temperatureC),

        humidity: getNumber(hour.relativeHumidity, 0),

        precipitationProbability: getNumber(
          hour.precipitation?.probability?.percent,
          0,
        ),

        precipitationMm: getNumber(hour.precipitation?.qpf?.quantity, 0),

        condition: normalizeCondition(hour.weatherCondition),

        windSpeedKmh: getNumber(hour.wind?.speed?.value, 0),
      };
    },
  );

  if (hourly.length === 0) {
    throw new Error("Google Weather API returned no hourly forecast.");
  }

  const timezone = requireString(
    currentData.timeZone?.id ??
      hourlyData.timeZone?.id ??
      dailyData.timeZone?.id,
    "location timezone",
  );

  const current = {
    time: requireString(currentData.currentTime, "current observation time"),

    temperatureC: requireNumber(
      currentData.temperature?.degrees,
      "current temperature",
    ),

    feelsLikeC: getNumber(
      currentData.feelsLikeTemperature?.degrees,
      getNumber(currentData.temperature?.degrees, 0),
    ),

    humidity: getNumber(currentData.relativeHumidity, 0),

    precipitationMm: getNumber(currentData.precipitation?.qpf?.quantity, 0),

    condition: normalizeCondition(currentData.weatherCondition),

    windSpeedKmh: getNumber(currentData.wind?.speed?.value, 0),

    windDirectionDegrees: getNullableNumber(
      currentData.wind?.direction?.degrees,
    ),

    uvIndex: getNumber(currentData.uvIndex, 0),

    visibilityKm: getNullableNumber(currentData.visibility?.distance),

    pressureHpa: getNullableNumber(
      currentData.airPressure?.meanSeaLevelMillibars,
    ),
  };

  const today = dailyData.forecastDays?.[0];

  return {
    latitude,
    longitude,
    timezone,
    current,
    hourly,
    daily: {
      sunrise: today?.sunEvents?.sunriseTime ?? null,
      sunset: today?.sunEvents?.sunsetTime ?? null,
    },
  };
}
