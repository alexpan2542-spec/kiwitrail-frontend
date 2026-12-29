import type { Map as LeafletMap } from "leaflet";
import { centerForFreePart, visibleCenterPoint } from "./visibleArea";

// The "look around" zoom: close enough to see a valley, far enough to see
// the tracks, huts and campsites around it.
export const OVERVIEW_ZOOM = 10;

// After an item is unselected (Back, or a click on the empty map): zoom out
// to OVERVIEW_ZOOM, so the user sees the area around it again.
// The middle of the free part (right of the side column) stays where it is,
// so the place the user was looking at stays in front of them.
// Never zooms in: if the map is already this far out (or further), it stays.
export function zoomOutToOverview(map: LeafletMap) {
  if (map.getZoom() <= OVERVIEW_ZOOM) return;
  const middle = map.containerPointToLatLng(visibleCenterPoint(map));
  map.flyTo(centerForFreePart(map, middle, OVERVIEW_ZOOM), OVERVIEW_ZOOM);
}
