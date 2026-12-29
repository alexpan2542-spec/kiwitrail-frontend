import { TRACK_GRADES, type IconName, type MarkerKind, type TrackGradeName } from "./iconShapes";

// The search and the item list send a `type` string ("hut", "suburb",
// "scenic_reserve", "hill" … about 60 kinds). These sets sort them into the
// few icons we have; anything not listed gets the map pin.
const CITY_TYPES = new Set(["city", "town", "suburb", "village", "locality"]);
const AREA_TYPES = new Set([
  "region",
  "district",
  "area",
  "national_park",
  "conservation_park",
  "forest",
  "bush",
  "wetland",
  "ecological_area",
  "amenity_area",
]);
const PEAK_TYPES = new Set(["peak", "hill", "range", "ridge", "trig_station", "crater"]);

export function iconForType(type: string): IconName {
  if (type === "track" || type === "hut" || type === "campsite") return type;
  if (CITY_TYPES.has(type)) return "city";
  // All reserves: scenic_reserve, marine_reserve, nature_reserve …
  if (AREA_TYPES.has(type) || type.endsWith("_reserve")) return "area";
  if (PEAK_TYPES.has(type)) return "peak";
  return "place";
}

// Tracks, huts and campsites are items (green); the rest are places (grey)
export function markerKindForType(type: string): MarkerKind {
  return type === "track" || type === "hut" || type === "campsite" ? "item" : "place";
}

// DOC writes a track's difficulty as text, sometimes more than one grade:
// "Easy, Advanced". Returns the hardest grade in it (so the icon never makes
// a track look easier than it is), or null if none is known.
export function hardestGrade(difficulty: string | null): TrackGradeName | null {
  if (!difficulty) return null;
  const words = difficulty.split(",").map((word) => word.trim().toLowerCase());
  for (let i = TRACK_GRADES.length - 1; i >= 0; i--) {
    if (words.includes(TRACK_GRADES[i].toLowerCase())) return TRACK_GRADES[i];
  }
  return null;
}
