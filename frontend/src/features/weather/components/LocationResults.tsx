
import type { Location } from "../../../types/weather";

interface LocationResultsProps {
  locations: Location[];
  onSelectLocation: (location: Location) => void;
}

function LocationResults({
  locations,
  onSelectLocation,
}: LocationResultsProps) {
  if (locations.length === 0) {
    return null;
  }

  return (
    <section
      className="mt-5"
      aria-labelledby="location-results-heading"
    >
      <div className="mb-3 flex items-center justify-between">
        <h3
          id="location-results-heading"
          className="text-sm font-semibold text-white"
        >
          Search Results
        </h3>

        <span
          className="text-xs text-gray-muted"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {locations.length} locations found
        </span>
      </div>

      <div className="space-y-2">
        {locations.map((location) => {
          const locationDescription = [
            location.admin1,
            location.country,
          ]
            .filter(Boolean)
            .join(", ");

          return (
            <button
              key={location.id}
              type="button"
              onClick={() => onSelectLocation(location)}
              aria-label={`View weather for ${location.name}${locationDescription ? `, ${locationDescription}` : ""}`}
              className="group flex w-full items-center justify-between gap-3 rounded-xl border border-slate bg-surface p-4 text-left transition hover:border-marine-light hover:bg-marine-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-marine"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold text-white">
                  {location.name}
                </p>

                <p className="mt-1 truncate text-xs text-gray-muted">
                  {locationDescription}
                </p>
              </div>

              <span
                className="shrink-0 text-gray-muted transition group-hover:translate-x-1 group-hover:text-white"
                aria-hidden="true"
              >
                →
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export default LocationResults;
