import { useState } from "react";
import {
  hasRealPhoto,
  ITEM_TYPE_LABELS,
  type SearchResult,
} from "../type/SearchResult";
import Icon from "../icons/Icon";
import GradeIcon from "../icons/GradeIcon";
import { hardestGrade } from "../icons/iconForType";
import { MARKER_COLORS } from "../icons/iconShapes";
import MarkButton from "./MarkButton";
import CommentButton from "./CommentButton";
import "./ResultCard.css";

type ResultCardProp = {
  result: SearchResult;
  isSelected: boolean;
  // The card only says "I was clicked": it doesn't need to know about keys
  onSelect: () => void;
  // The comment button: open the item on its Comments tab
  onOpenComments: () => void;
};

// The action icons under the text, Twitter-style: comment (opens the
// Comments tab), then like, save and completed (MarkButton).
const MARKS = ["like", "save", "completed"] as const;

// One row in the result list: a photo on the left, the name and facts on the
// right. For a track:
//   [photo]  Spa Park to Huka Falls Walk
//            Track · Waikato
//            Easiest · 1 hr 30 min one way
// Huts and campsites have no grade or time: no third line.
// (No "2.3 km away": it was from the map's middle, not from the user, so it
// misled. Dropped 2026-12-29.)
export default function ResultCard({
  result,
  isSelected,
  onSelect,
  onOpenComments,
}: ResultCardProp) {
  // DOC's photo links sometimes break: then show the type icon instead.
  const [photoFailed, setPhotoFailed] = useState(false);
  // No photo, or DOC's grey "no photo" image: show our own icon
  const showPhoto = hasRealPhoto(result.thumbnail_url) && !photoFailed;

  // The grade sign shows the hardest grade in the text ("Easy, Advanced")
  const grade = hardestGrade(result.difficulty);

  // Only the facts this item has (null ones are left out)
  const facts = [
    result.difficulty,
    result.completion_time,
  ].filter((fact) => fact !== null);

  return (
    // A <div> with buttons inside: the card has its own buttons (save,
    // completed), and a button can't hold other buttons. The name is the
    // select button; its ::after covers the whole card (ResultCard.css), so
    // a click anywhere selects it, except on the buttons above it.
    // aria-pressed tells screen readers it is selected.
    <div
      className={`result-card${isSelected ? " result-card--selected" : ""}`}
    >
      {/* The photo first: it is on the left */}
      {showPhoto ? (
        <img
          className="result-card__photo"
          src={result.thumbnail_url ?? undefined}
          // Decorative: the name next to it already says what it is
          alt=""
          // Only load photos when they scroll into view
          loading="lazy"
          onError={() => setPhotoFailed(true)}
        />
      ) : (
        <span
          className={`result-card__photo result-card__photo--icon result-card__photo--${result.type}`}
          aria-hidden="true"
        >
          <Icon name={result.type} size={28} />
        </span>
      )}

      <span className="result-card__text">
        <button
          type="button"
          className="result-card__name"
          aria-pressed={isSelected}
          onClick={onSelect}
        >
          {result.name}
        </button>
        <span className="result-card__kind">
          {/* A green square with a white icon: the same style as the grade
              sign on the next line */}
          <span
            className="result-card__type-icon"
            style={{ background: MARKER_COLORS.item }}
            aria-hidden="true"
          >
            <Icon name={result.type} size={13} />
          </span>
          {ITEM_TYPE_LABELS[result.type]}
          {result.region && ` · ${result.region}`}
        </span>
        {facts.length > 0 && (
          <span className="result-card__facts">
            {grade && (
              <GradeIcon
                grade={grade}
                size={16}
                className="result-card__grade"
              />
            )}
            {facts.join(" · ")}
          </span>
        )}
        <span className="result-card__actions">
          <CommentButton
            item={result}
            name={result.name}
            size={17}
            onClick={onOpenComments}
          />
          {MARKS.map((mark) => (
            <MarkButton
              key={mark}
              type={result.type}
              itemKey={result.key}
              name={result.name}
              mark={mark}
              size={17}
              // "Mark as completed" / "Completed", as on the detail page
              label={mark === "completed" ? "always" : undefined}
            />
          ))}
        </span>
      </span>
    </div>
  );
}
