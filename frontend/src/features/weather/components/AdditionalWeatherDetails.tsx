
import type { WeatherData } from "../../../types/weather";
import { getWindDirection } from "../../../utils/wind-direction";

interface AdditionalWeatherDetailsProps {
  weather: WeatherData;
}

function AdditionalWeatherDetails({
  weather,
}: AdditionalWeatherDetailsProps) {
  const current = weather.current;
  const daily = weather.daily;

  const windDirection = getWindDirection(
    current.windDirectionDegrees,
  );

  function formatLocalTime(dateTime: string | null): string {
    if (!dateTime) {
      return "Unavailable";
    }

    const date = new Date(dateTime);

    if (Number.isNaN(date.getTime())) {
      return "Unavailable";
    }

    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: weather.timezone,
    });
  }

  const details = [
    {
      label: "Sunrise",
      value: formatLocalTime(daily.sunrise),
      icon: "🌅",
    },
    {
      label: "Sunset",
      value: formatLocalTime(daily.sunset),
      icon: "🌇",
    },
    {
      label: "Wind Direction",
      value: `${windDirection} · ${current.windDirectionDegrees}°`,
      icon: "🧭",
    },
    {
      label: "Visibility",
      value:
        current.visibilityKm === null
          ? "Unavailable"
          : `${current.visibilityKm.toFixed(2)} km`,
      icon: "👁️",
    },
    {
      label: "Atmospheric Pressure",
      value:
        current.pressureHpa === null
          ? "Unavailable"
          : `${current.pressureHpa.toFixed(1)} hPa`,
      icon: "🌡️",
    },
  ];

  return (
    <section className="rounded-xl border border-slate bg-marine p-4 sm:p-5">
      <div>
        <h3 className="text-lg font-semibold text-white">
          Additional Weather Information
        </h3>

        <p className="mt-1 text-xs text-gray-muted sm:text-sm">
          More details about local weather conditions
        </p>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {details.map((detail) => (
          <div
            key={detail.label}
            className="flex min-w-0 items-center gap-3 rounded-xl border border-slate bg-surface p-3 transition-colors hover:border-gray-muted sm:p-4"
          >
            <span
              className="shrink-0 text-2xl"
              role="img"
              aria-hidden="true"
            >
              {detail.icon}
            </span>

            <div className="min-w-0">
              <p className="text-xs text-gray-muted">
                {detail.label}
              </p>

              <p className="mt-1 wrap-break-word text-base font-semibold text-white sm:text-lg">
                {detail.value}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default AdditionalWeatherDetails;
