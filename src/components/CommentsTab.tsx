import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "../auth/AuthContext";
import { useCounts, type CountedItem } from "../marks/CountsContext";
import {
  COMMENT_MAX_LENGTH,
  type Comment,
  type CommentPage,
} from "../type/Comment";
import { fullDate, timeAgo } from "../utils/timeAgo";
import "./CommentsTab.css";

const PAGE_SIZE = 10;
// A comment longer than this (characters or lines) is cut, with "Show more"
const LONG_CHARACTERS = 320;
const LONG_LINES = 6;
// Show the counter when this close to the limit
const COUNTER_FROM = COMMENT_MAX_LENGTH - 200;

function commentsUrl(item: CountedItem): string {
  return `/api/trails/comments/${item.type}/${item.key}`;
}

// What to tell the user when a write fails
function writeError(status: number, verb: string): string {
  if (status === 429) return "You’re commenting too fast. Wait a minute.";
  if (status === 401) return `Sign in again to ${verb}.`;
  return `Couldn’t ${verb}. Try again.`;
}

async function fetchPage(
  item: CountedItem,
  before: number | null,
  signal?: AbortSignal,
): Promise<CommentPage> {
  const params = new URLSearchParams({ limit: String(PAGE_SIZE) });
  if (before !== null) params.set("before", String(before));
  const response = await fetch(`${commentsUrl(item)}?${params}`, { signal });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return (await response.json()) as CommentPage;
}

async function sendText(
  url: string,
  method: "POST" | "PATCH",
  body: string,
): Promise<Comment> {
  const response = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ body }),
  });
  if (!response.ok) throw response.status;
  return response.json() as Promise<Comment>;
}

type CommentsTabProps = {
  item: CountedItem;
};

// The detail page's "Comments" tab: the box to write one (signed in), then
// the comments, newest first, 10 at a time.
// Give it key={user id}: after a sign-in or out the list is loaded again
// (each comment says whether it is "mine").
export default function CommentsTab({ item }: CommentsTabProps) {
  const { user } = useAuth();
  const { adjustComments } = useCounts();
  const [comments, setComments] = useState<Comment[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [status, setStatus] = useState<"loading" | "done" | "error">(
    "loading",
  );
  const [loadingMore, setLoadingMore] = useState(false);

  // The first page. Type and key, not `item`: the parent makes a new object
  // at every render, which would load the page again each time.
  const { type, key } = item;
  useEffect(() => {
    const controller = new AbortController();
    fetchPage({ type, key }, null, controller.signal)
      .then((page) => {
        setComments(page.comments);
        setHasMore(page.has_more);
        setStatus("done");
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        console.error("Loading the comments failed:", error);
        setStatus("error");
      });
    return () => controller.abort();
  }, [type, key]);

  async function showMore() {
    const last = comments.at(-1);
    if (!last) return;
    setLoadingMore(true);
    try {
      const page = await fetchPage(item, last.id);
      // A comment can be on both pages if someone deleted one in between
      const seen = new Set(comments.map((c) => c.id));
      setComments([...comments, ...page.comments.filter((c) => !seen.has(c.id))]);
      setHasMore(page.has_more);
    } catch (error) {
      console.error("Loading more comments failed:", error);
    } finally {
      setLoadingMore(false);
    }
  }

  function added(comment: Comment) {
    setComments((old) => [comment, ...old]);
    adjustComments(item, 1);
  }

  function changed(comment: Comment) {
    setComments((old) => old.map((c) => (c.id === comment.id ? comment : c)));
  }

  function removed(id: number) {
    setComments((old) => old.filter((c) => c.id !== id));
    adjustComments(item, -1);
  }

  return (
    <div className="comments">
      {user ? (
        <CommentForm item={item} onAdded={added} />
      ) : (
        <p className="comments__sign-in">
          Sign in (top right) to write a comment.
        </p>
      )}

      <div aria-live="polite">
        {status === "loading" && (
          <p className="comments__note">Loading comments…</p>
        )}
        {status === "error" && (
          <p className="comments__note">Comments aren’t available right now.</p>
        )}
        {status === "done" && comments.length === 0 && (
          <p className="comments__note">
            No comments yet. Be the first to share how it went.
          </p>
        )}
      </div>

      {comments.length > 0 && (
        <ul className="comments__list">
          {comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              onChanged={changed}
              onRemoved={removed}
            />
          ))}
        </ul>
      )}

      {hasMore && (
        <button
          type="button"
          className="comments__more"
          onClick={showMore}
          disabled={loadingMore}
        >
          {loadingMore ? "Loading…" : "Show more comments"}
        </button>
      )}
    </div>
  );
}

// ---------- Writing ----------

function CommentForm({
  item,
  onAdded,
}: {
  item: CountedItem;
  onAdded: (comment: Comment) => void;
}) {
  const { user } = useAuth();
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const empty = text.trim() === "";

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (empty || sending) return;
    setSending(true);
    setError(null);
    try {
      onAdded(await sendText(commentsUrl(item), "POST", text));
      setText(""); // only after it worked: a failed post keeps the text
    } catch (status) {
      console.error("Posting the comment failed:", status);
      setError(writeError(typeof status === "number" ? status : 0, "post"));
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="comments__form" onSubmit={submit}>
      <Avatar name={user?.name ?? "You"} pictureUrl={user?.picture_url ?? null} />
      <div className="comments__form-main">
        <textarea
          className="comments__textarea"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Write a comment…"
          aria-label="Write a comment"
          maxLength={COMMENT_MAX_LENGTH}
          rows={2}
        />
        <div className="comments__form-row">
          <span className="comments__error" role="status">
            {error}
          </span>
          {text.length >= COUNTER_FROM && (
            <span
              className={`comments__counter${text.length >= COMMENT_MAX_LENGTH ? " comments__counter--full" : ""}`}
            >
              {text.length}/{COMMENT_MAX_LENGTH}
            </span>
          )}
          <button
            type="submit"
            className="comments__post"
            disabled={empty || sending}
          >
            {sending ? "Posting…" : "Post"}
          </button>
        </div>
      </div>
    </form>
  );
}

// ---------- One comment ----------

function CommentItem({
  comment,
  onChanged,
  onRemoved,
}: {
  comment: Comment;
  onChanged: (comment: Comment) => void;
  onRemoved: (id: number) => void;
}) {
  const [mode, setMode] = useState<"read" | "edit" | "confirm-delete">("read");
  const [expanded, setExpanded] = useState(false);
  const [draft, setDraft] = useState(comment.body);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isLong =
    comment.body.length > LONG_CHARACTERS ||
    comment.body.split("\n").length > LONG_LINES;
  const url = `/api/trails/comments/${comment.id}`;

  async function save(event: FormEvent) {
    event.preventDefault();
    if (draft.trim() === "" || busy) return;
    setBusy(true);
    setError(null);
    try {
      onChanged(await sendText(url, "PATCH", draft));
      setMode("read");
    } catch (status) {
      console.error("Saving the comment failed:", status);
      setError(writeError(typeof status === "number" ? status : 0, "save"));
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(url, { method: "DELETE" });
      // 404: already gone (deleted in another tab): remove it here too
      if (!response.ok && response.status !== 404) throw response.status;
      onRemoved(comment.id);
    } catch (status) {
      console.error("Deleting the comment failed:", status);
      setError(writeError(typeof status === "number" ? status : 0, "delete"));
      setBusy(false);
    }
  }

  return (
    <li className="comment">
      <Avatar name={comment.author.name} pictureUrl={comment.author.picture_url} />
      <div className="comment__main">
        <p className="comment__meta">
          <span className="comment__author">
            {comment.mine ? "You" : comment.author.name}
          </span>
          {" · "}
          <time dateTime={comment.created_at} title={fullDate(comment.created_at)}>
            {timeAgo(comment.created_at)}
          </time>
          {comment.edited_at && (
            <span title={`Edited ${fullDate(comment.edited_at)}`}> · edited</span>
          )}
        </p>

        {mode === "edit" ? (
          <form onSubmit={save}>
            <textarea
              className="comments__textarea"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              aria-label="Edit your comment"
              maxLength={COMMENT_MAX_LENGTH}
              rows={3}
              autoFocus
            />
            <div className="comments__form-row">
              <span className="comments__error" role="status">
                {error}
              </span>
              <button
                type="button"
                className="comment__link"
                onClick={() => {
                  setDraft(comment.body);
                  setError(null);
                  setMode("read");
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="comments__post"
                disabled={draft.trim() === "" || busy}
              >
                {busy ? "Saving…" : "Save"}
              </button>
            </div>
          </form>
        ) : (
          <>
            {/* Plain text in a <p>: React escapes it, so "<script>" is just
                shown, never run. pre-line (CSS) keeps the line breaks. */}
            <p
              className={`comment__body${isLong && !expanded ? " comment__body--cut" : ""}`}
            >
              {comment.body}
            </p>
            {isLong && (
              <button
                type="button"
                className="comment__link"
                onClick={() => setExpanded(!expanded)}
              >
                {expanded ? "Show less" : "Show more"}
              </button>
            )}
          </>
        )}

        {comment.mine && mode === "read" && (
          <div className="comment__actions">
            <button
              type="button"
              className="comment__link"
              onClick={() => setMode("edit")}
            >
              Edit
            </button>
            <button
              type="button"
              className="comment__link"
              onClick={() => setMode("confirm-delete")}
            >
              Delete
            </button>
          </div>
        )}

        {mode === "confirm-delete" && (
          <div className="comment__confirm" role="group" aria-label="Delete?">
            <span>Delete this comment?</span>
            <button
              type="button"
              className="comment__link comment__link--danger"
              onClick={remove}
              disabled={busy}
            >
              {busy ? "Deleting…" : "Delete"}
            </button>
            <button
              type="button"
              className="comment__link"
              onClick={() => {
                setError(null);
                setMode("read");
              }}
              disabled={busy}
            >
              Cancel
            </button>
            <span className="comments__error" role="status">
              {error}
            </span>
          </div>
        )}
      </div>
    </li>
  );
}

// The author's Google photo, or their first letter in a circle
function Avatar({
  name,
  pictureUrl,
}: {
  name: string;
  pictureUrl: string | null;
}) {
  const [failed, setFailed] = useState(false);
  if (pictureUrl && !failed) {
    return (
      <img
        className="comments__avatar"
        src={pictureUrl}
        alt=""
        // Google's photo server may refuse requests that say where they
        // come from; this also keeps our URL private
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <span className="comments__avatar comments__avatar--letter" aria-hidden="true">
      {name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}
