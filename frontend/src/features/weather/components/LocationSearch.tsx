interface LocationSearchProps {
  query: string;
  onQueryChange: (value: string) => void;
  onSearch: () => void;
  isSearching: boolean;
}

function LocationSearch({
  query,
  onQueryChange,
  onSearch,
  isSearching,
}: LocationSearchProps) {
  return (
    <div className="mt-6">
      <label
        htmlFor="location-search"
        className="mb-2 block text-sm font-medium text-gray-text"
      >
        Search location
      </label>

      <div className="flex gap-2">
        <input
          id="location-search"
          type="search"
          name="location"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !isSearching) {
              event.preventDefault();
              onSearch();
            }
          }}
          placeholder="e.g. Subang Jaya, Malaysia"
          autoComplete="off"
          disabled={isSearching}
          aria-describedby="location-search-status"
          className="min-w-0 flex-1 rounded-lg border border-slate bg-surface px-4 py-3 text-sm text-white outline-none placeholder:text-gray-muted transition focus:border-marine-light focus:ring-2 focus:ring-marine-light/30 disabled:cursor-not-allowed disabled:opacity-60"
        />

        <button
          type="button"
          onClick={onSearch}
          disabled={isSearching}
          aria-busy={isSearching}
          className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-marine-light px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black-base disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSearching && (
            <span
              className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
              aria-hidden="true"
            />
          )}

          <span>
            {isSearching ? "Searching..." : "Search"}
          </span>
        </button>
      </div>

      <p
        id="location-search-status"
        className="mt-2 min-h-4 text-xs text-gray-muted"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {isSearching ? "Searching for matching locations..." : ""}
      </p>
    </div>
  );
}

export default LocationSearch;
