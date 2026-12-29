import { useEffect, useState } from "react";
import { useCounts } from "../marks/CountsContext";
import {
  itemKey,
  type ItemKey,
  type SearchResult,
  type SelectedItem,
} from "../type/SearchResult";
import type { ItemDetailData } from "../type/DocDetail";
import ResultCard from "./ResultCard";
import ItemDetail, { type DetailTab } from "./ItemDetail";
import MarkedList, { type ListMark } from "./MarkedList";
import "./ResultPanel.css";

// idle = the map is not ready yet; loading; done = the list is here; error.
export type ResultStatus = "idle" | "loading" | "done" | "error";

type ResultPanelProp = {
  results: SearchResult[];
  total: number; // all results for this area and filter, not only the loaded ones
  status: ResultStatus;
  loadingMore: boolean; // a "Show more" is loading: the button is disabled
  moreFailed: boolean; // the last "Show more" failed: offer to try again
  onShowMore: () => void;
  // The selected item: its page is shown instead of the list
  selected: SelectedItem | null;
  selectedKey: ItemKey | null;
  itemDetail: ItemDetailData | null; // the selected item's details, if loaded
  itemFailed: boolean;
  onSelectItem: (item: SearchResult) => void; // a card was clicked
  // The mouse is on a track's card (its id), or left it (null)
  onHoverTrack: (trackId: number | null) => void;
  onBack: () => void; // "Back to results"
  onSelectRelated: (item: SelectedItem) => void; // "Tracks to this hut"...
  // "Saved" or "Completed" from the account menu (null = none): shown
  // instead of the results (an item's page still goes on top of it, and
  // Back returns to it)
  list: ListMark | null;
  onCloseList: () => void;
};

// The result panel under the search card: the tracks, huts and campsites in
// the searched area, matching the filters (MapPage loads them). When an item
// is selected, its page is shown here instead of the list.
function ResultPanel({
  results,
  total,
  status,
  loadingMore,
  moreFailed,
  onShowMore,
  selected,
  selectedKey,
  itemDetail,
  itemFailed,
  onSelectItem,
  onHoverTrack,
  onBack,
  onSelectRelated,
  list,
  onCloseList,
}: ResultPanelProp) {
  const hasMore = results.length < total;

  // The item whose card's comment button was clicked: its page opens on the
  // Comments tab. Any other way of opening an item (the card, the map, the
  // search) opens Overview.
  const [commentsFor, setCommentsFor] = useState<ItemKey | null>(null);
  const initialTab: DetailTab =
    commentsFor !== null && commentsFor === selectedKey ? "comments" : "overview";

  // The like and comment counts of the cards (each item once; "Show more"
  // adds its page)
  const { load: loadCounts } = useCounts();
  useEffect(() => {
    loadCounts(results);
  }, [results, loadCounts]);

  return (
    <section
      className="result-panel"
      aria-label={
        selected ? "Details" : list === "save" ? "Saved" : list ? "Completed" : "Results"
      }
    >
      {selected && selectedKey && (
        <ItemDetail
          key={selectedKey}
          item={selected}
          detail={itemDetail}
          failed={itemFailed}
          onBack={() => {
            setCommentsFor(null);
            onBack();
          }}
          onSelectRelated={onSelectRelated}
          initialTab={initialTab}
        />
      )}

      {/* Opening an item from the list: the same as a related item (select
          it, and fly to it) */}
      {!selected && list && (
        <MarkedList
          key={list}
          mark={list}
          onBack={onCloseList}
          onSelect={onSelectRelated}
        />
      )}

      {/* Hidden, not removed, while a page is open: the list keeps its
          loaded pages and its scroll position for "Back" */}
      <div
        className="result-panel__results"
        hidden={selected !== null || list !== null}
      >
      {/* aria-live: screen readers read the new message when it changes */}
      <p className="result-panel__message" aria-live="polite">
        {message(status, results.length, total)}
      </p>

      {status === "done" && results.length > 0 && (
        // The cards and the button scroll together inside the panel
        <div className="result-panel__scroll">
          <ul className="result-panel__list">
            {results.map((result) => {
              // A key must be unique in the list. Ids repeat across types
              // (track 5 and hut 5), so itemKey() puts the type in it.
              const key = itemKey(result);
              return (
                <li
                  key={key}
                  // A track's card: preview its line on the map (dashed)
                  onMouseEnter={
                    result.type === "track" ? () => onHoverTrack(result.id) : undefined
                  }
                  onMouseLeave={
                    result.type === "track" ? () => onHoverTrack(null) : undefined
                  }
                >
                  <ResultCard
                    result={result}
                    isSelected={key === selectedKey}
                    onSelect={() => {
                      setCommentsFor(null);
                      onSelectItem(result);
                    }}
                    onOpenComments={() => {
                      setCommentsFor(key);
                      onSelectItem(result);
                    }}
                  />
                </li>
              );
            })}
          </ul>

          {hasMore && (
            <div className="result-panel__more">
              {moreFailed && (
                <p className="result-panel__more-error">
                  Couldn’t load more results.
                </p>
              )}
              <button
                type="button"
                className="result-panel__more-button"
                onClick={onShowMore}
                // Disabled while loading: one click = one page
                disabled={loadingMore}
              >
                {loadingMore
                  ? "Loading…"
                  : moreFailed
                    ? "Try again"
                    : "Show more"}
              </button>
            </div>
          )}
        </div>
      )}
      </div>
    </section>
  );
}

// The line at the top of the panel, for each state.
function message(status: ResultStatus, shown: number, total: number): string {
  switch (status) {
    case "idle":
      return "Search for a place to see tracks, huts and campsites near it.";
    case "loading":
      return "Loading…";
    case "error":
      return "Results aren’t available right now.";
    case "done":
      if (total === 0) return "Nothing here matches your filters.";
      return `Showing ${shown} of ${total}`;
  }
}

export default ResultPanel;
