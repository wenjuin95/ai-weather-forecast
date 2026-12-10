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
    <div className="">
      {/* Main Dashboard */}
      <main className="mx-auto w-full">
        {/* Weather Dashboard */}
        <section className=" bg-marine p-4 sm:p-6 lg:p-8">
          <h2 className="text-lg font-semibold text-white sm:text-xl">
            Weather Dashboard
          </h2>

          <p className="mt-2 text-sm text-gray-text">
            Search for a location to view its current weather conditions.
          </p>

          {/* Location Search */}
          <LocationSearch
            query={query}
            onQueryChange={setQuery}
            onSearch={handleSearch}
            isSearching={isSearching}
          />

          {/* Location Search Results */}
          <LocationResults
            locations={locations}
            onSelectLocation={handleSelectLocation}
          />

          {/* Location Search Error */}
          {searchError && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-red-900 bg-red-950/30 p-3 text-sm text-red-300"
            >
              {searchError}
            </div>
          )}

          {/* Weather Retrieval Error */}
          {weatherError && (
            <div
              role="alert"
              className="mt-4 flex flex-col gap-3 rounded-lg border border-red-900 bg-red-950/30 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <p className="text-sm text-red-300">
                {weatherError}
              </p>

              <button
                type="button"
                onClick={handleRetryWeather}
                disabled={isLoadingWeather}
                className="shrink-0 rounded-lg border border-red-800 px-4 py-2 text-sm font-medium text-red-200 transition hover:bg-red-900/40 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Weather Loading State */}
          {isLoadingWeather && <WeatherLoading />}

          {/* Current Weather */}
          {weather && selectedLocation && (
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">

              {/* Left Column - Main Weather */}
              <div className="space-y-6 lg:col-span-8">
                <CurrentWeather
                  weather={weather}
                  location={selectedLocation}
                />

                <TemperatureChart weather={weather} />

              </div>

              {/* Right Column - Weather Details */}
              <div className="space-y-6 lg:col-span-4">
                <WeatherDetails weather={weather} />

                <AdditionalWeatherDetails weather={weather} />
              </div>

              {/* Full Width - Hourly Forecast */}
              <div className="lg:col-span-12">
                <HourlyForecast weather={weather} />
              </div>

            </div>
          )}

           {/* Initial State */}
           {!weather &&
             !isLoadingWeather &&
             locations.length === 0 &&
             !searchError &&
             !weatherError && (
               <div className="mt-6 flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate bg-surface p-6 text-center sm:min-h-72">
                 <div
                   className="flex h-16 w-16 items-center justify-center rounded-full bg-marine text-3xl"
                   aria-hidden="true"
                 >
                   🌤️
                 </div>

                 <h3 className="mt-5 text-lg font-semibold text-white">
                   Check the Weather
                 </h3>

                 <p className="mt-2 max-w-sm text-sm leading-relaxed text-gray-muted">
                   Search for a city or location above to explore current
                   weather conditions, temperature trends and hourly forecasts.
                 </p>
               </div>
           )}
        </section>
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
