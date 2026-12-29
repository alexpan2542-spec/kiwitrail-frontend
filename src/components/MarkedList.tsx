import { useEffect, useState } from "react";
import Icon from "../icons/Icon";
import { MARKER_COLORS } from "../icons/iconShapes";
import type { MyMark } from "../marks/MarksContext";
import { ITEM_TYPE_LABELS, type SelectedItem } from "../type/SearchResult";
import "./MarkedList.css";

// The two lists in the account menu
export type ListMark = "save" | "completed";

const TEXT: Record<ListMark, { title: string; done: string; empty: string }> = {
  save: {
    title: "Saved",
    done: "Saved",
    empty: "Nothing saved yet. Click the bookmark on a walk to keep it here.",
  },
  completed: {
    title: "Completed",
    done: "Completed",
    empty:
      "Nothing here yet. Open a walk you’ve done and click “Mark as completed”.",
  },
};

type MarkedListProps = {
  mark: ListMark;
  onBack: () => void; // "Back to results"
  onSelect: (item: SelectedItem) => void; // open the item's page
};

// "Saved" or "Completed" from the account menu: the walks, huts and
// campsites the user marked, newest first, in the result panel. Loaded each
// time it opens (from GET /api/trails/marks), so a change made on a detail
// page is here when the user comes back.
// Give it key={mark}: switching lists loads the other one.
export default function MarkedList({ mark, onBack, onSelect }: MarkedListProps) {
  const text = TEXT[mark];
  const [items, setItems] = useState<MyMark[] | null>(null); // null = loading
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/trails/marks", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json() as Promise<MyMark[]>;
      })
      .then((marks) => setItems(marks.filter((m) => m.mark === mark)))
      .catch((error) => {
        if (controller.signal.aborted) return;
        console.error(`Loading your ${mark} list failed:`, error);
        setFailed(true);
      });
    return () => controller.abort();
  }, [mark]);

  return (
    <div className="completed">
      <button type="button" className="completed__back" onClick={onBack}>
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M15 5l-7 7 7 7"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Back to results
      </button>

      <div className="completed__scroll">
        <h2 className="completed__title">
          {text.title}
          {items && items.length > 0 && (
            <span className="completed__count"> ({items.length})</span>
          )}
        </h2>

        <div aria-live="polite">
          {items === null && !failed && (
            <p className="completed__note">Loading…</p>
          )}
          {failed && (
            <p className="completed__note">
              Your list isn’t available right now.
            </p>
          )}
          {items?.length === 0 && (
            <p className="completed__note">{text.empty}</p>
          )}
        </div>

        {items && items.length > 0 && (
          <ul className="completed__list">
            {items.map((item) => (
              <li key={`${item.type}-${item.key}`}>
                <button
                  type="button"
                  className="completed__item"
                  onClick={() =>
                    onSelect({
                      type: item.type,
                      id: item.id,
                      name: item.name,
                      region: null, // the page shows them once loaded
                      thumbnail_url: null,
                    })
                  }
                >
                  <span
                    className="completed__type-icon"
                    style={{ background: MARKER_COLORS.item }}
                    aria-hidden="true"
                  >
                    <Icon name={item.type} size={14} />
                  </span>
                  <span className="completed__text">
                    <span className="completed__name">{item.name}</span>
                    <span className="completed__meta">
                      {ITEM_TYPE_LABELS[item.type]} · {text.done}{" "}
                      {new Date(item.created_at).toLocaleDateString("en-NZ", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
