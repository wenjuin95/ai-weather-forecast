export interface WeatherConditionDisplay {
  description: string;
  iconUrl: string;
}

/**
 * Build Google Weather API icon URL from iconBaseUri.
 * Defaults to light theme SVG when iconBaseUri is present.
 */
export function getWeatherCondition(
  iconBaseUri: string | undefined,
  description: string,
  options: { dark?: boolean; format?: "svg" | "png" } = {},
): WeatherConditionDisplay {
  const { dark = false, format = "svg" } = options;
  const trimmedUri = iconBaseUri?.trim();

  return {
    description: description || "Unknown Weather Condition",
    iconUrl: trimmedUri
      ? `${trimmedUri}${dark ? "_dark" : ""}.${format}`
      : "",
  };
}