import { Marker, Tooltip } from "react-leaflet";
import { divIcon, type DivIcon } from "leaflet";
import type { ReactNode } from "react";
import MarkerIcon from "../icons/MarkerIcon";
import { toHtml } from "../map/toHtml";
import { tooltipOffset } from "../map/tooltip";
import GradeIcon from "../icons/GradeIcon";
import { hardestGrade } from "../icons/iconForType";
import { TRACK_GRADES, type TrackGradeName } from "../icons/iconShapes";
import type { MapMarker } from "../type/SearchResult";
import "./ResultMarkers.css";

const MARKER_SIZE = 30;

function makeIcon(element: ReactNode, className: string): DivIcon {
  return divIcon({
    html: toHtml(element),
    // Our own class instead of Leaflet's default (a white square box)
    className: `result-marker ${className}`,
    iconSize: [MARKER_SIZE, MARKER_SIZE],
    iconAnchor: [MARKER_SIZE / 2, MARKER_SIZE / 2], // the centre is the spot
  });
}

// Huts and campsites: a round marker with their icon
const ITEM_ICONS = {
  hut: makeIcon(<MarkerIcon name="hut" kind="item" size={MARKER_SIZE} />, ""),
  campsite: makeIcon(
    <MarkerIcon name="campsite" kind="item" size={MARKER_SIZE} />,
    "",
  ),
  // A track with no known grade
  track: makeIcon(
    <MarkerIcon name="track" kind="item" size={MARKER_SIZE} />,
    "",
  ),
};

// Tracks: the grade sign itself (a square), so the map shows how hard each
// track is, and squares (tracks) differ from circles (huts, campsites).
const GRADE_MARKER_SIZE = MARKER_SIZE - 4; // a square looks bigger than a circle
const GRADE_ICONS = Object.fromEntries(
  TRACK_GRADES.map((grade) => [
    grade,
    makeIcon(
      <GradeIcon grade={grade} size={GRADE_MARKER_SIZE} />,
      "result-marker--grade",
    ),
  ]),
) as Record<TrackGradeName, DivIcon>;

// The icons are made once, when this file loads (5 grades + 3 kinds), and
// shared by every marker. Not inside the component: toHtml renders React,
// and React must not start another render while it is rendering this one.
// The selected look of every icon: the same HTML, plus a class that makes
// it bigger with a dark ring (ResultMarkers.css). Also made once, here.
const SELECTED_ICONS = new Map<DivIcon, DivIcon>(
  [...Object.values(ITEM_ICONS), ...Object.values(GRADE_ICONS)].map((icon) => [
    icon,
    divIcon({
      ...icon.options,
      className: `${icon.options.className} result-marker--selected`,
    }),
  ]),
);

function iconFor(result: MapMarker): DivIcon {
  if (result.type === "track") {
    const grade = hardestGrade(result.difficulty);
    if (grade) return GRADE_ICONS[grade];
  }
  return ITEM_ICONS[result.type];
}

type ItemMarkerProps = {
  item: MapMarker;
  isSelected: boolean;
  onSelect: (item: MapMarker) => void; // the marker was clicked
  // The mouse is on a track's marker (its id), or left it (null)
  onHoverTrack: (trackId: number | null) => void;
};

// One track, hut or campsite on the map. ClusterMarkers draws these for the
// items that are not in a cluster (and always for the selected one).
export function ItemMarker({
  item,
  isSelected,
  onSelect,
  onHoverTrack,
}: ItemMarkerProps) {
  const isTrack = item.type === "track";
  const icon = iconFor(item);
  return (
    <Marker
      position={[item.lat, item.lng]}
      icon={isSelected ? (SELECTED_ICONS.get(icon) ?? icon) : icon}
      // The selected marker is drawn on top of its neighbours (and clusters)
      zIndexOffset={isSelected ? 1000 : 0}
      // Leaflet puts these on the marker: hover text and screen-reader name
      title={item.name}
      alt={item.name}
      // react-leaflet has no onClick prop: Leaflet's events go here.
      // (Leaflet also clicks a focused marker with Enter.)
      // Only tracks have a line to preview
      eventHandlers={{
        click: () => onSelect(item),
        mouseover: () => isTrack && onHoverTrack(item.id),
        mouseout: () => isTrack && onHoverTrack(null),
      }}
    >
      <Tooltip direction="top" offset={tooltipOffset(MARKER_SIZE)}>
        {item.name}
      </Tooltip>
    </Marker>
  );
}
