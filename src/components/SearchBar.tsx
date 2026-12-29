import SearchDropdown from "./SearchDropdown";
import "./SearchBar.css";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import type { SearchSuggestion } from "../type/SearchSuggestion";
import { SUGGESTION_LIMIT } from "../config";

const MIN_LENGTH = 2; // the API answers 422 for fewer characters
const DEBOUNCE_MS = 200; // wait this long after the last key before searching

// The API's answer, and the text it belongs to (it can be for an older text
// while the newer search is still running)
type Answer = {
  text: string;
  suggestions: SearchSuggestion[];
  failed: boolean;
};

type Props = {
  // Called when the user picks a suggestion (click, or Enter).
  // MapPage will use it to move the map.
  onSelect?: (suggestion: SearchSuggestion) => void;
  onClear?: () => void; // the "x" emptied the search
};

// The search pill and its dropdown (like Google Maps): suggestions appear while
// the user types.
function SearchBar({ onSelect, onClear }: Props) {
  const [query, setQuery] = useState<string>("");
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  // Which row ↑/↓ has highlighted (-1 = none)
  const [activeIndex, setActiveIndex] = useState(-1);

  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId(); // a unique id, to link the input and its list

  const text = query.trim();
  const canSearch = text.length >= MIN_LENGTH;

  // Search when the text changes, but only after a short pause (debounce):
  // typing "tongariro" sends 1 request, not 9.
  useEffect(() => {
    if (!canSearch) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/trails/search?q=${encodeURIComponent(text)}&limit=${SUGGESTION_LIMIT}`,
          { signal: controller.signal },
        );
        if (!response.ok) throw new Error(`Search failed: ${response.status}`);
        setAnswer({ text, suggestions: await response.json(), failed: false });
      } catch (error) {
        // Cancelled because the user typed more: a newer search is on its way
        if (controller.signal.aborted) return;
        console.error(error);
        setAnswer({ text, suggestions: [], failed: true });
      }
    }, DEBOUNCE_MS);

    // Runs before the next search (the text changed) and when the bar goes away:
    // stop the timer, and cancel a request that is still running, so an old
    // answer ("ta") can never replace a newer one ("tau").
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [text, canSearch]);

  // While a new search runs, keep showing the last list (like Google Maps).
  // Too short: show nothing.
  const shown = canSearch && answer ? answer.suggestions : [];
  const upToDate = answer?.text === text; // the answer is for what is typed now

  let message: string | null = null;
  if (upToDate && answer.failed) message = "Search isn't available right now.";
  else if (shown.length === 0)
    message = upToDate ? `No results for “${text}”` : "Searching…";

  const showDropdown = isOpen && canSearch;

  function handleChange(value: string) {
    setQuery(value);
    setIsOpen(true);
    setActiveIndex(-1);
  }

  function select(suggestion: SearchSuggestion) {
    setQuery(suggestion.name);
    setIsOpen(false);
    setActiveIndex(-1);
    onSelect?.(suggestion);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); // stop the browser from reloading the page
    // Enter picks the highlighted row, or the first one if none is highlighted
    const suggestion = shown[activeIndex] ?? shown[0];
    if (suggestion) select(suggestion);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault(); // otherwise the cursor jumps to the start/end
      if (!isOpen) {
        setIsOpen(true);
        return;
      }
      if (shown.length === 0) return;
      const step = event.key === "ArrowDown" ? 1 : -1;
      // Wrap around: down from the last row goes back to the first
      setActiveIndex((i) => (i + step + shown.length) % shown.length);
    } else if (event.key === "Escape") {
      event.preventDefault(); // type="search" would clear the text on Esc
      setIsOpen(false);
      setActiveIndex(-1);
    }
  }

  function clear() {
    setQuery("");
    setActiveIndex(-1);
    onClear?.();
    inputRef.current?.focus();
  }

  return (
    <div className="search-box">
      <form className="search-bar" role="search" onSubmit={handleSubmit}>
        <input
          ref={inputRef}
          className="search-bar__input"
          type="search"
          placeholder="Search a track, hut, campsite or place"
          aria-label="Search a track, hut, campsite or place"
          autoComplete="off" // hide the browser's own suggestions
          // Combobox pattern (WAI-ARIA): tells screen readers this input has a list
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={showDropdown}
          aria-controls={listboxId}
          aria-activedescendant={
            showDropdown && activeIndex >= 0
              ? `${listboxId}-${activeIndex}` // same id rule as SearchDropdown
              : undefined
          }
          value={query}
          onChange={(e) => handleChange(e.target.value)}
          onFocus={() => setIsOpen(true)}
          onBlur={() => setIsOpen(false)}
          onKeyDown={handleKeyDown}
        />

        {query && (
          <button
            className="search-bar__button"
            type="button"
            aria-label="Clear search"
            onClick={clear}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
            </svg>
          </button>
        )}

        <button
          className="search-bar__button"
          type="submit"
          aria-label="Search"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
          </svg>
        </button>
      </form>

      {showDropdown && (
        <SearchDropdown
          suggestions={shown}
          query={text}
          activeIndex={activeIndex}
          message={message}
          listboxId={listboxId}
          onSelect={select}
          onHover={setActiveIndex}
        />
      )}
    </div>
  );
}

export default SearchBar;
