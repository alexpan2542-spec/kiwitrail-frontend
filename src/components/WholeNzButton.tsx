import { useMap } from "react-leaflet";
import { NZ_BOUNDS } from "../map/nzView";
import { flyPadding } from "../map/visibleArea";

// The "show all of New Zealand" button in the map's corner stack (above
// "my location"): flies back out to both islands, in the part of the map the
// side column doesn't cover. The result list then follows the new map area,
// as after any move.
// It must be under <MapContainer> (it uses useMap).
export default function WholeNzButton() {
  const map = useMap();

  function showWholeNz() {
    const { topLeft, bottomRight } = flyPadding(map);
    map.flyToBounds(NZ_BOUNDS, {
      paddingTopLeft: topLeft,
      paddingBottomRight: bottomRight,
      duration: 1.5,
    });
  }

  return (
    <button
      type="button"
      className="map-control-button"
      aria-label="Show all of New Zealand"
      title="Show all of New Zealand"
      onClick={showWholeNz}
    >
      {/* Four corners: the usual "fit everything in the view" icon */}
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path
          d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
