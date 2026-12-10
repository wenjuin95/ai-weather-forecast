
import type { WeatherData } from "../../../types/weather";

interface WeatherDetailsProps {
  weather: WeatherData;
}

function WeatherDetails({ weather }: WeatherDetailsProps) {
  const details = [
    {
      label: "Humidity",
      value: `${weather.current.relative_humidity_2m}%`,
      icon: "💧",
    },
    {
      label: "Precipitation",
      value: `${weather.current.precipitation} ${weather.current_units.precipitation}`,
      icon: "🌧️",
    },
    {
      label: "Wind Speed",
      value: `${weather.current.wind_speed_10m} ${weather.current_units.wind_speed_10m}`,
      icon: "💨",
    },
    {
      label: "UV Index",
      value: weather.current.uv_index.toFixed(1),
      icon: "☀️",
    },
  ];

  return (
    <section aria-labelledby="weather-details-heading">
      <div className="mb-4">
        <h3
          id="weather-details-heading"
          className="text-lg font-semibold text-white"
        >
          Weather Details
        </h3>

        <p className="mt-1 text-sm text-gray-muted">
          Current environmental conditions
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:gap-4">
        {details.map((detail) => (
          <div
            key={detail.label}
            className="flex min-h-28 flex-col justify-between rounded-xl border border-slate bg-surface p-4 transition-colors hover:border-gray-muted sm:min-h-32 sm:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <dt className="text-xs text-gray-muted sm:text-sm">
                {detail.label}
              </dt>

              <span
                className="text-xl"
                aria-hidden="true"
              >
                {detail.icon}
              </span>
            </div>

            <dd className="mt-4 wrap-break-word text-lg font-semibold text-white sm:text-xl">
              {detail.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default WeatherDetails;
