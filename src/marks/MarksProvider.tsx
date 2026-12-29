import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "../auth/AuthContext";
import { useCounts, type CountedItem } from "./CountsContext";
import {
  MarksContext,
  markId,
  type Mark,
  type MarkId,
  type MarksState,
  type MyMark,
} from "./MarksContext";

// How long the "couldn't save" note stays
const FAILED_NOTE_MS = 4000;

// "track:c6e4…:save" -> "/api/trails/marks/track/c6e4…/save"
function markUrl(id: MarkId): string {
  return `/api/trails/marks/${id.split(":").join("/")}`;
}

// "track:c6e4…:like" -> the item, if it is a like (its count changes too)
function likedItem(id: MarkId): CountedItem | null {
  const [type, key, mark] = id.split(":");
  return mark === "like" ? { type: type as CountedItem["type"], key } : null;
}

// The signed-in user's "save" and "completed" marks, for every card.
//
// key={userId}: when someone signs in or out, React throws the old marks
// away and starts fresh (no reset code, and one user's marks can't leak
// into the next user's).
function MarksProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  return (
    <UserMarks key={userId ?? "signed-out"} userId={userId}>
      {children}
    </UserMarks>
  );
}

// Optimistic: a click changes the icon at once, and the server is told
// after. Two sets:
//   wanted   what the user asked for last (what the icons show)
//   onServer what the server has confirmed
// sync() sends PUT or DELETE until the server has what the user wants, one
// request at a time per mark. So fast clicks (save, unsave, save) can't
// arrive in the wrong order, and a click while a request is on its way is
// sent after it. PUT and DELETE are idempotent, so sending one again is
// always safe. If the server says no, the icon goes back to onServer.
function UserMarks({
  userId,
  children,
}: {
  userId: number | null;
  children: ReactNode;
}) {
  const [wanted, setWanted] = useState<ReadonlySet<MarkId>>(new Set());
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState<MarkId | null>(null);
  const { adjustLikes } = useCounts();

  // Refs, not state: sync() reads them between requests, and they must be
  // the newest values, not the ones of the render that started it.
  const wantedRef = useRef<Set<MarkId>>(new Set());
  const onServerRef = useRef<Set<MarkId>>(new Set());
  const busyRef = useRef<Set<MarkId>>(new Set());
  // false after sign-out (unmounted): late answers change nothing
  const aliveRef = useRef(true);

  const show = useCallback((next: Set<MarkId>) => {
    wantedRef.current = next;
    setWanted(next);
  }, []);

  // Load the user's marks once
  useEffect(() => {
    aliveRef.current = true;
    if (userId === null) return;
    const controller = new AbortController();
    fetch("/api/trails/marks", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json() as Promise<MyMark[]>;
      })
      .then((marks) => {
        const ids = marks.map((m) => markId(m.type, m.key, m.mark));
        onServerRef.current = new Set(ids);
        show(new Set(ids));
        setReady(true);
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        // The buttons stay off (not ready): better than showing wrong marks
        console.error("Loading your saved items failed:", error);
      });
    return () => {
      aliveRef.current = false;
      controller.abort();
    };
  }, [userId, show]);

  // The "couldn't save" note goes away by itself
  useEffect(() => {
    if (failed === null) return;
    const timer = setTimeout(() => setFailed(null), FAILED_NOTE_MS);
    return () => clearTimeout(timer);
  }, [failed]);

  const sync = useCallback(
    async (id: MarkId) => {
      if (busyRef.current.has(id)) return; // the running sync sees the change
      busyRef.current.add(id);
      try {
        while (aliveRef.current) {
          const want = wantedRef.current.has(id);
          if (want === onServerRef.current.has(id)) break; // nothing to send
          const response = await fetch(markUrl(id), {
            method: want ? "PUT" : "DELETE",
          });
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          const confirmed = new Set(onServerRef.current);
          if (want) confirmed.add(id);
          else confirmed.delete(id);
          onServerRef.current = confirmed;
        }
      } catch (error) {
        if (!aliveRef.current) return;
        console.error("Saving the mark failed:", error);
        // Show what the server really has (and undo the count's +1 or -1)
        const back = new Set(wantedRef.current);
        const wasShown = back.has(id);
        if (onServerRef.current.has(id)) back.add(id);
        else back.delete(id);
        const liked = likedItem(id);
        if (liked && wasShown !== back.has(id)) {
          adjustLikes(liked, back.has(id) ? 1 : -1);
        }
        show(back);
        setFailed(id);
      } finally {
        busyRef.current.delete(id);
      }
    },
    [show, adjustLikes],
  );

  const value = useMemo<MarksState>(() => {
    function toggle(id: MarkId) {
      const next = new Set(wantedRef.current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      // A like changes the public number at once too
      const liked = likedItem(id);
      if (liked) adjustLikes(liked, next.has(id) ? 1 : -1);
      show(next);
      setFailed(null);
      void sync(id);
    }
    function count(mark: Mark) {
      let n = 0;
      for (const id of wanted) if (id.endsWith(`:${mark}`)) n++;
      return n;
    }
    return { ready, isOn: (id) => wanted.has(id), count, toggle, failed };
  }, [ready, wanted, failed, sync, show, adjustLikes]);

  return <MarksContext.Provider value={value}>{children}</MarksContext.Provider>;
}

export default MarksProvider;
