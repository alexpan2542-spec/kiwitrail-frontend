import { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";
import { visibleArea } from "../map/visibleArea";
import type { SearchArea } from "../type/SearchArea";

// Wait this long after the map stops before reporting: quick pans in a row
// then send one request, not one per stop.
const SETTLE_MS = 300;

type MapAreaWatcherProps = {
  // The visible area changed. Pass a stable function (e.g. a state setter):
  // a new function on every render would set the listeners up again.
  onAreaChange: (area: SearchArea) => void;
};

// Tells the page what part of the map the user can see: once when the map
// appears, then after every pan, zoom or fly. It draws nothing.
// It must be a child of <MapContainer>, because useMap() only works there.
function MapAreaWatcher({ onAreaChange }: MapAreaWatcherProps) {
  const map = useMap();
  // The last area sent, as text: a move that ends in the same box must not
  // reload the list. A ref, so it survives StrictMode running the effect twice.
  const lastSent = useRef("");

  // Listening to the map is syncing with something outside React: an effect.
  useEffect(() => {
    let timer: number | undefined;

    function report() {
      const area = visibleArea(map);
      const key = `${area.bbox}|${area.lat}|${area.lng}`;
      if (key === lastSent.current) return;
      lastSent.current = key;
      onAreaChange(area);
    }

    // "moveend", not "move": "move" fires many times a second while dragging
    // or flying; "moveend" fires once, when the map stops (also after a zoom).
    function handleMoveEnd() {
      window.clearTimeout(timer);
      timer = window.setTimeout(report, SETTLE_MS);
    }

    // The first view: Leaflet sends no "moveend" when the map first appears,
    // so read it once here. No wait: the user should see results at once.
    map.whenReady(report);
    map.on("moveend", handleMoveEnd);

    return () => {
      map.off("moveend", handleMoveEnd);
      window.clearTimeout(timer);
    };
  }, [map, onAreaChange]);

  return null;
}

export default MapAreaWatcher;
