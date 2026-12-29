import { useEffect, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { useCounts } from "../marks/CountsContext";
import { markId, useMarks, type Mark } from "../marks/MarksContext";
import Icon from "../icons/Icon";
import type { SearchResult } from "../type/SearchResult";
import "./MarkButton.css";

// How long "Sign in to save" stays
const HINT_MS = 3000;

const TEXT: Record<Mark, { off: string; on: string; signIn: string }> = {
  save: { off: "Save", on: "Saved", signIn: "Sign in to save" },
  completed: {
    off: "Mark as completed",
    on: "Completed",
    signIn: "Sign in to mark it as completed",
  },
  like: { off: "Like", on: "Liked", signIn: "Sign in to like" },
};

type MarkButtonProps = {
  type: SearchResult["type"];
  itemKey: string; // the item's stable key (SearchResult.key)
  name: string; // for screen readers: "Save Tongariro Alpine Crossing"
  mark: Mark;
  size: number;
  // A word after the icon, so people see what it means:
  //   "when-on"  only when it is on ("Completed"): a status, for the cards
  //   "always"   also when off ("Mark as completed"): where there is room
  label?: "when-on" | "always";
};

// The save (bookmark), completed (tick) or like (heart) icon on a card or
// detail page. Filled when on (green; the heart pink, like Twitter's).
// aria-pressed: screen readers say "pressed". A like also shows how many
// people liked it, next to the heart (inside the button: click it too).
export default function MarkButton({
  type,
  itemKey,
  name,
  mark,
  size,
  label,
}: MarkButtonProps) {
  const { user, checking } = useAuth();
  const marks = useMarks();
  const counts = useCounts();
  const [hint, setHint] = useState(false);

  const id = markId(type, itemKey, mark);
  const on = marks.isOn(id);
  const text = TEXT[mark];
  // Only likes have a public number (undefined while loading: none shown)
  const count = mark === "like" ? counts.likes({ type, key: itemKey }) : undefined;
  const word =
    label === "always" || (label === "when-on" && on)
      ? on
        ? text.on
        : text.off
      : null;

  useEffect(() => {
    if (!hint) return;
    const timer = setTimeout(() => setHint(false), HINT_MS);
    return () => clearTimeout(timer);
  }, [hint]);

  function onClick() {
    if (!user) {
      setHint(true); // the sign-in button is at the top right
      return;
    }
    marks.toggle(id);
  }

  const note = hint
    ? text.signIn
    : marks.failed === id
      ? "Couldn’t save. Try again."
      : null;

  return (
    <span className="mark-button__wrap">
      <button
        type="button"
        className={`mark-button mark-button--${mark}${on ? " mark-button--on" : ""}`}
        aria-pressed={on}
        aria-label={`${text.off}: ${name}${count ? ` (${count})` : ""}`}
        title={on ? text.on : text.off}
        // Signed in, but the marks are still loading: wait, so this click
        // isn't overwritten by the load. Signed out: clickable (the hint).
        disabled={checking || (user !== null && !marks.ready)}
        onClick={onClick}
      >
        <span className="mark-button__icon">
          <Icon name={mark} size={size} strokeWidth={1.5} />
        </span>
        {word && (
          // aria-hidden: aria-label + aria-pressed already say it
          <span className="mark-button__label" aria-hidden="true">
            {word}
          </span>
        )}
        {/* No "0": an empty space, like Twitter */}
        {count !== undefined && count > 0 && (
          <span className="mark-button__count" aria-hidden="true">
            {count}
          </span>
        )}
      </button>
      {/* role="status": screen readers read the note when it appears */}
      <span className="mark-button__note" role="status">
        {note}
      </span>
    </span>
  );
}
