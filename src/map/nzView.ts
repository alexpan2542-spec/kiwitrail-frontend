import type { LatLngBoundsExpression } from "leaflet";

// The middle of New Zealand, zoomed out to show both islands: where the
// map starts (MapView).
export const NZ_CENTER: [number, number] = [-41.0, 173.0];
export const NZ_ZOOM = 6;

// The main islands, from Stewart Island (south-west) to Cape Reinga and
// East Cape (north-east): what "Show all of New Zealand" fits in the view.
export const NZ_BOUNDS: LatLngBoundsExpression = [
  [-47.3, 166.4],
  [-34.4, 178.6],
];
