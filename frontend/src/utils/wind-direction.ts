/**
 * Convert wind direction degrees into a 16-point compass direction.
 */
export function getWindDirection(degrees: number): string {
  const directions = [
    "N",
    "NNE",
    "NE",
    "ENE",
    "E",
    "ESE",
    "SE",
    "SSE",
    "S",
    "SSW",
    "SW",
    "WSW",
    "W",
    "WNW",
    "NW",
    "NNW",
  ];

  const normalizedDegrees = ((degrees % 360) + 360) % 360;

  const index = Math.round(normalizedDegrees / 22.5) % 16;

  return directions[index];
}
