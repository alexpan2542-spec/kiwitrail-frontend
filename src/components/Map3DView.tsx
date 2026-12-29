import { useEffect, useRef, useState } from "react";
import {
  LngLatBounds,
  Map as MapLibreMap,
  Marker,
  NavigationControl,
  type GeoJSONSource,
  type IControl,
  type PaddingOptions,
} from "maplibre-gl";
import type { Feature } from "geojson";
import {
  leafletToMaplibreZoom,
  maplibreToLeafletZoom,
  TERRAIN_EXAGGERATION,
  terrainStyle,
  TILT,
} from "../map/terrain3d";
import { PHONE_MAX_WIDTH } from "../map/visibleArea";
import { SELECTED_COLOR } from "../icons/iconShapes";
import { pinElement } from "../map/pins3d";
import { useTrackLine } from "../hooks/useTrackLine";
import { itemKey, type ItemKey, type MapMarker } from "../type/SearchResult";
import "./Map3DView.css";

export type MapCamera = { lat: number; lng: number; zoom: number }; // Leaflet zoom

type Map3DViewProps = {
  start: MapCamera; // where the 2D map was: the 3D map opens there
  track: Feature | null; // the selected track's line
  point: { lat: number; lng: number } | null; // a selected hut or campsite
  onExit: (camera: MapCamera) => void; // "2D": where the 3D map is now
  // The items near where 3D was opened (useNearbyItems): pins to pick from.
  // Not reloaded when the 3D map moves.
  nearby: MapMarker[];
  selectedKey: ItemKey | null;
  onSelectItem: (item: MapMarker) => void; // a pin was clicked
};

// Space to keep free when flying to something: the side column on the left
// (big screens), the result sheet at the bottom (phones)
function flyPadding(map: MapLibreMap): PaddingOptions {
  return map.getContainer().clientWidth <= PHONE_MAX_WIDTH
    ? { top: 80, right: 20, bottom: window.innerHeight * 0.45 + 20, left: 20 }
    : { top: 60, right: 60, bottom: 60, left: 440 };
}

// The "2D" button, as a MapLibre control: MapLibre stacks it with its own
// zoom buttons in the bottom-right corner (like the 3D button in 2D). It is a
// one-button "ctrl-group", so it gets the same white box and hover as zoom.
class TwoDControl implements IControl {
  private box: HTMLDivElement | undefined;
  private onClick: () => void;
  constructor(onClick: () => void) {
    this.onClick = onClick;
  }
  onAdd() {
    this.box = document.createElement("div");
    this.box.className = "maplibregl-ctrl maplibregl-ctrl-group";
    const button = document.createElement("button");
    button.type = "button";
    button.className = "map3d__switch-button";
    button.textContent = "2D";
    button.title = "Back to the 2D map";
    button.setAttribute("aria-label", "Switch to the 2D map");
    button.addEventListener("click", this.onClick);
    this.box.append(button);
    return this.box;
  }
  onRemove() {
    this.box?.remove();
  }
}

// The 3D map: LINZ aerial photos on LINZ terrain, tilted (MapLibre GL).
// Shown instead of the Leaflet map while 3D is on (MapPage). It starts where
// the 2D map was and tilts; "2D" hands back where it is now.
// Pins: only the items near where 3D was opened (not every item: that was
// far too many), plus the selected one.
export default function Map3DView({
  start,
  track,
  point,
  onExit,
  nearby,
  selectedKey,
  onSelectItem,
}: Map3DViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const [loaded, setLoaded] = useState(false);
  // The latest onExit, for the 2D button made once in the effect below
  const onExitRef = useRef(onExit);
  const onSelectRef = useRef(onSelectItem);
  useEffect(() => {
    onExitRef.current = onExit;
    onSelectRef.current = onSelectItem;
  }, [onExit, onSelectItem]);

  // The map, once. `start` is only read when it is made (a ref, not a
  // dependency): after that, the camera is the user's.
  const startRef = useRef(start);
  useEffect(() => {
    if (!containerRef.current) return;
    const start = startRef.current;
    const map = new MapLibreMap({
      container: containerRef.current,
      style: terrainStyle(),
      center: [start.lng, start.lat],
      zoom: leafletToMaplibreZoom(start.zoom),
      maxPitch: 85,
      attributionControl: { compact: true },
    });
    mapRef.current = map;

    // MapLibre puts each new bottom control on top of the ones before it:
    // zoom first, so "2D" sits above it (like 3D above the 2D map's buttons)
    map.addControl(new NavigationControl({ visualizePitch: true }), "bottom-right");
    map.addControl(
      new TwoDControl(() => {
        const center = map.getCenter();
        onExitRef.current({
          lat: center.lat,
          lng: center.lng,
          zoom: maplibreToLeafletZoom(map.getZoom()),
        });
      }),
      "bottom-right",
    );

    map.on("load", () => {
      map.setTerrain({ source: "terrain", exaggeration: TERRAIN_EXAGGERATION });
      // The selected track: a white casing under a magenta line (as in 2D).
      // MapLibre lays it over the ground.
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
        paint: { "line-color": SELECTED_COLOR, "line-width": 4 },
      });
      // A track pin under the mouse: its line, dashed (as in 2D: a lighter
      // white line under magenta dashes)
      map.addSource("hover-track", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });
      map.addLayer({
        id: "hover-track-casing",
        type: "line",
        source: "hover-track",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": "#fff", "line-width": 5, "line-opacity": 0.8 },
      });
      map.addLayer({
        id: "hover-track-dashes",
        type: "line",
        source: "hover-track",
        layout: { "line-join": "round" },
        // Dash and gap in line widths: 2 x 3px dashes, 2.3 x 3px gaps
        paint: { "line-color": SELECTED_COLOR, "line-width": 3, "line-dasharray": [2, 2.3] },
      });
      setLoaded(true);
      // From looking down (like the 2D map) to tilted: the user sees the
      // switch happen
      map.easeTo({ pitch: TILT, bearing: -15, duration: 1200 });
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // The selected track's line. A track selected while in 3D: fly to it
  // (the first one is already in view: the 2D map had flown to it).
  const firstTrackRef = useRef(true);
  useEffect(() => {
    const map = mapRef.current;
    if (!loaded || !map) return;
    const source = map.getSource("track") as GeoJSONSource;
    source.setData({ type: "FeatureCollection", features: track ? [track] : [] });

    const isFirst = firstTrackRef.current;
    firstTrackRef.current = false;
    if (!track || isFirst) return;
    const bounds = new LngLatBounds();
    const add = (c: unknown): void => {
      if (Array.isArray(c) && typeof c[0] === "number") bounds.extend(c as [number, number]);
      else if (Array.isArray(c)) c.forEach(add);
    };
    if ("coordinates" in track.geometry) add(track.geometry.coordinates);
    if (bounds.isEmpty()) return;
    map.fitBounds(bounds, {
      padding: flyPadding(map),
      pitch: TILT,
      maxZoom: 14,
      duration: 1500,
    });
  }, [loaded, track]);

  // The nearby pins. The selected one is magenta and on top. A click selects
  // the item, as a card or a 2D marker does.
  // Hovering a track's pin previews its line, dashed (not the selected
  // track: it already has its solid line).
  const selectedIsNearby = nearby.some((item) => itemKey(item) === selectedKey);
  const [hoveredTrackId, setHoveredTrackId] = useState<number | null>(null);
  useEffect(() => {
    const map = mapRef.current;
    if (!loaded || !map) return;
    const pins = nearby.map((item) => {
      const selected = itemKey(item) === selectedKey;
      const element = pinElement(item, selected);
      element.addEventListener("click", (event) => {
        event.stopPropagation();
        onSelectRef.current(item);
      });
      if (item.type === "track" && !selected) {
        element.addEventListener("mouseenter", () => setHoveredTrackId(item.id));
        element.addEventListener("mouseleave", () => setHoveredTrackId(null));
      }
      return new Marker({ element, anchor: "bottom" })
        .setLngLat([item.lng, item.lat])
        .addTo(map);
    });
    return () => {
      pins.forEach((pin) => pin.remove());
      // A removed pin never gets its "mouse left": end the preview here
      setHoveredTrackId(null);
    };
  }, [loaded, nearby, selectedKey]);

  // The hovered track's line (loaded after a short wait, then cached:
  // useTrackLine, shared with the 2D map)
  const hoverLine = useTrackLine(hoveredTrackId);
  useEffect(() => {
    const map = mapRef.current;
    if (!loaded || !map) return;
    const source = map.getSource("hover-track") as GeoJSONSource;
    source.setData({ type: "FeatureCollection", features: hoverLine ? [hoverLine] : [] });
  }, [loaded, hoverLine]);

  // A selected hut or campsite: fly to it (one selected while in 3D). A pink
  // dot marks it only when it has no pin (it is not nearby).
  const firstPointRef = useRef(true);
  useEffect(() => {
    const map = mapRef.current;
    if (!loaded || !map || !point) return;
    const dot = document.createElement("div");
    dot.className = "map3d__point";
    dot.style.background = SELECTED_COLOR;
    const marker = selectedIsNearby
      ? null
      : new Marker({ element: dot }).setLngLat([point.lng, point.lat]).addTo(map);

    const isFirst = firstPointRef.current;
    firstPointRef.current = false;
    if (!isFirst) {
      map.flyTo({
        center: [point.lng, point.lat],
        zoom: Math.max(map.getZoom(), 13),
        pitch: TILT,
        padding: flyPadding(map),
        duration: 1500,
      });
    }
    return () => {
      marker?.remove();
    };
  }, [loaded, point, selectedIsNearby]);

  return <div ref={containerRef} className="map3d" />;
}
