// The filter choices: what the user picked in the filter panel.
// It stores the choices, not the URL: filterParams() below turns them into
// the query parameters for GET /api/trails/items. So the panel and the API
// format can change separately.
//
// Search and filters are separate jobs (PLAN.md): the search box picks
// *where*; these filters pick *what* is shown in the result list and on the map.

export type TrackGrade =
  "Easiest" | "Easy" | "Intermediate" | "Advanced" | "Expert";

export type CampsiteCategory =
  "Great Walk" | "Serviced" | "Standard" | "Basic" | "Backcountry";

// A range from a chip, e.g. "1–3 hr" = { min: 60, max: 180 }.
// max: null = no upper limit ("Multi-day", "Over 20 km").
export type Range = {
  min: number;
  max: number | null;
};

// Tracks, huts and campsites are always all shown (no "Show" filter): these
// filters narrow each kind down.
export type SearchFilter = {
  // Track-only filters: they never hide huts or campsites.
  grades: TrackGrade[]; // any of these (empty = all grades)
  timeMinutes: Range | null; // null = any time
  lengthKm: Range | null; // null = any length
  // Hut-only filter
  hutBookable: boolean; // true = bookable huts only
  // Campsite-only filter
  campsiteCategories: CampsiteCategory[]; // any of these (empty = all)
};

// The start, and what "Clear all" goes back to: no filter at all.
export const DEFAULT_SEARCH_FILTER: SearchFilter = {
  grades: [],
  timeMinutes: null,
  lengthKm: null,
  hutBookable: false,
  campsiteCategories: [],
};

// A chip value from the filter panel -> a Range:
// "60-180" -> { min: 60, max: 180 }, "1440-" -> { min: 1440, max: null }.
export function parseRange(value: string): Range {
  const [min, max] = value.split("-");
  return { min: Number(min), max: max ? Number(max) : null };
}

// The choices -> query parameters for GET /api/trails/items.
// Only what is set is added: an empty choice means "no filter", so it is left
// out. Lists repeat the name (?grade=Easy&grade=Intermediate).
// The area (bbox, lat/lng) and the page are added by the caller.
//
// No `types`: the API then returns all three kinds.
// Note: the API ignores these params until the backend filter step adds them.
export function filterParams(filter: SearchFilter): URLSearchParams {
  const params = new URLSearchParams();

  for (const grade of filter.grades) params.append("grade", grade);
  addRange(params, "time", "minutes", filter.timeMinutes);
  addRange(params, "length", "km", filter.lengthKm);
  if (filter.hutBookable) params.append("hut_bookable", "true");
  for (const category of filter.campsiteCategories) {
    params.append("campsite_category", category);
  }

  return params;
}

// e.g. ("time", "minutes", { min: 60, max: 180 })
//   -> time_min_minutes=60 & time_max_minutes=180
// A min of 0 adds nothing: "from 0" is not a filter.
function addRange(
  params: URLSearchParams,
  name: string,
  unit: string,
  range: Range | null,
) {
  if (!range) return;
  if (range.min > 0) params.append(`${name}_min_${unit}`, String(range.min));
  if (range.max !== null) {
    params.append(`${name}_max_${unit}`, String(range.max));
  }
}
