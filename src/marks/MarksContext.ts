import { createContext, useContext } from "react";
import type { SearchResult } from "../type/SearchResult";

// "save": I want to do it; "completed": I have done it (both private);
// "like": the heart, whose number everyone sees
export type Mark = "save" | "completed" | "like";

// One mark on one item, as GET /api/trails/marks returns it
export type MyMark = {
  type: SearchResult["type"];
  key: string; // the item's stable key (SearchResult.key)
  mark: Mark;
  created_at: string; // ISO date-time
  id: number; // the item's id today
  name: string;
};

// A mark as one string, for a Set: "track:c6e4e393…:save"
export type MarkId = `${SearchResult["type"]}:${string}:${Mark}`;

export function markId(
  type: SearchResult["type"],
  key: string,
  mark: Mark,
): MarkId {
  return `${type}:${key}:${mark}`;
}

export type MarksState = {
  // false while signed out, or until the user's marks are loaded: the
  // buttons wait, so a click can't be overwritten by the load
  ready: boolean;
  isOn: (id: MarkId) => boolean;
  // How many items have this mark (e.g. "Completed (3)" in the account menu)
  count: (mark: Mark) => number;
  // Changes the icon at once; the server is told in the background
  toggle: (id: MarkId) => void;
  // The mark whose last change the server refused (the icon went back)
  failed: MarkId | null;
};

export const MarksContext = createContext<MarksState | null>(null);

export function useMarks(): MarksState {
  const marks = useContext(MarksContext);
  if (!marks) throw new Error("useMarks() must be inside <MarksProvider>");
  return marks;
}
