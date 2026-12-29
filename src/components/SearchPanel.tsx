import type { SearchSuggestion } from "../type/SearchSuggestion";
import type { SearchFilter } from "../type/SearchFilter";
import MapFilters from "./MapFilters";
import SearchBar from "./SearchBar";
import "./SearchPanel.css";

// The search card at the top of the left column: green header, filter chips
// and the search bar.

type SearchBarProp = {
  onSelect: (suggestion: SearchSuggestion) => void;
  onClear: () => void; // the search was emptied
  searchFilter: SearchFilter;
  onSearchFilterChange: (searchFilter: SearchFilter) => void;
};
function SearchPanel({
  onSelect,
  onClear,
  searchFilter,
  onSearchFilterChange,
}: SearchBarProp) {
  return (
    <section className="search-panel" aria-labelledby="search-panel-title">
      <header className="search-panel__header">
        <span className="search-panel__logo" aria-hidden="true">
          ▲
        </span>
        <h1 id="search-panel-title" className="search-panel__title">
          KiwiTrail
        </h1>
        <span className="search-panel__tagline">
          NZ tracks, huts &amp; campsites
        </span>
      </header>

      <div className="search-panel__body">
        <MapFilters
          searchFilter={searchFilter}
          onSearchFilterChange={onSearchFilterChange}
        />
        <SearchBar onSelect={onSelect} onClear={onClear} />
      </div>
    </section>
  );
}

export default SearchPanel;
