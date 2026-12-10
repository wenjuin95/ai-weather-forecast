
import type { WeatherData } from "../../../types/weather";
import { getWeatherCondition } from "../../../utils/weather-condition";

interface HourlyForecastProps {
  weather: WeatherData;
}

function HourlyForecast({ weather }: HourlyForecastProps) {
  const hourly = weather.hourly;

  const forecastHours = hourly.time.map((time, index) => {
    const condition = getWeatherCondition(hourly.weather_code[index]);

    return {
      time,
      condition,
      temperature: hourly.temperature_2m[index],
      feelsLike: hourly.apparent_temperature[index],
      rainProbability: hourly.precipitation_probability[index],
      windSpeed: hourly.wind_speed_10m[index],
    };
  });

  return (
    <section className="mt-6 rounded-xl border border-slate bg-marine p-5 sm:p-6">
      <div>
        <h3 className="text-lg font-semibold text-white">
          Hourly Forecast
        </h3>

        <p className="mt-1 text-sm text-gray-muted">
          Weather forecast for the next 24 hours
        </p>
      </div>

      {/* Mobile: Vertical scrolling list */}
      <div className="mt-5 max-h-[420px] space-y-3 overflow-y-auto pr-2 sm:hidden">
        {forecastHours.map((hour, index) => (
          <div
            key={hour.time}
            className="rounded-xl border border-slate bg-surface p-3"
          >
            <div className="flex items-center gap-3">
              {/* Weather Icon */}
              <span
                className="shrink-0 text-3xl"
                role="img"
                aria-label={hour.condition.description}
              >
                {hour.condition.icon}
              </span>

              {/* Time and Condition */}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white">
                  {index === 0
                    ? "Now"
                    : new Date(hour.time).toLocaleTimeString([], {
                        hour: "numeric",
                        hour12: true,
                      })}
                </p>

                <p className="truncate text-xs text-gray-muted">
                  {hour.condition.description}
                </p>
              </div>

              {/* Temperature */}
              <div className="shrink-0 text-right">
                <p className="text-xl font-bold text-white">
                  {Math.round(hour.temperature)}°C
                </p>

                <p className="text-xs text-gray-muted">
                  Feels {Math.round(hour.feelsLike)}°
                </p>
              </div>
            </div>

            {/* Additional Weather Details */}
            <div className="mt-3 flex items-center justify-between border-t border-slate pt-3 text-xs">
              <p className="text-blue-300">
                💧 {hour.rainProbability}% rain
              </p>

              <p className="text-gray-text">
                💨 {hour.windSpeed} km/h
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop: Horizontal forecast cards */}
      <div className="mt-5 hidden gap-3 overflow-x-auto pb-3 sm:flex">
        {forecastHours.map((hour, index) => (
          <div
            key={hour.time}
            className="min-w-[140px] shrink-0 rounded-xl border border-slate bg-surface p-4 text-center"
          >
            <p className="text-sm font-medium text-gray-text">
              {index === 0
                ? "Now"
                : new Date(hour.time).toLocaleTimeString([], {
                    hour: "numeric",
                    hour12: true,
                  })}
            </p>

            <span
              className="mt-3 block text-3xl"
              role="img"
              aria-label={hour.condition.description}
            >
              {hour.condition.icon}
            </span>

            <p className="mt-2 min-h-10 text-xs text-gray-text">
              {hour.condition.description}
            </p>

            <p className="mt-2 text-2xl font-bold text-white">
              {Math.round(hour.temperature)}°
            </p>

            <p className="mt-1 text-xs text-gray-muted">
              Feels {Math.round(hour.feelsLike)}°
            </p>

            <div className="mt-4 border-t border-slate pt-3 text-xs">
              <p className="text-blue-300">
                💧 {hour.rainProbability}%
              </p>

              <p className="mt-2 text-gray-text">
                💨 {hour.windSpeed} km/h
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default HourlyForecast;
