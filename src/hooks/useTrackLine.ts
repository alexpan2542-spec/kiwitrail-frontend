import { useEffect, useState } from "react";
import type { Feature } from "geojson";
import type { TrackDetail } from "./useTrackDetail";

// Wait this long before loading: moving the mouse across the list or the
// map passes many tracks, and only the one it stops on should load
const HOVER_DELAY_MS = 150;

// Lines already loaded, by track id: hovering the same track again shows
// its line at once. (Only the lines are kept, not the whole details.)
const lines = new Map<number, Feature>();

// The line of the track under the mouse (null: none, or not loaded yet).
// It uses the same GET /api/trails/tracks/{id} as the selected track.
export function useTrackLine(trackId: number | null): Feature | null {
  const [loaded, setLoaded] = useState<{ trackId: number; line: Feature }>();

  useEffect(() => {
    if (trackId === null || lines.has(trackId)) return;
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/trails/tracks/${trackId}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const detail: TrackDetail = await response.json();
        lines.set(trackId, detail.geom_geojson);
        setLoaded({ trackId, line: detail.geom_geojson });
      } catch (error) {
        // Aborted = the mouse moved on: not an error. A failed preview is not
        // worth a message: the line just doesn't show.
        if (!controller.signal.aborted) console.warn("Track preview failed:", error);
      }
    }, HOVER_DELAY_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trackId]);

  if (trackId === null) return null;
  return lines.get(trackId) ?? (loaded?.trackId === trackId ? loaded.line : null);
}
