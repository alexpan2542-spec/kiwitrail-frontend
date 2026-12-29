import { useEffect, useState } from "react";
import type { Feature } from "geojson";

// GET /api/trails/tracks/{id} (the backend's TrackDetail)
export type TrackDetail = {
  id: number;
  name: string;
  introduction: string | null;
  difficulty: string | null; // as DOC writes it: "Easy, Advanced"
  completion_time: string | null; // as DOC writes it: "2 hr return"
  thumbnail_url: string | null;
  source_page_url: string | null; // the walk's page on doc.govt.nz
  weather_url: string | null; // the nearest NIWA forecast
  geom_geojson: Feature; // the whole line (a MultiLineString)
};

// What came back, and for which track. Keeping the id with it means an old
// answer is never shown for a new track: while the new one loads, the ids
// differ, so the hook returns "nothing yet".
type Loaded =
  | { trackId: number; detail: TrackDetail; failed: false }
  | { trackId: number; detail: null; failed: true };

// The selected track's details, loaded once and shared: the map draws the
// line from it, the result panel shows the text. null = not a track.
// A custom hook: the same "load when the id changes, cancel the old one"
// logic as the result list, kept in one place.
export function useTrackDetail(trackId: number | null): {
  detail: TrackDetail | null;
  failed: boolean;
} {
  const [loaded, setLoaded] = useState<Loaded>();

  // Loading from the server is syncing with something outside React
  useEffect(() => {
    if (trackId === null) return; // not a track: nothing to load
    const controller = new AbortController();

    async function load(id: number) {
      try {
        const response = await fetch(`/api/trails/tracks/${id}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        setLoaded({ trackId: id, detail: await response.json(), failed: false });
      } catch (error) {
        // Aborted = another track was selected first: not an error
        if (controller.signal.aborted) return;
        console.error("Loading the track failed:", error);
        setLoaded({ trackId: id, detail: null, failed: true });
      }
    }

    load(trackId);
    // A new track (or none) before the answer came: cancel it, so a slow
    // old answer can't replace the new one.
    return () => controller.abort();
  }, [trackId]);

  // Only an answer for *this* track counts
  if (trackId === null || loaded?.trackId !== trackId) {
    return { detail: null, failed: false };
  }
  return { detail: loaded.detail, failed: loaded.failed };
}
