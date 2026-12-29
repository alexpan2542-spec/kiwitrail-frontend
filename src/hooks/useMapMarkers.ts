import { useEffect, useState } from "react";
import { filterParams, type SearchFilter } from "../type/SearchFilter";
import type { SearchArea } from "../type/SearchArea";
import type { MapMarker } from "../type/SearchResult";

// Every track, hut and campsite in the area, for the map: the same area and
// filters as the result list, so the map and the list never disagree (the
// list shows the first page of these; "Show more" shows more of them).
// The old markers stay until the new ones arrive, so the map never goes
// empty while it loads.
export function useMapMarkers(
  filter: SearchFilter,
  area: SearchArea | null,
): MapMarker[] {
  const [markers, setMarkers] = useState<MapMarker[]>([]);

  // Loading from the server is syncing with something outside React. It runs
  // again when the area (a map move) or the filter changes.
  useEffect(() => {
    if (!area) return; // the map is not ready yet
    const controller = new AbortController();

    async function load(bbox: string) {
      const params = filterParams(filter);
      params.set("bbox", bbox);
      try {
        const response = await fetch(`/api/trails/markers?${params}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        setMarkers(await response.json());
      } catch (error) {
        // Aborted = a newer move or filter replaced this request
        if (controller.signal.aborted) return;
        // Keep the old markers: the list still works and shows the error
        console.error("Loading the map markers failed:", error);
      }
    }

    load(area.bbox);
    // A newer move or filter before the answer came: cancel this one, so an
    // old answer can't replace newer markers.
    return () => controller.abort();
  }, [filter, area]);

  return markers;
}
