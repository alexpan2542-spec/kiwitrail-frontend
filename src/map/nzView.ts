import type { LatLngBoundsExpression, Map as LeafletMap } from "leaflet";
import { flyPadding } from "./visibleArea";

// The middle of New Zealand, zoomed out to show both islands: the map's
// start props (MapView). showWholeNz then moves it into the free part.
export const NZ_CENTER: [number, number] = [-41.0, 173.0];
export const NZ_ZOOM = 6;

// The main islands, from Stewart Island (south-west) to Cape Reinga and
// East Cape (north-east): what "Show all of New Zealand" fits in the view.
export const NZ_BOUNDS: LatLngBoundsExpression = [
  [-47.3, 166.4],
  [-34.4, 178.6],
];

// Fits both islands in the part of the map the side column doesn't cover
// (right of it on a big screen), so no part of NZ is hidden under the
// search and result panels. `fly`: animate (the button); off for the
// first view, which should just be there.
export function showWholeNz(map: LeafletMap, fly: boolean) {
  const { topLeft, bottomRight } = flyPadding(map);
  const padding = { paddingTopLeft: topLeft, paddingBottomRight: bottomRight };
  if (fly) {
    map.flyToBounds(NZ_BOUNDS, { ...padding, duration: 1.5 });
  } else {
    map.fitBounds(NZ_BOUNDS, { ...padding, animate: false });
  }
}
