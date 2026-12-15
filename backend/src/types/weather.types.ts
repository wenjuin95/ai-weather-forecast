/**
 * Weather condition information supplied by Google Weather API.
 */
export interface WeatherCondition {
  type: string;
  description: string;
  iconBaseUri?: string;
}

/**
 * Current weather measurements.
 */
export interface WeatherCurrent {
  time: string;
  temperatureC: number;
  feelsLikeC: number;
  humidity: number;
  precipitationMm: number;
  condition: WeatherCondition;
  windSpeedKmh: number;
  windDirectionDegrees: number | null;
  uvIndex: number;
  visibilityKm: number | null;
  pressureHpa: number | null;
}

/**
 * Hourly weather forecast measurements.
 */
export interface WeatherHourly {
  time: string;
  temperatureC: number;
  feelsLikeC: number;
  humidity: number;
  precipitationProbability: number;
  precipitationMm: number;
  condition: WeatherCondition;
  windSpeedKmh: number;
}

/**
 * Daily sunrise and sunset information.
 */
export interface WeatherDaily {
  sunrise: string | null;
  sunset: string | null;
}

/**
 * Normalized weather data returned by the backend.
 */
export interface WeatherApiResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  current: WeatherCurrent;
  hourly: WeatherHourly[];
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
