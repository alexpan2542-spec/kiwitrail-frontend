import { GeoJSON } from "react-leaflet";
import type { PathOptions } from "leaflet";
import { SELECTED_COLOR } from "../icons/iconShapes";
import { useTrackLine } from "../hooks/useTrackLine";

// A preview, so lighter than the selected track's solid line
// (SelectedTrackLine): a thin white line under a dashed magenta one, so the
// dashes show on every background.
const CASING: PathOptions = {
  color: "#fff",
  weight: 5,
  opacity: 0.8,
  lineCap: "round",
  lineJoin: "round",
};
const DASHES: PathOptions = {
  color: SELECTED_COLOR,
  weight: 3,
  dashArray: "6 7",
  lineCap: "round",
  lineJoin: "round",
};

// The dashed line of the track under the mouse (its marker on the map, or
// its card in the list). Unlike selecting, the map doesn't move: the line
// may go off the edge. It must be a child of <MapContainer>.
export default function HoverTrackLine({ trackId }: { trackId: number }) {
  const line = useTrackLine(trackId);
  if (!line) return null;

  // key: react-leaflet's GeoJSON reads `data` only once, so a new track
  // needs a new layer. interactive={false}: the mouse goes through the line
  // to the marker under it (else the marker would lose its hover).
  return (
    <>
      <GeoJSON key={`c${trackId}`} data={line} style={CASING} interactive={false} />
      <GeoJSON key={`d${trackId}`} data={line} style={DASHES} interactive={false} />
    </>
  );
}
