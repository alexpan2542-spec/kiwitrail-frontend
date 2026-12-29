// One row of the search dropdown, as GET /api/trails/search returns it.
// The API returns an array of these, best match first: SearchSuggestion[]
export type SearchSuggestion = {
  // What a click does:
  // "item"  = a track, hut or campsite: open it on the map
  // "place" = a region, suburb, town, peak...: move the map there, list nearby items
  kind: "item" | "place";
  // "track", "hut", "campsite", "region", "district", "suburb",
  // or a LINZ place type in snake_case: "national_park", "peak", "lake", "stream"...
  type: string;
  label: string; // the type for people: "Hut", "National Park"
  id: number; // the id in its own table; type + id is unique ("track-828")
  name: string; // with macrons: "Taupō"
  context: string | null; // where it is: the region, or a suburb's city
  lat: number; // where the map goes
  lng: number;
  // Areas and tracks: [minLng, minLat, maxLng, maxLat], to fit the map to it.
  // null for a point (a hut, a peak): zoom to the point instead.
  bbox: [number, number, number, number] | null;
};
