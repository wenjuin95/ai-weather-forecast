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
 * Response from GET /api/weather/reverse.
 */
export interface ReverseGeocodingResponse {
  success: boolean;
  data: Location;
}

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
  windDirectionDegrees: number;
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
export interface WeatherData {
  latitude: number;
  longitude: number;
  timezone: string;
  current: WeatherCurrent;
  hourly: WeatherHourly[];
  daily: WeatherDaily;
}

/**
 * Response from GET /api/weather/current.
 */
export interface CurrentWeatherResponse {
  success: boolean;
  data: WeatherData;
}
