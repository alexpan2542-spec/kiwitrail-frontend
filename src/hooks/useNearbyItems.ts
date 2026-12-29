import { useEffect, useState } from "react";
import { filterParams, type SearchFilter } from "../type/SearchFilter";
import type { SearchResult } from "../type/SearchResult";

// How far "nearby" goes, and how many at most (nearest first)
const NEARBY_KM = 10;
const NEARBY_MAX = 50;

export type NearbyCenter = { lat: number; lng: number };

// The tracks, huts and campsites near one point, for the 3D map's pins.
// Loaded once for the point (and again only if the filters change): moving
// or zooming the 3D map loads nothing more, so it never fills with pins.
// Uses /items with a circle (the same filters as the list).
export function useNearbyItems(
  center: NearbyCenter | null,
  filter: SearchFilter,
): SearchResult[] {
  const [loaded, setLoaded] = useState<{ center: NearbyCenter; items: SearchResult[] }>();

  useEffect(() => {
    if (!center) return;
    const controller = new AbortController();
    const params = filterParams(filter);
    params.set("lat", String(center.lat));
    params.set("lng", String(center.lng));
    params.set("radius_km", String(NEARBY_KM));
    params.set("page_size", String(NEARBY_MAX));

    fetch(`/api/trails/items?${params}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((page: { items: SearchResult[] }) => setLoaded({ center, items: page.items }))
      .catch((error) => {
        // Aborted = 3D closed or a new point. Failing is quiet: the 3D map
        // still works, with no pins.
        if (!controller.signal.aborted) console.warn("Loading nearby items failed:", error);
      });
    return () => controller.abort();
  }, [center, filter]);

  // Only the answer for this point counts
  return center && loaded?.center === center ? loaded.items : [];
}
