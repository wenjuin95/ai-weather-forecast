export interface WeatherConditionDisplay {
  description: string;
  icon: string;
}

/**
 * Convert Google Weather API condition types into display icons.
 * The description comes directly from Google Weather API.
 */
export function getWeatherCondition(
  type: string,
  description: string,
): WeatherConditionDisplay {
  const icons: Record<string, string> = {
    CLEAR: "☀️",
    MOSTLY_CLEAR: "🌤️",
    PARTLY_CLOUDY: "⛅",
    MOSTLY_CLOUDY: "🌥️",
    CLOUDY: "☁️",

    WINDY: "💨",
    WIND_AND_RAIN: "🌧️",

    LIGHT_RAIN: "🌦️",
    LIGHT_RAIN_SHOWERS: "🌦️",
    CHANCE_OF_RAIN: "🌦️",
    SCATTERED_SHOWERS: "🌦️",
    SCATTERED_THUNDERSTORMS: "⛈️",
    RAIN: "🌧️",
    LIGHT_TO_MODERATE_RAIN: "🌧️",
    MODERATE_TO_HEAVY_RAIN: "🌧️",
    HEAVY_RAIN: "🌧️",
    RAIN_SHOWERS: "🌧️",

    LIGHT_SNOW: "🌨️",
    SNOW: "❄️",
    HEAVY_SNOW: "❄️",
    SNOW_SHOWERS: "🌨️",
    SLEET: "🌨️",
    HAIL: "🌨️",

    FOG: "🌫️",
    HAZE: "🌫️",
    SMOKE: "🌫️",
    DUST: "🌫️",

    THUNDERSTORM: "⛈️",
    THUNDERSHOWER: "⛈️",
    STRONG_THUNDERSTORMS: "⛈️",
  };

  return {
    description: description || "Unknown Weather Condition",
    icon: icons[type] ?? "🌡️",
  };
}
