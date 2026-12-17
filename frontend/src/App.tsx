import { useEffect, useState } from "react";

import {
  searchLocations,
  getCurrentWeather,
  reverseGeocode,
} from "./services/weather.service";
import { getCurrentLocation } from "./services/geolocation.service";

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
import { recordVisit } from "./services/visitor.service";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLocationCrosshairs } from "@fortawesome/free-solid-svg-icons";

const STORAGE_KEY = "ai-weather-chatbot-last-location";
const AUTO_DETECT_STORAGE_KEY = "ai-weather-chatbot-auto-detect";

function App() {
  // Location search state
  const [query, setQuery] = useState("");
  const [autoDetectLocation, setAutoDetectLocation] = useState<boolean>(
    () => localStorage.getItem(AUTO_DETECT_STORAGE_KEY) !== "false",
  );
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
  type LocationSource = "current" | "selected" | "saved" | null;
  const [locationSource, setLocationSource] = useState<LocationSource>(selectedLocation ? "saved" : null);
  const [gpsDetails, setGpsDetails] = useState<{
    latitude: number;
    longitude: number;
    accuracy: number;
  } | null>(null);

  // Weather data state
  const [weather, setWeather] = useState<WeatherData | null>(null);

  // Loading, error, and retry states
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingWeather, setIsLoadingWeather] = useState(false);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [shouldRetryLocationDetection, setShouldRetryLocationDetection] =
  useState(false);
  const [searchError, setSearchError] = useState("");
  const [weatherError, setWeatherError] = useState("");

  // Floating Assistant state
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);

  // Visitor counter state
  const [totalVisits, setTotalVisits] = useState<number | null>(null);

  // Record this visit and retrieve the updated visitor count
  useEffect(() => {
    async function updateVisitorCount() {
      try {
        const result = await recordVisit();
        setTotalVisits(result.totalVisits);
      } catch (error) {
        console.error("Unable to update visitor count:", error);
      }
    }

    void updateVisitorCount();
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

  // Save automatic location detection preference
  useEffect(() => {
    localStorage.setItem(
      AUTO_DETECT_STORAGE_KEY,
      String(autoDetectLocation),
    );
  }, [autoDetectLocation]);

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
    setLocationSource(null);
    setGpsDetails(null);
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
    setLocationSource("selected");
    setGpsDetails(null);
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

  const handleUseCurrentLocation = async () => {
    setShouldRetryLocationDetection(true);
    setGpsDetails(null);
    setSearchError("");
    setWeatherError("");
    setLocations([]);
    setWeather(null);
    setIsDetectingLocation(true);

    try {
      const coordinates = await getCurrentLocation();

      setGpsDetails({
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
        accuracy: coordinates.accuracy,
      });

      setShouldRetryLocationDetection(false);

      // Resolve the coordinates into an actual place name.
      let locationName = "Current Location";
      let locationDetails = {};

      try {
        const resolvedLocation = await reverseGeocode(
          coordinates.latitude,
          coordinates.longitude,
        );

        locationName = resolvedLocation.name;
        locationDetails = resolvedLocation;
      } catch (error) {
        console.warn("Unable to resolve current location name:", error);
      }

      const currentLocation: WeatherLocation = {
        ...locationDetails,
        id: Date.now(),
        name: locationName,
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
      };

      setSelectedLocation(currentLocation);
      setLocationSource("current");
      setIsLoadingWeather(true);

      const weatherData = await getCurrentWeather(
        coordinates.latitude,
        coordinates.longitude,
      );

      setWeather(weatherData);
    } catch (error) {
      setWeatherError(
        error instanceof Error
          ? error.message
          : "Unable to detect your current location.",
      );

      // Fall back to the last saved location if detection fails.
      if (selectedLocation) {
        setIsLoadingWeather(true);

        try {
          const savedWeather = await getCurrentWeather(
            selectedLocation.latitude,
            selectedLocation.longitude,
          );

          setWeather(savedWeather);
        } catch (fallbackError) {
          console.error(
            "Unable to load weather for the saved location:",
            fallbackError,
          );
        }
      }
    } finally {
      setIsDetectingLocation(false);
      setIsLoadingWeather(false);
    }
  };

  function handleRetryWeather() {
    if (isLoadingWeather || isDetectingLocation) {
      return;
    }

    if (shouldRetryLocationDetection) {
      void handleUseCurrentLocation();
      return;
    }

    if (selectedLocation) {
      void handleSelectLocation(selectedLocation);
    }
  }

  // Detect current location automatically when the website opens
  // or restore the last selected location when auto-detection is disabled.
  useEffect(() => {
    if (autoDetectLocation) {
      void handleUseCurrentLocation();
      return;
    }

    if (!selectedLocation) return;

    const savedLocation = selectedLocation;
    let isCancelled = false;

    async function restoreSavedLocationWeather() {
      setIsLoadingWeather(true);
      setWeatherError("");

      try {
        const result = await getCurrentWeather(
          savedLocation.latitude,
          savedLocation.longitude,
        );

        if (!isCancelled) {
          setWeather(result);
          setLocationSource("saved");
        }
      } catch (error) {
        if (!isCancelled) {
          setWeatherError(
            error instanceof Error
              ? error.message
              : "Unable to retrieve weather data.",
          );
        }
      } finally {
        if (!isCancelled) {
          setIsLoadingWeather(false);
        }
      }
    }

    void restoreSavedLocationWeather();

    return () => {
      isCancelled = true;
    };
  }, []);

  return (
    <div className="min-h-screen text-gray-text selection:bg-accent/20 selection:text-accent">
      {/* Main Container */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        {/* Top Header & Search Bar Area */}
        <header className="rounded-2xl border border-border-subtle bg-surface/80 p-5 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-7">
          {/* Top Row: Brand Title + Search Bar Side-by-Side */}
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="shrink-0">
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
			  <p className="mt-1 text-sm text-gray-text">
				Total Visits:{" "}
				<span className=" py-1 font-mono font-semibold text-accent shadow-[0_0_18px_rgba(56,189,248,0.12)]">
				  {totalVisits === null
					? "Loading..."
					: totalVisits.toLocaleString()}
				</span>
			  </p>
            </div>

            {/* Search Bar */}
            <div className="w-full lg:max-w-md xl:max-w-lg">
              <LocationSearch
                query={query}
                onQueryChange={setQuery}
                onSearch={handleSearch}
                isSearching={isSearching}
              />
            </div>
          </div>

          {/* Bottom Bar: 2 Clear Zones (Status on Left, Controls on Right) */}
          <div className="mt-5 grid grid-cols-1 gap-4 rounded-xl border border-border-subtle bg-surface/60 p-4 lg:grid-cols-12 lg:items-center">
            {/* ZONE 1 (Left - 7 cols): Active Location & GPS Readout */}
            <div className="flex flex-col gap-1.5 lg:col-span-7">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                    locationSource === "current"
                      ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]"
                      : locationSource === "saved"
                        ? "bg-blue-400"
                        : locationSource === "selected"
                          ? "bg-accent"
                          : "bg-gray-muted"
                  }`}
                  aria-hidden="true"
                />
                <span className="text-sm font-semibold text-text-primary">
                  {locationSource === "current"
                    ? "Using Current GPS Location"
                    : locationSource === "saved"
                      ? "Using Last Saved Location"
                      : locationSource === "selected"
                        ? "Using Searched Location"
                        : "No Location Selected"}
                </span>
              </div>

              {/* Sub-line: Either GPS coordinates OR helper hint */}
              {locationSource === "current" && gpsDetails ? (
                <div className="flex flex-wrap items-center gap-2 pl-4.5 text-xs text-gray-muted">
                  <span className="font-mono text-gray-text">
                    {gpsDetails.latitude.toFixed(5)},{" "}
                    {gpsDetails.longitude.toFixed(5)}
                  </span>
                  <span>•</span>
                  <span>
                    Accuracy:{" "}
                    <strong className="font-medium text-text-primary">
                      {gpsDetails.accuracy >= 1000
                        ? `±${(gpsDetails.accuracy / 1000).toFixed(2)} km`
                        : `±${Math.round(gpsDetails.accuracy)} m`}
                    </strong>
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      gpsDetails.accuracy <= 100
                        ? "bg-emerald-500/15 text-emerald-400"
                        : gpsDetails.accuracy <= 500
                          ? "bg-amber-500/15 text-amber-400"
                          : "bg-red-500/15 text-red-400"
                    }`}
                  >
                    {gpsDetails.accuracy <= 100
                      ? "High"
                      : gpsDetails.accuracy <= 500
                        ? "Moderate"
                        : "Low"}
                  </span>
                </div>
              ) : (
                <p className="pl-4.5 text-xs text-gray-muted">
                  {autoDetectLocation
                    ? "Auto-detect is enabled — your GPS location loads automatically on startup."
                    : "Auto-detect is off — search a city above or detect your GPS manually."}
                </p>
              )}
            </div>

            {/* ZONE 2 (Right - 5 cols): Clear Action Controls */}
            <div className="flex flex-wrap items-center gap-3 border-t border-border-subtle pt-3 justify-end lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5">
              {/* Manual GPS Button */}
              <button
                type="button"
                onClick={handleUseCurrentLocation}
                disabled={isDetectingLocation || isLoadingWeather || isSearching}
                aria-busy={isDetectingLocation}
                aria-label="Use precise location"
                className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-marine-light px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black-base disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isDetectingLocation ? (
                  <>
                    <span
                      className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current/30 border-t-current"
                      aria-hidden="true"
                    />
                    <span className="hidden sm:inline">Detecting...</span>
                  </>
                ) : (
                  <>
                    <FontAwesomeIcon icon={faLocationCrosshairs} className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Use Precise Location</span>
                  </>
                )}
              </button>

              {/* Auto-detect Switch Pill */}
              <div className="flex items-center gap-2.5 rounded-lg border border-border-subtle bg-surface/90 px-3 py-2">
                <div className="text-left">
                  <p className="text-xs font-semibold leading-none text-text-primary">
                    Auto-detect
                  </p>
                  <p className="mt-1 text-[11px] leading-none text-gray-muted">
                    On page load
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={autoDetectLocation}
                  aria-label="Automatically detect my location when opening the website"
                  onClick={() => setAutoDetectLocation((previous) => !previous)}
                  disabled={isDetectingLocation || isLoadingWeather}
                  className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-black-base disabled:cursor-not-allowed disabled:opacity-50 ${
                    autoDetectLocation ? "bg-accent" : "bg-slate"
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform ${
                      autoDetectLocation ? "translate-x-[18px]" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

            </div>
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

	  <footer className="border-t border-border-subtle bg-surface/60 px-4 py-5">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-2 text-xs text-gray-muted sm:flex-row">
          <p>© {new Date().getFullYear()} AI Weather Forecast</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
