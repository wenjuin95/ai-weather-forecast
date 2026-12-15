import type { WeatherData } from "../../../types/weather";
import { getWeatherCondition } from "../../../utils/weather-condition";

interface HourlyForecastProps {
  weather: WeatherData;
}

function HourlyForecast({ weather }: HourlyForecastProps) {
  const forecastHours = weather.hourly.map((hour) => {
    const condition = getWeatherCondition(
      hour.condition.type,
      hour.condition.description,
    );

    return {
      time: hour.time,
      condition,
      temperature: hour.temperatureC,
      feelsLike: hour.feelsLikeC,
      rainProbability: hour.precipitationProbability,
      windSpeed: hour.windSpeedKmh,
    };
  });

  const formatHour = (time: string) =>
    new Date(time).toLocaleTimeString([], {
      hour: "numeric",
      hour12: true,
      timeZone: weather.timezone,
    });

  return (
    <section className="rounded-2xl border border-border-subtle bg-surface/80 p-5 shadow-xl shadow-black/30 backdrop-blur-md sm:p-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-text-primary">
            Hourly Forecast
          </h3>
          <p className="mt-0.5 text-sm text-gray-muted">
            24-hour temperature, precipitation, and wind outlook
          </p>
        </div>
      </div>

      {/* Mobile: Vertical scrolling list */}
      <div className="mt-5 max-h-[420px] space-y-2.5 overflow-y-auto pr-1 sm:hidden">
        {forecastHours.map((hour, index) => (
          <div
            key={hour.time}
            className={`rounded-xl border p-3.5 transition ${
              index === 0
                ? "border-accent/40 bg-accent-glow"
                : "border-border-subtle bg-surface-elevated/60"
            }`}
          >
            <div className="flex items-center gap-3">
              <span
                className="shrink-0 text-3xl"
                role="img"
                aria-label={hour.condition.description}
              >
                {hour.condition.icon}
              </span>

              <div className="min-w-0 flex-1">
                <p className="font-mono text-sm font-semibold text-text-primary">
                  {index === 0 ? "Now" : formatHour(hour.time)}
                </p>
                <p className="truncate text-xs text-gray-text">
                  {hour.condition.description}
                </p>
              </div>

              <div className="shrink-0 text-right">
                <p className="font-mono text-xl font-bold text-text-primary tabular-nums">
                  {Math.round(hour.temperature)}°C
                </p>
                <p className="font-mono text-xs text-gray-muted tabular-nums">
                  Feels {Math.round(hour.feelsLike)}°
                </p>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-border-subtle pt-2.5 font-mono text-xs tabular-nums">
              <p className="text-accent">💧 {hour.rainProbability}% rain</p>
              <p className="text-gray-text">💨 {hour.windSpeed} km/h</p>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop: Horizontal forecast cards */}
      <div className="mt-5 hidden gap-3 overflow-x-auto pb-2 sm:flex">
        {forecastHours.map((hour, index) => (
          <div
            key={hour.time}
            className={`min-w-[138px] shrink-0 rounded-xl border p-4 text-center transition ${
              index === 0
                ? "border-accent/40 bg-accent-glow shadow-sm"
                : "border-border-subtle bg-surface-elevated/60 hover:border-border-strong hover:bg-surface-elevated"
            }`}
          >
            <p
              className={`font-mono text-xs font-semibold uppercase tracking-wider ${
                index === 0 ? "text-accent" : "text-gray-text"
              }`}
            >
              {index === 0 ? "Now" : formatHour(hour.time)}
            </p>

            <span
              className="mt-3 block text-3xl"
              role="img"
              aria-label={hour.condition.description}
            >
              {hour.condition.icon}
            </span>

            <p className="mt-2 line-clamp-2 min-h-8 text-xs text-gray-text">
              {hour.condition.description}
            </p>

            <p className="mt-2 font-mono text-2xl font-bold text-text-primary tabular-nums">
              {Math.round(hour.temperature)}°
            </p>

            <p className="mt-0.5 font-mono text-xs text-gray-muted tabular-nums">
              Feels {Math.round(hour.feelsLike)}°
            </p>

            <div className="mt-3.5 space-y-1.5 border-t border-border-subtle pt-3 font-mono text-xs tabular-nums">
              <p className="text-accent">💧 {hour.rainProbability}%</p>
              <p className="text-gray-text">💨 {hour.windSpeed} km/h</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default HourlyForecast;
