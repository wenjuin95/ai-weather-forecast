import { useEffect, useState } from "react";

import {
  searchLocations,
  getCurrentWeather,
} from "./services/weather.service";

import type {
  Location as WeatherLocation,
  WeatherData,
} from "./types/weather";

import LocationSearch from "./features/weather/components/LocationSearch";
import LocationResults from "./features/weather/components/LocationResults";
import CurrentWeather from "./features/weather/components/CurrentWeather";
import WeatherDetails from "./features/weather/components/WeatherDetails";
import HourlyForecast from "./features/weather/components/HourlyForecast";
import TemperatureChart from "./features/weather/components/TemperatureChart";
import AdditionalWeatherDetails from "./features/weather/components/AdditionalWeatherDetails";
import WeatherLoading from "./features/weather/components/WeatherLoading";
import FloatingAssistant from "./features/chat/components/FloatingAssistant";

const STORAGE_KEY = "ai-weather-chatbot-last-location";

function App() {
  // Location search state
  const [query, setQuery] = useState("");
  const [locations, setLocations] = useState<WeatherLocation[]>([]);
  const [selectedLocation, setSelectedLocation] =
    useState<WeatherLocation | null>(() => {
      try {
        const savedLocation = localStorage.getItem(STORAGE_KEY);
        return savedLocation
          ? (JSON.parse(savedLocation) as WeatherLocation)
          : null;
      } catch {
        return null;
      }
    });

  // Weather data state
  const [weather, setWeather] = useState<WeatherData | null>(null);

  // Loading and error states
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingWeather, setIsLoadingWeather] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [weatherError, setWeatherError] = useState("");

  // Floating Assistant state
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);

  // Restore weather data for the saved location
  useEffect(() => {
    if (!selectedLocation) {
      return;
    }

    const savedLocation = selectedLocation;
    let isCancelled = false;

    async function fetchSavedLocationWeather() {
      setIsLoadingWeather(true);
      setWeatherError("");

      try {
        const result = await getCurrentWeather(
          savedLocation.latitude,
          savedLocation.longitude,
        );

        if (!isCancelled) {
          setWeather(result);
        }
      } catch (err) {
        if (!isCancelled) {
          setWeatherError(
            err instanceof Error
              ? err.message
              : "Unable to retrieve weather.",
          );
        }
      } finally {
        if (!isCancelled) {
          setIsLoadingWeather(false);
        }
      }
    }

    void fetchSavedLocationWeather();

    return () => {
      isCancelled = true;
    };
  }, []);

  // Save the selected location to localStorage
  useEffect(() => {
    try {
      if (selectedLocation) {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(selectedLocation),
        );
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch (err) {
      console.error("Unable to save the selected location:", err);
    }
  }, [selectedLocation]);

  // Search for locations
  async function handleSearch() {
    if (query.trim().length < 2) {
      setSearchError("Please enter at least 2 characters.");
      return;
    }

    setSearchError("");
    setWeatherError("");
    setWeather(null);
    setSelectedLocation(null);
    setLocations([]);
    setIsSearching(true);

    try {
      const results = await searchLocations(query.trim());
      setLocations(results);

      if (results.length === 0) {
        setSearchError("No matching locations found.");
      }
    } catch (err) {
      setSearchError(
        err instanceof Error
          ? err.message
          : "Unable to search locations.",
      );
    } finally {
      setIsSearching(false);
    }
  }

  // Retrieve weather for the selected location
  async function handleSelectLocation(location: WeatherLocation) {
    setSearchError("");
    setWeatherError("");
    setWeather(null);
    setSelectedLocation(location);
    setLocations([]);
    setIsLoadingWeather(true);

    try {
      const result = await getCurrentWeather(
        location.latitude,
        location.longitude,
      );

      setWeather(result);
    } catch (err) {
      setWeatherError(
        err instanceof Error
          ? err.message
          : "Unable to retrieve weather.",
      );
    } finally {
      setIsLoadingWeather(false);
    }
  }

  function handleRetryWeather() {
    if (!selectedLocation || isLoadingWeather) {
      return;
    }
    handleSelectLocation(selectedLocation);
  }

  return (
    <div className="min-h-screen text-gray-text selection:bg-accent/20 selection:text-accent">
      {/* Main Container */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        {/* Top Header & Search Bar Area */}
        <header className="rounded-2xl border border-border-subtle bg-surface/80 p-5 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-7">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="inline-block h-2 w-2 rounded-full bg-accent shadow-[0_0_10px_var(--color-accent)]" />
                <span className="font-mono text-xs font-medium uppercase tracking-wider text-accent">
                  Atmospheric Telemetry
                </span>
              </div>
              <h1 className="mt-1 text-xl font-bold text-text-primary sm:text-2xl">
                Weather Dashboard
              </h1>
              <p className="mt-1 text-sm text-gray-text">
                Search any city worldwide for real-time conditions and AI insights.
              </p>
            </div>
          </div>

          {/* Location Search */}
          <div className="mt-5">
            <LocationSearch
              query={query}
              onQueryChange={setQuery}
              onSearch={handleSearch}
              isSearching={isSearching}
            />
          </div>

          {/* Location Search Results */}
          <LocationResults
            locations={locations}
            onSelectLocation={handleSelectLocation}
          />

          {/* Location Search Error */}
          {searchError && (
            <div
              role="alert"
              className="mt-4 flex items-center gap-2.5 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300"
            >
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-red-400" />
              {searchError}
            </div>
          )}

          {/* Weather Retrieval Error */}
          {weatherError && (
            <div
              role="alert"
              className="mt-4 flex flex-col gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-2.5 text-sm text-red-300">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-red-400" />
                <p>{weatherError}</p>
              </div>

              <button
                type="button"
                onClick={handleRetryWeather}
                disabled={isLoadingWeather}
                className="shrink-0 rounded-lg border border-red-400/30 bg-red-500/10 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-red-200 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Try Again
              </button>
            </div>
          )}
        </header>

        {/* Weather Loading State */}
        {isLoadingWeather && (
          <div className="mt-6">
            <WeatherLoading />
          </div>
        )}

        {/* Active Weather Bento Grid */}
        {weather && selectedLocation && (
          <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Column - Main Weather & Chart */}
            <div className="space-y-6 lg:col-span-8">
              <CurrentWeather
                weather={weather}
                location={selectedLocation}
              />

              <TemperatureChart weather={weather} />
            </div>

            {/* Right Column - Weather Metrics */}
            <div className="space-y-6 lg:col-span-4">
              <WeatherDetails weather={weather} />

              <AdditionalWeatherDetails weather={weather} />
            </div>

            {/* Full Width - Hourly Forecast */}
            <div className="lg:col-span-12">
              <HourlyForecast weather={weather} />
            </div>
          </section>
        )}

        {/* Modern Empty State */}
        {!weather &&
          !isLoadingWeather &&
          locations.length === 0 &&
          !searchError &&
          !weatherError && (
            <section className="relative mt-6 flex min-h-80 flex-col items-center justify-center overflow-hidden rounded-2xl border border-border-subtle bg-surface/60 p-8 text-center backdrop-blur-md">
              {/* Ambient center glow */}
              <div
                className="pointer-events-none absolute h-40 w-40 rounded-full bg-accent/10 blur-3xl"
                aria-hidden="true"
              />

              <div
                className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-border-strong bg-surface-elevated text-3xl shadow-inner"
                aria-hidden="true"
              >
                🌤️
              </div>

              <h2 className="mt-5 text-lg font-semibold text-text-primary">
                No Location Selected
              </h2>

              <p className="mt-2 max-w-md text-sm leading-relaxed text-gray-text">
                Enter a city name in the search bar above to inspect live
                temperature telemetry, atmospheric metrics, and hourly forecasts.
              </p>
            </section>
          )}
      </main>

      <FloatingAssistant
        isOpen={isAssistantOpen}
        onToggle={() => setIsAssistantOpen((previous) => !previous)}
        onClose={() => setIsAssistantOpen(false)}
        location={selectedLocation}
      />
    </div>
  );
}

export default App;
