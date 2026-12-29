import { createContext, useContext } from "react";
import type { SearchResult } from "../type/SearchResult";

// What the counts need of an item: its type and stable key
export type CountedItem = Pick<SearchResult, "type" | "key">;

export type CountsState = {
  // Numbers of likes and comments; undefined = not loaded yet (no number)
  likes: (item: CountedItem) => number | undefined;
  comments: (item: CountedItem) => number | undefined;
  // Ask the server for the items that aren't loaded yet
  load: (items: CountedItem[]) => void;
  // My own like / comment: +1 or -1 at once, without asking the server
  adjustLikes: (item: CountedItem, delta: 1 | -1) => void;
  adjustComments: (item: CountedItem, delta: 1 | -1) => void;
};

export const CountsContext = createContext<CountsState | null>(null);

export function useCounts(): CountsState {
  const counts = useContext(CountsContext);
  if (!counts) throw new Error("useCounts() must be inside <CountsProvider>");
  return counts;
}

// "hut:100065590"
export function countId(item: CountedItem): string {
  return `${item.type}:${item.key}`;
}
