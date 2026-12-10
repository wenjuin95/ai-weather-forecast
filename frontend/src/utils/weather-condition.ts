export interface WeatherCondition {
  description: string;
  icon: string;
}

/**
 * Convert Open-Meteo WMO weather codes into descriptions and icons.
 */
export function getWeatherCondition(code: number): WeatherCondition {
  const conditions: Record<number, WeatherCondition> = {
    0: { description: "Clear Sky", icon: "☀️" },
    1: { description: "Mainly Clear", icon: "🌤️" },
    2: { description: "Partly Cloudy", icon: "⛅" },
    3: { description: "Overcast", icon: "☁️" },
    45: { description: "Foggy", icon: "🌫️" },
    48: { description: "Depositing Rime Fog", icon: "🌫️" },
    51: { description: "Light Drizzle", icon: "🌦️" },
    53: { description: "Moderate Drizzle", icon: "🌦️" },
    55: { description: "Dense Drizzle", icon: "🌧️" },
    56: { description: "Light Freezing Drizzle", icon: "🌧️" },
    57: { description: "Dense Freezing Drizzle", icon: "🌧️" },
    61: { description: "Slight Rain", icon: "🌧️" },
    63: { description: "Moderate Rain", icon: "🌧️" },
    65: { description: "Heavy Rain", icon: "🌧️" },
    66: { description: "Light Freezing Rain", icon: "🌧️" },
    67: { description: "Heavy Freezing Rain", icon: "🌧️" },
    71: { description: "Slight Snowfall", icon: "🌨️" },
    73: { description: "Moderate Snowfall", icon: "🌨️" },
    75: { description: "Heavy Snowfall", icon: "❄️" },
    77: { description: "Snow Grains", icon: "❄️" },
    80: { description: "Slight Rain Showers", icon: "🌦️" },
    81: { description: "Moderate Rain Showers", icon: "🌧️" },
    82: { description: "Violent Rain Showers", icon: "⛈️" },
    85: { description: "Slight Snow Showers", icon: "🌨️" },
    86: { description: "Heavy Snow Showers", icon: "❄️" },
    95: { description: "Thunderstorm", icon: "⛈️" },
    96: { description: "Thunderstorm with Slight Hail", icon: "⛈️" },
    99: { description: "Thunderstorm with Heavy Hail", icon: "⛈️" },
  };

  return (
    conditions[code] ?? {
      description: "Unknown Weather Condition",
      icon: "🌡️",
    }
  );
}
