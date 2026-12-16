import { useEffect, useState } from "react";
import type { Location, WeatherData } from "../../../types/weather";
import { getWeatherCondition } from "../../../utils/weather-condition";

interface CurrentWeatherProps {
  weather: WeatherData;
  location: Location;
}

function formatLocationName(name: string): string {
  return name.replace(/\s+City$/i, "");
}

function CurrentWeather({ weather, location }: CurrentWeatherProps) {
  const [imgError, setImgError] = useState(false);

  const condition = getWeatherCondition(
    weather.current.condition.iconBaseUri,
    weather.current.condition.description,
    { dark: true, format: "svg" }, // set dark: false if your card uses a light background
  );

  useEffect(() => {
    setImgError(false);
  }, [condition.iconUrl]);

  const locationDescription = [location.admin1, location.country]
    .filter(Boolean)
    .join(", ");

  const temperature = Math.round(weather.current.temperatureC);
  const feelsLike = Math.round(weather.current.feelsLikeC);
  const updatedTime = new Date(weather.current.time);

  return (
    <section
      aria-labelledby="current-weather-heading"
      className="relative overflow-hidden rounded-2xl border border-border-subtle bg-surface/80 p-6 shadow-xl shadow-black/30 backdrop-blur-md sm:p-8"
    >
      {/* Subtle top-right ambient glow */}
      <div
        className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-accent/10 blur-3xl"
        aria-hidden="true"
      />

      {/* Location Header */}
      <div className="relative flex flex-wrap items-start justify-between gap-2">
        <div>
          <span className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
            Current Conditions
          </span>

          <h3
            id="current-weather-heading"
            className="mt-1 text-2xl font-bold text-text-primary sm:text-3xl"
          >
            {formatLocationName(location.name)}
          </h3>

          {locationDescription && (
            <p className="mt-0.5 text-sm text-gray-text">
              {locationDescription}
            </p>
          )}
        </div>

        {/* Live Timestamp Pill */}
        <div className="rounded-lg border border-border-subtle bg-surface-elevated/80 px-3 py-1.5 text-right">
          <span className="block text-[10px] font-medium uppercase tracking-wider text-gray-muted">
            Updated
          </span>
          <time
            className="font-mono text-xs text-gray-text tabular-nums"
            dateTime={updatedTime.toISOString()}
          >
            {updatedTime.toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </time>
        </div>
      </div>

      {/* Main Weather Information */}
      <div
        className="relative mt-8 flex flex-col justify-between gap-6 border-t border-border-subtle pt-6 sm:flex-row sm:items-center"
        aria-label="Current weather conditions"
      >
        {/* Weather Condition */}
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-border-subtle bg-surface-elevated shadow-inner sm:h-20 sm:w-20">
            {condition.iconUrl && !imgError ? (
              <img
                src={condition.iconUrl}
                alt={condition.description}
                className="h-11 w-11 object-contain sm:h-14 sm:w-14"
                onError={() => setImgError(true)}
              />
            ) : (
              <span
                role="img"
                aria-label={condition.description}
                className="text-4xl sm:text-5xl"
              >
                🌡️
              </span>
            )}
          </div>

          <div>
            <p className="text-lg font-semibold text-text-primary sm:text-xl">
              {condition.description}
            </p>
            <p className="mt-0.5 text-sm text-gray-muted">
              Local sky &amp; thermal state
            </p>
          </div>
        </div>

        {/* Temperature Readout */}
        <div className="sm:text-right">
          <p
            className="font-mono text-5xl font-bold tracking-tight text-text-primary tabular-nums sm:text-6xl"
            aria-label={`Temperature ${temperature} degrees Celsius`}
          >
            {temperature}
            <span className="text-3xl font-normal text-accent sm:text-4xl">
              °C
            </span>
          </p>

          <p
            className="mt-1.5 font-mono text-sm text-gray-text tabular-nums"
            aria-label={`Feels like ${feelsLike} degrees Celsius`}
          >
            Feels like{" "}
            <span className="font-medium text-text-primary">{feelsLike}°C</span>
          </p>
        </div>
      </div>
    </section>
  );
}

export default CurrentWeather;