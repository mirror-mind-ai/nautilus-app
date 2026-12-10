import type { KeyboardEvent } from "react";

type JourneySearchControlProps = {
  query: string;
  resultCount: number;
  /** CR367: the sidebar's one search filters what the view shows; this names it in the count. */
  noun?: { one: string; many: string };
  onQueryChange(query: string): void;
  onClear(): void;
};

export function JourneySearchControl({
  query,
  resultCount,
  noun = { one: "Journey", many: "Journeys" },
  onQueryChange,
  onClear,
}: JourneySearchControlProps) {
  const activeQuery = query.trim();
  const searchActive = activeQuery.length > 0;
  const resultLabel = resultCount === 1 ? noun.one : noun.many;

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Escape" || !searchActive) return;
    event.preventDefault();
    onClear();
  }

  return (
    <div
      className={`journey-search-control ${searchActive ? "is-active" : ""}`}
      data-search-active={searchActive}
    >
      <input
        className="sidebar-search"
        type="search"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Search"
        aria-label="Search the sidebar"
      />
      {searchActive ? (
        <div className="journey-search-summary">
          <span role="status" aria-live="polite">
            {resultCount} {resultLabel} for “{activeQuery}”
          </span>
          <button type="button" onClick={onClear} aria-label="Clear search">
            Clear <span aria-hidden="true">×</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
