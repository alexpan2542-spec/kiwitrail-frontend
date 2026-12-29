import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import FilterPanel, { FILTER_PANEL_ID } from "./FilterPanel";
import { filterTags } from "./filterChoices";
import type { SearchFilter } from "../type/SearchFilter";
import "./MapFilters.css";

type MapFiltersProps = {
  searchFilter: SearchFilter; // the filter in use (state in MapPage)
  onSearchFilterChange: (searchFilter: SearchFilter) => void;
};

// The row under the green header: the Filters button, small labels for what
// is selected ("Easy", "1–3 hr") after it, and the filter panel that floats
// just under the row.
function MapFilters({ searchFilter, onSearchFilterChange }: MapFiltersProps) {
  // Only this component needs to know if the panel is open, so the state
  // lives here (not in MapPage).
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Close, and give the keyboard focus back to the Filters button,
  // so keyboard users are not lost.
  function close() {
    setIsOpen(false);
    toggleRef.current?.focus();
  }

  // Esc closes the panel (from the button or from inside the panel).
  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape" && isOpen) close();
  }

  // A click anywhere outside the button and the panel (the map, the search
  // bar, the result panel) closes it, like other floating panels.
  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (!wrapperRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    // Cleanup: stop listening when the panel closes
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen]);

  // Worked out from the filter on every render, never stored: stored labels
  // could get out of step with the filter (derived state).
  const tags = filterTags(searchFilter);

  return (
    <div ref={wrapperRef} className="map-filters" onKeyDown={handleKeyDown}>
      <button
        ref={toggleRef}
        type="button"
        className={`chip filter-toggle${isOpen ? " chip--checked" : ""}`}
        aria-expanded={isOpen}
        aria-controls={FILTER_PANEL_ID}
        onClick={() => setIsOpen((open) => !open)}
      >
        {/* Three lines getting shorter: the usual "filter" icon */}
        <svg
          className="filter-toggle__icon"
          viewBox="0 0 24 24"
          width="18"
          height="18"
          aria-hidden="true"
        >
          <path
            d="M4 6h16M7 12h10M10 18h4"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
        Filters
      </button>

      {/* Only tells what is picked; change it in the panel. Each label is its
          own item in the row, so the labels wrap one by one after the button. */}
      {tags.map((tag) => (
        <span key={tag} className="filter-tag">
          {tag}
        </span>
      ))}

      {isOpen && (
        <FilterPanel
          value={searchFilter}
          onSearch={onSearchFilterChange}
          onClose={close}
        />
      )}
    </div>
  );
}

export default MapFilters;
