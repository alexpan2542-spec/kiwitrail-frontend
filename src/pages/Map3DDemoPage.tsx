// TEMPORARY demo (2026-12-29): what a MapLibre GL 3D map looks like, to
// decide between MapLibre terrain and an own three.js scene. Not linked from
// the app: open /3d-demo. Delete this page (and `npm uninstall maplibre-gl`)
// if we don't use it.
import { useEffect, useRef, useState } from "react";
import {
  Map as MapLibreMap,
  NavigationControl,
  TerrainControl,
  type GeoJSONSource,
  type LngLatBoundsLike,
} from "maplibre-gl";
import { HAS_3D, terrainStyle } from "../map/terrain3d";
import "./Map3DDemoPage.css";

// Tracks to try: a search word (the first track it finds is shown)
const PRESETS = [
  "Tongariro Alpine Crossing",
  "Roys Peak Track",
  "Routeburn Track",
  "Lighthouse Walk",
];

type SearchHit = {
  kind: string;
  type: string;
  id: number;
  name: string;
  bbox: [number, number, number, number] | null;
};
type Route = { geojson: GeoJSON.Feature };

export default function Map3DDemoPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [preset, setPreset] = useState(PRESETS[0]);
  const [exaggeration, setExaggeration] = useState(1.5);
  const [message, setMessage] = useState<string | null>(null);

  // The map, once
  useEffect(() => {
    if (!containerRef.current || !HAS_3D) return;
    const map = new MapLibreMap({
      container: containerRef.current,
      style: terrainStyle(),
      center: [175.62, -39.11],
      zoom: 11,
      pitch: 60,
      bearing: -20,
      maxPitch: 85,
    });
    mapRef.current = map;
    map.addControl(new NavigationControl({ visualizePitch: true }));
    map.addControl(new TerrainControl({ source: "terrain", exaggeration: 1.5 }));
    map.on("load", () => {
      map.setTerrain({ source: "terrain", exaggeration: 1.5 });
      // The track: a white casing under a magenta line (as on the 2D map).
      // On 3D terrain, MapLibre drapes it over the ground.
      map.addSource("track", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });
      map.addLayer({
        id: "track-casing",
        type: "line",
        source: "track",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": "#fff", "line-width": 7, "line-opacity": 0.9 },
      });
      map.addLayer({
        id: "track-line",
        type: "line",
        source: "track",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": "#d6247a", "line-width": 4 },
      });
      setLoaded(true);
    });
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // A track: find it, draw its routes, fly to it tilted
  useEffect(() => {
    const map = mapRef.current;
    if (!loaded || !map) return;
    const controller = new AbortController();
    (async () => {
      try {
        const hits: SearchHit[] = await fetch(
          `/api/trails/search?q=${encodeURIComponent(preset)}&limit=8`,
          { signal: controller.signal },
        ).then((r) => r.json());
        const track = hits.find((h) => h.kind === "item" && h.type === "track");
        if (!track) {
          setMessage(`No track found for “${preset}”`);
          return;
        }
        const routes: Route[] = await fetch(`/api/trails/tracks/${track.id}/routes`, {
          signal: controller.signal,
        }).then((r) => r.json());
        const source = map.getSource("track") as GeoJSONSource;
        source.setData({ type: "FeatureCollection", features: routes.map((r) => r.geojson) });
        setMessage(track.name);
        if (track.bbox) {
          const [w, s, e, n] = track.bbox;
          map.fitBounds([w, s, e, n] as LngLatBoundsLike, {
            padding: 80,
            pitch: 60,
            bearing: -20,
            duration: 2500,
            maxZoom: 15,
          });
        }
      } catch (error) {
        if (!controller.signal.aborted) setMessage(`Couldn’t load the track: ${error}`);
      }
    })();
    return () => controller.abort();
  }, [loaded, preset]);

  // The height slider
  useEffect(() => {
    if (loaded) mapRef.current?.setTerrain({ source: "terrain", exaggeration });
  }, [loaded, exaggeration]);

  if (!HAS_3D) {
    return <p style={{ padding: 24 }}>VITE_LINZ_API_KEY is not set in .env.local.</p>;
  }

  return (
    <div className="demo3d">
      <div ref={containerRef} className="demo3d__map" />
      <div className="demo3d__panel">
        <h1>3D map demo (MapLibre GL)</h1>
        <p className="demo3d__hint">
          Drag to move · right-drag (or Ctrl + drag) to tilt and turn · scroll to zoom
        </p>
        <div className="demo3d__presets">
          {PRESETS.map((name) => (
            <button
              key={name}
              type="button"
              className={name === preset ? "is-on" : undefined}
              onClick={() => setPreset(name)}
            >
              {name}
            </button>
          ))}
        </div>
        <label className="demo3d__slider">
          Height × {exaggeration.toFixed(1)}
          <input
            type="range"
            min={1}
            max={3}
            step={0.1}
            value={exaggeration}
            onChange={(event) => setExaggeration(Number(event.target.value))}
          />
        </label>
        {message && <p className="demo3d__message">{message}</p>}
      </div>
    </div>
  );
}
