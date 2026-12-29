// One track, hut or campsite in the result list: an item of
// GET /api/trails/items (the backend's ItemSummary).
export type SearchResult = {
  type: "track" | "hut" | "campsite";
  id: number; // unique within its type only: track 5 and hut 5 both exist
  // DOC's id for it (a track: its DOC link id; a hut or campsite: its asset
  // id). Unlike `id`, it stays the same when the backend rebuilds its data,
  // so saves and comments use it (with the type).
  key: string;
  name: string;
  region: string | null;
  lat: number; // a point on it, for the marker
  lng: number;
  difficulty: string | null; // tracks only, as DOC writes it: "Easy, Advanced"
  completion_time: string | null; // tracks only, as DOC writes it: "2 hr return"
  thumbnail_url: string | null;
};

// One page of results, as the API sends it.
export type ItemPage = {
  items: SearchResult[];
  total: number; // all results for this area and filter, not only this page
  page: number;
  page_size: number;
};

// One item's identity: "track-828". An id alone is not enough (track 5 and
// hut 5 both exist), so the type is part of it. A string, so React compares
// it by value: the same item in a reloaded list has the same key.
export type ItemKey = `${SearchResult["type"]}-${number}`;

// The one place a key is made: for the list, the markers and the search.
export function itemKey(item: Pick<SearchResult, "type" | "id">): ItemKey {
  return `${item.type}-${item.id}`;
}

// One map marker (GET /api/trails/markers): every item in the view, not
// only the list's page. Less than a SearchResult (no time, no distance).
export type MapMarker = Pick<
  SearchResult,
  | "type"
  | "id"
  | "key"
  | "name"
  | "region"
  | "lat"
  | "lng"
  | "difficulty"
  | "thumbnail_url"
>;

// What the app keeps about the selected item: enough to show its header
// at once, before (or without) its details. A SearchResult has all of
// these, and a search suggestion can make one too.
export type SelectedItem = Pick<
  SearchResult,
  "type" | "id" | "name" | "region" | "thumbnail_url"
>;

export const ITEM_TYPE_LABELS: Record<SearchResult["type"], string> = {
  track: "Track",
  hut: "Hut",
  campsite: "Campsite",
};

// DOC has no photo for some items (about 235) and links to its grey
// "no photo" image instead: .../images/no-photo/no-photo-220x140.jpg.
// It loads fine, so onError never fires: treat it as "no photo".
// (Better later in the backend import: store NULL instead.)
export function hasRealPhoto(url: string | null): url is string {
  return url !== null && !url.includes("/no-photo/");
}
