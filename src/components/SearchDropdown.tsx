import { useEffect } from "react";
import type { SearchSuggestion } from "../type/SearchSuggestion";
import MarkerIcon from "../icons/MarkerIcon";
import { iconForType, markerKindForType } from "../icons/iconForType";
import "./SearchDropdown.css";

type Props = {
  suggestions: SearchSuggestion[];
  query: string; // what was typed, to bold the matching letters
  activeIndex: number; // the row highlighted by ↑/↓ (-1 = none)
  message: string | null; // shown instead of the list: "Searching…", "No results…"
  listboxId: string; // links the list to the input (accessibility)
  onSelect: (suggestion: SearchSuggestion) => void;
  onHover: (index: number) => void;
};

// Lower case, without macrons: "Taupō" -> "taupo"
function fold(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

// Split a name into [before, match, after], so the match can be bold.
// Ignores case and macrons ("taupo" matches "Taupō"), and prefers the start of
// a word ("cook" in "Aoraki/Mount Cook"), like the API's ranking.
function splitMatch(name: string, query: string): [string, string, string] {
  const chars = [...name];
  const q = fold(query);
  if (!q) return [name, "", ""];

  // The folded name, and where each original character starts in it
  let folded = "";
  const starts: number[] = [];
  for (const c of chars) {
    starts.push(folded.length);
    folded += fold(c);
  }

  let at = -1;
  for (let i = folded.indexOf(q); i !== -1; i = folded.indexOf(q, i + 1)) {
    if (i === 0 || !/[a-z0-9]/.test(folded[i - 1])) {
      at = i; // the start of a word: best
      break;
    }
    if (at === -1) at = i; // inside a word: keep it in case nothing better
  }
  if (at === -1) return [name, "", ""]; // e.g. a typo match: no bold

  const first = starts.findIndex((s) => s >= at);
  const end = starts.findIndex((s) => s >= at + q.length);
  const last = end === -1 ? chars.length : end;
  return [
    chars.slice(0, first).join(""),
    chars.slice(first, last).join(""),
    chars.slice(last).join(""),
  ];
}

// The list under the search bar. The API already sorts it (best match first),
// so it is one list, not groups.
function SearchDropdown({
  suggestions,
  query,
  activeIndex,
  message,
  listboxId,
  onSelect,
  onHover,
}: Props) {
  // Keep the highlighted row visible when ↑/↓ moves it out of the scroll area
  useEffect(() => {
    if (activeIndex >= 0) {
      document
        .getElementById(`${listboxId}-${activeIndex}`)
        ?.scrollIntoView({ block: "nearest" });
    }
  }, [activeIndex, listboxId]);

  return (
    <div
      className="search-dropdown"
      // A click in the list must not take focus away from the input: the input's
      // onBlur would close the list before the click arrives.
      onMouseDown={(event) => event.preventDefault()}
    >
      {suggestions.length === 0 ? (
        <p className="search-dropdown__message" role="status">
          {message}
        </p>
      ) : (
        <div id={listboxId} role="listbox" aria-label="Search suggestions">
          {suggestions.map((s, index) => {
            const [before, match, after] = splitMatch(s.name, query);
            const active = index === activeIndex;
            return (
              <div
                // ids repeat across types (track 5 and hut 5), so add the type
                key={`${s.type}-${s.id}`}
                id={`${listboxId}-${index}`}
                role="option"
                aria-selected={active}
                className={`search-dropdown__option${active ? " is-active" : ""}`}
                onMouseEnter={() => onHover(index)}
                onClick={() => onSelect(s)}
              >
                {/* The same round marker as on the map: green for items,
                    grey for places. Decorative: the label says the type. */}
                <MarkerIcon
                  name={iconForType(s.type)}
                  kind={markerKindForType(s.type)}
                  size={28}
                />
                <span className="search-dropdown__text">
                  <span className="search-dropdown__name">
                    {before}
                    <strong>{match}</strong>
                    {after}
                  </span>
                  <span className="search-dropdown__subtitle">
                    {s.context ? `${s.label} · ${s.context}` : s.label}
                  </span>
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default SearchDropdown;
