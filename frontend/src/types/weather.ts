/**
 * A location returned by the backend location search endpoint.
 */
export interface Location {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  country_code?: string;
  country?: string;
  admin1?: string;
  admin2?: string;
  timezone?: string;
  population?: number;
}

/**
 * Response from GET /api/weather/search.
 */
export interface LocationSearchResponse {
  success: boolean;
  results: Location[];
}

/**
 * Units used by Open-Meteo current weather measurements.
 */
export interface WeatherCurrentUnits {
  time: string;
  interval: string;
  temperature_2m: string;
  relative_humidity_2m: string;
  apparent_temperature: string;
  precipitation: string;
  weather_code: string;
  wind_speed_10m: string;
  wind_direction_10m: string;
  uv_index: string;
  visibility: string;
  surface_pressure: string;
}

/**
 * Units used by Open-Meteo hourly forecast measurements.
 */
export interface WeatherHourlyUnits {
  time: string;
  temperature_2m: string;
  relative_humidity_2m: string;
  apparent_temperature: string;
  precipitation_probability: string;
  precipitation: string;
  weather_code: string;
  wind_speed_10m: string;
}

/**
 * Current weather measurements.
 */
export interface WeatherCurrent {
  time: string;
  interval: number;
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  precipitation: number;
  weather_code: number;
  wind_speed_10m: number;
  wind_direction_10m: number;
  uv_index: number;
  visibility: number;
  surface_pressure: number;
}

/**
 * Hourly weather forecast measurements.
 */
export interface WeatherHourly {
  time: string[];
  temperature_2m: number[];
  relative_humidity_2m: number[];
  apparent_temperature: number[];
  precipitation_probability: number[];
  precipitation: number[];
  weather_code: number[];
  wind_speed_10m: number[];
}

/**
 * Complete weather data returned by Open-Meteo.
 */
export interface WeatherData {
  latitude: number;
  longitude: number;
  generationtime_ms: number;
  utc_offset_seconds: number;
  timezone: string;
  timezone_abbreviation: string;
  elevation: number;

  current_units: WeatherCurrentUnits;
  current: WeatherCurrent;

  hourly_units: WeatherHourlyUnits;
  hourly: WeatherHourly;

  daily_units: WeatherDailyUnits;
  daily: WeatherDaily;
}

/**
 * Response from GET /api/weather/current.
 */
export interface CurrentWeatherResponse {
  success: boolean;
  data: WeatherData;
}

/**
 * Units used by Open-Meteo daily forecast measurements.
 */
export interface WeatherDailyUnits {
  time: string;
  sunrise: string;
  sunset: string;
}

/**
 * Daily weather forecast measurements.
 */
export interface WeatherDaily {
  time: string[];
  sunrise: string[];
  sunset: string[];
}
