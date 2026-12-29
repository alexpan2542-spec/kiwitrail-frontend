import { point } from "leaflet";
import type { LatLng, LatLngExpression, Map as LeafletMap, Point } from "leaflet";
import type { SearchArea } from "../type/SearchArea";

// The side column is 16px from the left and 400px wide (MapPage.css).
// Wider than this, it covers the map's left side; narrower (phones), it is
// a full-width card on top, and the result sheet is at the bottom.
export const PHONE_MAX_WIDTH = 640;

// On a big screen, the map's left 440px (16 + 400 + a gap) is under the
// side column: you can't see what is there.
const SIDE_COLUMN_SPACE = 440;

export function isPhoneMap(map: LeafletMap): boolean {
  return map.getSize().x <= PHONE_MAX_WIDTH;
}

// Space FlyTo keeps free around a picked place: the side column on the
// left, and a small margin so the place is not at the very edge.
export function flyPadding(map: LeafletMap): {
  topLeft: Point;
  bottomRight: Point;
} {
  return {
    topLeft: isPhoneMap(map) ? point(20, 20) : point(SIDE_COLUMN_SPACE, 40),
    bottomRight: point(40, 40),
  };
}

// The left edge of the part of the map the user can see, in pixels.
function visibleLeft(map: LeafletMap): number {
  return isPhoneMap(map) ? 0 : SIDE_COLUMN_SPACE;
}

// The middle of the free part, in pixels inside the map. FlyTo puts a
// picked place exactly here, and it is the "nearest first" point, so the
// picked place is always first in the list.
export function visibleCenterPoint(map: LeafletMap): Point {
  const { topLeft, bottomRight } = flyPadding(map);
  const size = map.getSize();
  return point(
    (topLeft.x + size.x - bottomRight.x) / 2,
    (topLeft.y + size.y - bottomRight.y) / 2,
  );
}

// Where the map's centre must be, at `zoom`, so that `place` lands in the
// middle of the free part (right of the side column), not under it.
// The free part's middle is this many pixels right/down of the map's
// middle, so the map's centre must be that far left/up of the place.
export function centerForFreePart(
  map: LeafletMap,
  place: LatLngExpression,
  zoom: number,
): LatLng {
  const shift = visibleCenterPoint(map).subtract(map.getSize().divideBy(2));
  return map.unproject(map.project(place, zoom).subtract(shift), zoom);
}

// Leaflet's numbers -> "minLng,minLat,maxLng,maxLat" for the API.
// Longitudes are kept inside -180..180 (the Chatham Islands are near 180).
function bboxText(west: number, south: number, east: number, north: number) {
  return [Math.max(-180, west), south, Math.min(180, east), north]
    .map((n) => n.toFixed(5))
    .join(",");
}

// What the user can see now = where the result list looks.
// Only the visible part (not under the side column), so every result in
// the list can also be seen on the map.
export function visibleArea(map: LeafletMap): SearchArea {
  const size = map.getSize();
  const northWest = map.containerPointToLatLng([visibleLeft(map), 0]);
  const southEast = map.containerPointToLatLng([size.x, size.y]);
  const center = map.containerPointToLatLng(visibleCenterPoint(map));
  return {
    bbox: bboxText(northWest.lng, southEast.lat, southEast.lng, northWest.lat),
    lat: Number(center.lat.toFixed(5)),
    lng: Number(center.lng.toFixed(5)),
  };
}
