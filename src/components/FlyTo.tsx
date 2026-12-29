import { useEffect } from "react";
import { useMap } from "react-leaflet";
import { latLngBounds } from "leaflet";
import { centerForFreePart, flyPadding } from "../map/visibleArea";
import type { SearchSuggestion } from "../type/SearchSuggestion";

// Never closer than this after a pick: closer zooms show too small an area
// to see the tracks, huts and campsites around it.
const MAX_SELECT_ZOOM = 10;

type FlyToProps = {
  suggestion: SearchSuggestion;
};

// Moves the map to the selected suggestion. It draws nothing.
// It only moves the map: MapAreaWatcher sees the move end and the result
// list follows, the same as when the user pans by hand.
// It must be a child of <MapContainer>, because useMap() only works there.
function FlyTo({ suggestion }: FlyToProps) {
  const map = useMap();

  // Moving the map is a side effect, so it goes in useEffect.
  // It runs again each time the user picks a new suggestion.
  useEffect(() => {
    // The API gives the bbox as [minLng, minLat, maxLng, maxLat];
    // Leaflet wants [[lat, lng], [lat, lng]] (south-west, north-east).
    // A point (hut, campsite, town) is a box of size zero.
    const [minLng, minLat, maxLng, maxLat] = suggestion.bbox ?? [
      suggestion.lng,
      suggestion.lat,
      suggestion.lng,
      suggestion.lat,
    ];
    const bounds = latLngBounds([minLat, minLng], [maxLat, maxLng]);

    // Space the map keeps free around the area: on a big screen, the side
    // column covers the left. Shared with MapAreaWatcher (visibleArea.ts).
    const { topLeft: paddingTopLeft, bottomRight: paddingBottomRight } =
      flyPadding(map);

    // The closest zoom at which the whole box still fits in the free part.
    // e.g. 7 for Canterbury, 13 for a suburb; very big for a point.
    const fitZoom = map.getBoundsZoom(
      bounds,
      false,
      paddingTopLeft.add(paddingBottomRight),
    );
    const isBigArea = fitZoom <= MAX_SELECT_ZOOM;

    if (isBigArea) {
      // Show the whole area, e.g. Canterbury at about zoom 7.
      map.flyToBounds(bounds, { paddingTopLeft, paddingBottomRight });
    } else {
      // Small area or point: zoom 10, with the place in the middle of the
      // free part of the map (right of the side column), not under it.
      // The place = the suggestion's own point (not its box's middle): the
      // list is sorted from the free part's middle, so the picked item
      // comes first.
      const place: [number, number] = [suggestion.lat, suggestion.lng];
      map.flyTo(
        centerForFreePart(map, place, MAX_SELECT_ZOOM),
        MAX_SELECT_ZOOM,
      );
    }
  }, [map, suggestion]);

  return null;
}

export default FlyTo;
