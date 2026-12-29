import "./FilterPanel.css";
import { DEFAULT_SEARCH_FILTER, type SearchFilter } from "../type/SearchFilter";
import {
  SECTIONS,
  isChecked,
  nextFilter,
  type SectionName,
} from "./filterChoices";

// The panel's id: the Filters button says which panel it opens (aria-controls).
export const FILTER_PANEL_ID = "filter-panel";

type FilterPanelProps = {
  value: SearchFilter; // the filter in use (state in MapPage): what to show
  onSearch: (searchFilter: SearchFilter) => void; // a chip changed: the new filter
  onClose: () => void; // "Done"
};

// The bigger panel that opens from the Filters button. It floats just under
// the button, over the search bar and the result panel (MapFilters places it;
// Esc and a click outside are handled there too).
//
// A controlled component: it has no state of its own. It shows `value` (the
// filter in MapPage) and sends every change up at once, so closing the panel
// in any way (Done, Esc, a click outside) keeps the choices.
function FilterPanel({ value, onSearch, onClose }: FilterPanelProps) {
  function setFilter(section: SectionName, choice: string) {
    // One new object, built once: no "one click behind" problem.
    onSearch(nextFilter(value, section, choice));
  }

  return (
    <section id={FILTER_PANEL_ID} className="filter-panel" aria-label="Filters">
      {/* A form for the fieldsets; Enter does not submit anything */}
      <form
        className="filter-panel__body"
        onSubmit={(event) => event.preventDefault()}
      >
        {SECTIONS.map((section) => (
          <fieldset key={section.name} className="filter-panel__section">
            <legend className="filter-panel__legend">{section.title}</legend>
            <div className="filter-panel__choices">
              {section.choices.map((choice) => {
                const checked = isChecked(value, section.name, choice.value);
                return (
                  <label key={choice.value} className="chip">
                    <input
                      type={section.pick === "many" ? "checkbox" : "radio"}
                      className="visually-hidden"
                      name={section.name}
                      value={choice.value}
                      checked={checked}
                      onChange={() => setFilter(section.name, choice.value)}
                      // A checked radio button sends no change event when
                      // clicked again, so clear it here instead.
                      onClick={
                        section.pick === "one" && checked
                          ? () => setFilter(section.name, choice.value)
                          : undefined
                      }
                    />
                    {choice.label}
                  </label>
                );
              })}
            </div>
          </fieldset>
        ))}
      </form>

      <footer className="filter-panel__footer">
        <button
          type="button"
          className="filter-panel__clear"
          onClick={() => onSearch(DEFAULT_SEARCH_FILTER)}
        >
          Clear all
        </button>
        <button type="button" className="filter-panel__done" onClick={onClose}>
          Done
        </button>
      </footer>
    </section>
  );
}

export default FilterPanel;
