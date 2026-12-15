import type { WeatherData } from "../../../types/weather";

interface WeatherDetailsProps {
  weather: WeatherData;
}

function WeatherDetails({ weather }: WeatherDetailsProps) {
  const details = [
    {
      label: "Humidity",
      value: `${weather.current.humidity}%`,
      icon: "💧",
    },
    {
      label: "Precipitation",
      value: `${weather.current.precipitationMm} mm`,
      icon: "🌧️",
    },
    {
      label: "Wind Speed",
      value: `${weather.current.windSpeedKmh} km/h`,
      icon: "💨",
    },
    {
      label: "UV Index",
      value: weather.current.uvIndex.toFixed(1),
      icon: "☀️",
    },
  ];

  return (
    <section
      aria-labelledby="weather-details-heading"
      className="rounded-2xl border border-border-subtle bg-surface/80 p-5 shadow-xl shadow-black/30 backdrop-blur-md sm:p-6"
    >
      <div className="mb-4">
        <h3
          id="weather-details-heading"
          className="text-lg font-semibold text-text-primary"
        >
          Atmospheric Metrics
        </h3>

        <p className="mt-0.5 text-xs text-gray-muted">
          Real-time environmental measurements
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-3">
        {details.map((detail) => (
          <div
            key={detail.label}
            className="flex min-h-28 flex-col justify-between rounded-xl border border-border-subtle bg-surface-elevated/70 p-4 transition hover:border-border-strong hover:bg-surface-elevated"
          >
            <div className="flex items-center justify-between gap-2">
              <dt className="text-[11px] font-medium uppercase tracking-wider text-gray-muted">
                {detail.label}
              </dt>

              <span
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-surface text-sm"
                aria-hidden="true"
              >
                {detail.icon}
              </span>
            </div>

            <dd className="mt-3 font-mono text-lg font-semibold text-text-primary tabular-nums sm:text-xl">
              {detail.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default WeatherDetails;
