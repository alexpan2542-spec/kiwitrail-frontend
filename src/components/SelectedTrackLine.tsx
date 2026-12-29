import { useEffect, useState } from "react";
import { GeoJSON, useMap } from "react-leaflet";
import { geoJSON } from "leaflet";
import type { Feature } from "geojson";
import type { PathOptions } from "leaflet";
import { SELECTED_COLOR } from "../icons/iconShapes";
import { flyPadding } from "../map/visibleArea";

type SelectedTrackLineProps = {
  // The track's line, already loaded (useTrackDetail in MapPage). Give this
  // component key={trackId}: a new track = a new component, so it flies
  // once per track, and react-leaflet's GeoJSON (which reads `data` only
  // once) is built again with the new line.
  feature: Feature;
};

// Drawn twice: a wide white line under a thinner magenta one, so the track
// stands out on every background (green forest on NZ Topo, dark satellite).
const CASING: PathOptions = {
  color: "#fff",
  weight: 7,
  opacity: 0.9,
  lineCap: "round",
  lineJoin: "round",
};
const LINE: PathOptions = {
  color: SELECTED_COLOR, // "selected": the same as the marker's ring
  weight: 4,
  lineCap: "round",
  lineJoin: "round",
};

// A very short track would fill the screen: never closer than this
const MAX_FIT_ZOOM = 15;

// The fly to the track, in seconds. Leaflet's own choice depends on the
// distance: about 4 s from all of NZ (zoom 6) to a short walk (zoom 15).
const FLY_SECONDS = 1.5;
// Show the line anyway after this long, in case the fly never ends normally
// (e.g. the user drags the map during it)
const SHOW_LINE_AFTER_MS = FLY_SECONDS * 1000 + 1000;

// The selected track's line on the map. When it is selected, the map flies
// to fit the whole track (in the free part, right of the side column). The
// move reloads the list like any other move; the track stays selected.
// It must be a child of <MapContainer>, like every map layer.
//
// The line is drawn only when the fly has ended. During a fly Leaflet doesn't
// redraw lines: it stretches the old drawing. A line drawn at zoom 6 (a 4px
// dot) stretched to zoom 15 (x 500) filled the whole map with pink for the
// length of the fly.
function SelectedTrackLine({ feature }: SelectedTrackLineProps) {
  const map = useMap();
  // No line to fly to (an empty geometry): show it at once
  const [landed, setLanded] = useState(
    () => !geoJSON(feature).getBounds().isValid(),
  );

  // Moving the map is a side effect. It runs when the track is selected;
  // zooming later doesn't fly back, because `feature` stays the same object.
  useEffect(() => {
    const bounds = geoJSON(feature).getBounds();
    if (!bounds.isValid()) return;

    const land = () => setLanded(true);
    // "moveend": the fly is over (Leaflet fires it once at the end)
    map.once("moveend", land);
    const timer = setTimeout(land, SHOW_LINE_AFTER_MS);

    const { topLeft, bottomRight } = flyPadding(map);
    map.flyToBounds(bounds, {
      paddingTopLeft: topLeft,
      paddingBottomRight: bottomRight,
      maxZoom: MAX_FIT_ZOOM,
      duration: FLY_SECONDS,
    });
    return () => {
      map.off("moveend", land);
      clearTimeout(timer);
    };
  }, [map, feature]);

  if (!landed) return null;

  // interactive={false}: clicks go through the line to the map (a click on
  // the map goes back to the list)
  return (
    <>
      <GeoJSON data={feature} style={CASING} interactive={false} />
      <GeoJSON data={feature} style={LINE} interactive={false} />
    </>
  );
}

export default SelectedTrackLine;
