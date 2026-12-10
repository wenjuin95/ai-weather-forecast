/**
 * Units returned by Open-Meteo for current weather data.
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
 * Current weather measurements returned by Open-Meteo.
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
 * Complete weather API response from Open-Meteo.
 */
export interface WeatherApiResponse {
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
 * A location returned by the Open-Meteo Geocoding API.
 */
export interface GeocodingLocation {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  feature_code?: string;
  country_code?: string;
  country?: string;
  admin1?: string;
  admin2?: string;
  timezone?: string;
  population?: number;
}

/**
 * Geocoding API response.
 */
export interface GeocodingApiResponse {
  results?: GeocodingLocation[];
}

/**
 * Units returned by Open-Meteo for hourly forecast data.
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
 * Hourly weather measurements returned by Open-Meteo.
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
 * Units returned by Open-Meteo for daily forecast data.
 */
export interface WeatherDailyUnits {
  time: string;
  sunrise: string;
  sunset: string;
}

/**
 * Daily weather measurements returned by Open-Meteo.
 */
export interface WeatherDaily {
  time: string[];
  sunrise: string[];
  sunset: string[];
}
