import type { Location, WeatherData } from "../../../types/weather";
import { getWeatherCondition } from "../../../utils/weather-condition";

interface CurrentWeatherProps {
  weather: WeatherData;
  location: Location;
}

function CurrentWeather({ weather, location }: CurrentWeatherProps) {
  const condition = getWeatherCondition(
    weather.current.condition.type,
    weather.current.condition.description,
  );

  const locationDescription = [
    location.admin1,
    location.country,
  ]
    .filter(Boolean)
    .join(", ");

  const temperature = Math.round(weather.current.temperatureC);
  const feelsLike = Math.round(weather.current.feelsLikeC);

  const updatedTime = new Date(weather.current.time);

  return (
    <section
      aria-labelledby="current-weather-heading"
      className="rounded-xl border border-slate bg-surface p-5 sm:p-6 lg:p-8"
    >
      {/* Location */}
      <div>
        <p className="text-sm text-gray-muted">
          Current Weather
        </p>

        <h3
          id="current-weather-heading"
          className="mt-1 text-xl font-semibold text-white sm:text-2xl"
        >
          {location.name}
        </h3>

        {locationDescription && (
          <p className="mt-1 text-sm text-gray-muted">
            {locationDescription}
          </p>
        )}
      </div>

      {/* Main Weather Information */}
      <div
        className="mt-8 flex flex-col justify-between gap-8 sm:flex-row sm:items-center"
        aria-label="Current weather conditions"
      >
        {/* Weather Condition */}
        <div className="flex items-center gap-4">
          <span
            className="text-6xl sm:text-7xl"
            role="img"
            aria-label={condition.description}
          >
            {condition.icon}
          </span>

          <div>
            <p className="text-base font-semibold text-white sm:text-lg">
              {condition.description}
            </p>

            <p className="mt-1 text-sm text-gray-muted">
              Current weather condition
            </p>
          </div>
        </div>

        {/* Temperature */}
        <div>
          <p
            className="text-6xl font-bold tracking-tight text-white sm:text-7xl"
            aria-label={`Temperature ${temperature} degrees Celsius`}
          >
            {temperature}°C
          </p>

          <p
            className="mt-2 text-sm text-gray-text"
            aria-label={`Feels like ${feelsLike} degrees Celsius`}
          >
            Feels like {feelsLike}°C
          </p>
        </div>
      </div>

      {/* Last Updated */}
      <div className="mt-8 border-t border-slate pt-4">
        <p className="text-xs text-gray-muted">
          Last updated
        </p>

        <time
          className="mt-1 block text-sm text-gray-text"
          dateTime={updatedTime.toISOString()}
        >
          {updatedTime.toLocaleString()}
        </time>
      </div>
    </section>
  );
}

export default CurrentWeather;
