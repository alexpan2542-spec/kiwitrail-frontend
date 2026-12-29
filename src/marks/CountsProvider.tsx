import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import {
  CountsContext,
  countId,
  type CountedItem,
  type CountsState,
} from "./CountsContext";

// The API answers at most this many items per request (one page of cards)
const MAX_PER_REQUEST = 100;

type Numbers = { likes: number; comments: number };
type ItemCounts = CountedItem & Numbers;

// The public numbers next to the icons (likes and comments), for everyone,
// signed in or not.
//
// GET /api/trails/counts, not part of the result list: the list is cached
// for an hour, likes and comments change all the time. Each item is asked
// for once; after that, my own likes and comments change the numbers here
// directly (adjustLikes, adjustComments).
function CountsProvider({ children }: { children: ReactNode }) {
  const [numbers, setNumbers] = useState<ReadonlyMap<string, Numbers>>(
    new Map(),
  );
  // Asked for already (loaded or on its way): don't ask twice
  const askedRef = useRef<Set<string>>(new Set());

  const load = useCallback((items: CountedItem[]) => {
    const missing = items.filter((item) => !askedRef.current.has(countId(item)));
    if (missing.length === 0) return;
    for (const item of missing) askedRef.current.add(countId(item));

    for (let i = 0; i < missing.length; i += MAX_PER_REQUEST) {
      const part = missing.slice(i, i + MAX_PER_REQUEST);
      const query = part
        .map((item) => `items=${encodeURIComponent(countId(item))}`)
        .join("&");
      fetch(`/api/trails/counts?${query}`)
        .then((response) => {
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          return response.json() as Promise<ItemCounts[]>;
        })
        .then((counts) => {
          setNumbers((old) => {
            const next = new Map(old);
            for (const c of counts) {
              next.set(countId(c), { likes: c.likes, comments: c.comments });
            }
            return next;
          });
        })
        .catch((error) => {
          console.error("Loading the counts failed:", error);
          // Ask again next time these items are shown
          for (const item of part) askedRef.current.delete(countId(item));
        });
    }
  }, []);

  const adjust = useCallback(
    (item: CountedItem, field: keyof Numbers, delta: 1 | -1) => {
      setNumbers((old) => {
        const id = countId(item);
        const now = old.get(id);
        if (now === undefined) return old; // not loaded: its load will be right
        const next = new Map(old);
        next.set(id, { ...now, [field]: Math.max(0, now[field] + delta) });
        return next;
      });
    },
    [],
  );
  const adjustLikes = useCallback(
    (item: CountedItem, delta: 1 | -1) => adjust(item, "likes", delta),
    [adjust],
  );
  const adjustComments = useCallback(
    (item: CountedItem, delta: 1 | -1) => adjust(item, "comments", delta),
    [adjust],
  );

  const value = useMemo<CountsState>(
    () => ({
      likes: (item) => numbers.get(countId(item))?.likes,
      comments: (item) => numbers.get(countId(item))?.comments,
      load,
      adjustLikes,
      adjustComments,
    }),
    [numbers, load, adjustLikes, adjustComments],
  );

  return (
    <CountsContext.Provider value={value}>{children}</CountsContext.Provider>
  );
}

export default CountsProvider;
