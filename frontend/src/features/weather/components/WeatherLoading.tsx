
function WeatherLoading() {
  return (
    <div
      className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12"
      role="status"
      aria-label="Loading weather information"
      aria-live="polite"
    >
      {/* Left Column */}
      <div className="space-y-6 lg:col-span-8">
        {/* Current Weather Skeleton */}
        <div className="animate-pulse rounded-xl border border-slate bg-surface p-5 sm:p-6 lg:p-8">
          <div className="h-4 w-28 rounded bg-slate" />
          <div className="mt-3 h-7 w-48 max-w-full rounded bg-slate" />
          <div className="mt-2 h-4 w-36 max-w-full rounded bg-slate" />

          <div className="mt-8 flex flex-col justify-between gap-8 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-full bg-slate" />
              <div className="space-y-3">
                <div className="h-5 w-32 rounded bg-slate" />
                <div className="h-3 w-40 rounded bg-slate" />
              </div>
            </div>

            <div className="space-y-3">
              <div className="h-16 w-36 rounded bg-slate" />
              <div className="h-4 w-28 rounded bg-slate" />
            </div>
          </div>

          <div className="mt-8 border-t border-slate pt-4">
            <div className="h-3 w-24 rounded bg-slate" />
            <div className="mt-2 h-4 w-40 rounded bg-slate" />
          </div>
        </div>

        {/* Temperature Chart Skeleton */}
        <div className="animate-pulse rounded-xl border border-slate bg-marine p-5 sm:p-6">
          <div className="h-5 w-40 rounded bg-slate" />
          <div className="mt-2 h-3 w-56 max-w-full rounded bg-slate" />
          <div className="mt-6 h-56 rounded-lg bg-surface" />
        </div>
      </div>

      {/* Right Column */}
      <div className="space-y-6 lg:col-span-4">
        {/* Weather Details Skeleton */}
        <div className="animate-pulse">
          <div className="mb-4 h-5 w-36 rounded bg-slate" />

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="min-h-28 rounded-xl border border-slate bg-surface p-4 sm:min-h-32 sm:p-5"
              >
                <div className="h-4 w-20 rounded bg-slate" />
                <div className="mt-8 h-6 w-24 max-w-full rounded bg-slate" />
              </div>
            ))}
          </div>
        </div>

        {/* Additional Information Skeleton */}
        <div className="animate-pulse rounded-xl border border-slate bg-marine p-4 sm:p-5">
          <div className="h-5 w-48 max-w-full rounded bg-slate" />

          <div className="mt-5 space-y-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="flex items-center gap-3 rounded-xl border border-slate bg-surface p-4"
              >
                <div className="h-8 w-8 shrink-0 rounded-full bg-slate" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-24 rounded bg-slate" />
                  <div className="h-5 w-32 max-w-full rounded bg-slate" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Hourly Forecast Skeleton */}
      <div className="animate-pulse rounded-xl border border-slate bg-marine p-5 lg:col-span-12">
        <div className="h-5 w-36 rounded bg-slate" />

        <div className="mt-5 flex gap-3 overflow-hidden">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-28 min-w-24 flex-1 rounded-xl bg-surface"
            />
          ))}
        </div>
      </div>

      <span className="sr-only">
        Retrieving weather information...
      </span>
    </div>
  );
}

export default WeatherLoading;
