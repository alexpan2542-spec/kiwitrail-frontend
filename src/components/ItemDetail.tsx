import { useEffect, useRef, useState, type ReactNode } from "react";
import { useAuth } from "../auth/AuthContext";
import { useCounts } from "../marks/CountsContext";
import Icon from "../icons/Icon";
import { MARKER_COLORS } from "../icons/iconShapes";
import { ITEM_TYPE_LABELS, type SelectedItem } from "../type/SearchResult";
import type { ItemDetailData } from "../type/DocDetail";
import PhotoCarousel from "./PhotoCarousel";
import DocDetailView from "./DocDetailView";
import MarkButton from "./MarkButton";
import CommentButton from "./CommentButton";
import CommentsTab from "./CommentsTab";
import "./ItemDetail.css";

// The same light action icons as the result cards. They work once the
// details (with the item's stable key) are loaded.
const MARKS = ["like", "save", "completed"] as const;

export type DetailTab = "overview" | "comments";

type ItemDetailProps = {
  item: SelectedItem; // shown at once: name, type, region
  // GET /api/trails/items/{type}/{id}: null while loading (or if it failed)
  detail: ItemDetailData | null;
  failed: boolean;
  onBack: () => void;
  // A related item ("Tracks to this hut") was clicked: open its page
  onSelectRelated: (item: SelectedItem) => void;
  // "comments" when it was opened from a card's comment button
  initialTab?: DetailTab;
};

// The selected item's page, in the result panel instead of the list.
// The header shows at once from what the list (or search) already knows;
// the photos and DOC's content come with the details.
// Give it key={itemKey}: a new item = a new component (focus, scroll top).
function ItemDetail({
  item,
  detail,
  failed,
  onBack,
  onSelectRelated,
  initialTab = "overview",
}: ItemDetailProps) {
  const backRef = useRef<HTMLButtonElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<DetailTab>(initialTab);
  const { user } = useAuth();
  const { load: loadCounts } = useCounts();

  // Opened from a card's comment button: scroll the tabs to the top once
  // the details are in (before that, the page above them is still growing)
  const scrolledRef = useRef(false);
  useEffect(() => {
    if (initialTab !== "comments" || !detail || scrolledRef.current) return;
    scrolledRef.current = true;
    tabsRef.current?.scrollIntoView({ block: "start" });
  }, [initialTab, detail]);

  // The like count (an item opened from the map or search has no card that
  // asked for it yet)
  useEffect(() => {
    if (detail) loadCounts([detail]);
  }, [detail, loadCounts]);

  // The card that was clicked is hidden now, so keyboard focus would be
  // lost: move it to Back. preventScroll: the panel shouldn't jump.
  useEffect(() => {
    backRef.current?.focus({ preventScroll: true });
  }, []);

  const doc = detail?.doc ?? null;
  const loading = detail === null && !failed;
  // "Tongariro National Park, Waikato": DOC's place, then our region (the
  // loaded one first: a related item's "region" is DOC's place name). Each
  // part once.
  const where = [...new Set([doc?.place, detail?.region ?? item.region])]
    .filter((part) => part)
    .join(", ");

  return (
    <div className="item-detail">
      <button
        ref={backRef}
        type="button"
        className="item-detail__back"
        onClick={onBack}
      >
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

      {/* The page scrolls under the Back button, which stays on top */}
      <div className="item-detail__scroll">
        {/* While loading: an empty photo box, so the page doesn't jump */}
        {loading && <div className="item-detail__photo-placeholder" />}
        {/* DOC's photos, or Commons ones where DOC has none we may show */}
        {detail && <PhotoCarousel photos={detail.photos} />}

        <div className="item-detail__body">
          <h2 className="item-detail__name">{item.name}</h2>
          <p className="item-detail__kind">
            <span
              className="item-detail__type-icon"
              style={{ background: MARKER_COLORS.item }}
              aria-hidden="true"
            >
              <Icon name={item.type} size={14} />
            </span>
            {ITEM_TYPE_LABELS[item.type]}
            {where && ` · ${where}`}
          </p>
          <div className="item-detail__actions">
            {detail ? (
              <CommentButton
                item={detail}
                name={item.name}
                size={18}
                onClick={() => {
                  setTab("comments");
                  tabsRef.current?.scrollIntoView({
                    behavior: "smooth",
                    block: "nearest",
                  });
                }}
              />
            ) : (
              <span aria-hidden="true">
                <Icon name="comment" size={18} strokeWidth={1.5} />
              </span>
            )}
            {MARKS.map((mark) =>
              detail ? (
                <MarkButton
                  key={mark}
                  type={item.type}
                  itemKey={detail.key}
                  name={item.name}
                  mark={mark}
                  size={18}
                  // Room here: "Mark as completed" / "Completed"
                  label={mark === "completed" ? "always" : undefined}
                />
              ) : (
                // Still loading: the icon in its place, so nothing jumps
                <span key={mark} aria-hidden="true">
                  <Icon name={mark} size={18} strokeWidth={1.5} />
                </span>
              ),
            )}
          </div>

          {/* Tabs: DOC's information, or the comments. Arrow keys are not
              needed for two tabs: Tab reaches both. */}
          <div className="item-detail__tabs" role="tablist" ref={tabsRef}>
            <TabButton id="overview" current={tab} onSelect={setTab}>
              Overview
            </TabButton>
            <TabButton id="comments" current={tab} onSelect={setTab}>
              Comments
            </TabButton>
          </div>

          <div
            id="detail-panel-overview"
            role="tabpanel"
            aria-labelledby="detail-tab-overview"
            hidden={tab !== "overview"}
          >
          {/* aria-live: screen readers hear when loading ends */}
          <div aria-live="polite">
            {loading && <p className="item-detail__note">Loading details…</p>}
            {failed && (
              <p className="item-detail__note">
                Details aren’t available right now.
              </p>
            )}
          </div>

          {doc && <DocDetailView doc={doc} onSelectRelated={onSelectRelated} />}

          {detail && !doc && (
            // DOC has no page for it, or its page is about something else
            // (10 huts link to a "hut removals" notice)
            <p className="item-detail__note">
              We don’t have DOC’s page for this {item.type}.
              {detail.source_page_url && (
                <>
                  {" "}
                  <a
                    href={detail.source_page_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Check DOC’s website
                  </a>
                  .
                </>
              )}
            </p>
          )}
          </div>

          <div
            id="detail-panel-comments"
            role="tabpanel"
            aria-labelledby="detail-tab-comments"
            hidden={tab !== "comments"}
          >
            {tab === "comments" &&
              (detail ? (
                // key: after a sign-in or out, load again ("mine" changes)
                <CommentsTab key={user?.id ?? "signed-out"} item={detail} />
              ) : (
                <p className="item-detail__note">
                  {failed
                    ? "Comments aren’t available right now."
                    : "Loading comments…"}
                </p>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ItemDetail;

function TabButton({
  id,
  current,
  onSelect,
  children,
}: {
  id: DetailTab;
  current: DetailTab;
  onSelect: (tab: DetailTab) => void;
  children: ReactNode;
}) {
  const selected = id === current;
  return (
    <button
      type="button"
      role="tab"
      id={`detail-tab-${id}`}
      aria-selected={selected}
      aria-controls={`detail-panel-${id}`}
      className={`item-detail__tab${selected ? " item-detail__tab--selected" : ""}`}
      onClick={() => onSelect(id)}
    >
      {children}
    </button>
  );
}
