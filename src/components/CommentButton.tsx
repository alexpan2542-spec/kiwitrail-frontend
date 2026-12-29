import { useCounts, type CountedItem } from "../marks/CountsContext";
import Icon from "../icons/Icon";
import "./MarkButton.css";

type CommentButtonProps = {
  item: CountedItem;
  name: string; // for screen readers: "Comments: Lighthouse Walk (3)"
  size: number;
  onClick: () => void; // open the Comments tab
};

// The speech bubble and how many comments there are, next to the like,
// save and completed buttons (the same look: MarkButton.css).
export default function CommentButton({
  item,
  name,
  size,
  onClick,
}: CommentButtonProps) {
  const count = useCounts().comments(item);
  return (
    <span className="mark-button__wrap">
      <button
        type="button"
        className="mark-button mark-button--comment"
        aria-label={`Comments: ${name}${count ? ` (${count})` : ""}`}
        title="Comments"
        onClick={onClick}
      >
        <span className="mark-button__icon">
          <Icon name="comment" size={size} strokeWidth={1.5} />
        </span>
        {count !== undefined && count > 0 && (
          <span className="mark-button__count" aria-hidden="true">
            {count}
          </span>
        )}
      </button>
    </span>
  );
}
