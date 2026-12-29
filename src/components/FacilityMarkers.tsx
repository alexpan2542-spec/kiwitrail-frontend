import { useEffect, useState } from "react";
import { Marker, Tooltip, useMap, useMapEvent } from "react-leaflet";
import { divIcon, type DivIcon, type Map as LeafletMap } from "leaflet";
import MarkerIcon from "../icons/MarkerIcon";
import { ICON_SHAPES } from "../icons/iconShapes";
import { toHtml } from "../map/toHtml";
import { tooltipOffset } from "../map/tooltip";

// GET /api/trails/facilities (the backend's Facility): OpenStreetMap points
type FacilityType =
  | "toilet"
  | "parking"
  | "viewpoint"
  | "drinking_water"
  | "picnic_site"
  | "shelter"
  | "peak";

type Facility = {
  id: number;
  type: FacilityType;
  name: string | null;
  elevation: number | null; // metres, peaks only
  lat: number;
  lng: number;
};

// Only this close: further out there are too many, and they would hide the
// tracks, huts and campsites
export const FACILITY_MIN_ZOOM = 13;
// Wait for the map to settle: a drag or a zoom fires several moves
const LOAD_DELAY_MS = 300;
// Smaller than the item markers (30): context, not destinations
const SIZE = 22;

const FACILITY_TYPES: FacilityType[] = [
  "toilet",
  "parking",
  "viewpoint",
  "drinking_water",
  "picnic_site",
  "shelter",
  "peak",
];

// One icon per type, made when this file loads (toHtml can't run while
// React renders). Peaks are places (grey), the rest facilities (plum): the
// same markers as the Map markers help.
const ICONS_BY_TYPE = Object.fromEntries(
  FACILITY_TYPES.map((type) => [
    type,
    divIcon({
      html: toHtml(
        <MarkerIcon name={type} kind={type === "peak" ? "place" : "facility"} size={SIZE} />,
      ),
      className: "result-marker", // not Leaflet's white square box
      iconSize: [SIZE, SIZE],
      iconAnchor: [SIZE / 2, SIZE / 2],
    }),
  ]),
) as Record<FacilityType, DivIcon>;

// The hover text: "Whakapapa car park", or the type when it has no name
// ("Toilet"); a peak with its height: "Mount Ngauruhoe · 2,287 m"
function hoverText(facility: Facility): string {
  const name = facility.name ?? ICON_SHAPES[facility.type].label;
  return facility.elevation !== null && facility.type === "peak"
    ? `${name} · ${facility.elevation.toLocaleString("en-NZ")} m`
    : name;
}

// The whole map (not only the part right of the side column): these are
// background, and the side column is see-through to the map at its edges
function viewBbox(map: LeafletMap): string | null {
  if (map.getZoom() < FACILITY_MIN_ZOOM) return null;
  return map.getBounds().toBBoxString(); // "minLng,minLat,maxLng,maxLat"
}

// Toilets, parking, viewpoints, drinking water, picnic areas, shelters and
// peaks (OpenStreetMap), as small markers at zoom 13 and closer. Context
// only: hover shows the name, a click does nothing. Under the track, hut and
// campsite markers. It must be a child of <MapContainer>.
export default function FacilityMarkers() {
  const map = useMap();
  // The view to load for: null = zoomed out too far (show nothing)
  const [bbox, setBbox] = useState<string | null>(() => viewBbox(map));
  const [loaded, setLoaded] = useState<{ bbox: string; facilities: Facility[] }>();

  useMapEvent("moveend", () => setBbox(viewBbox(map)));

  useEffect(() => {
    if (bbox === null) return; // too far out: no request
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/trails/facilities?bbox=${bbox}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        setLoaded({ bbox, facilities: await response.json() });
      } catch (error) {
        // Aborted = the map moved again. Failing is quiet: they are extras.
        if (!controller.signal.aborted) console.warn("Loading facilities failed:", error);
      }
    }, LOAD_DELAY_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [bbox]);

  // Zoomed out: none. While a new view loads, the old ones stay (no flicker).
  if (bbox === null || !loaded) return null;

  return loaded.facilities.map((facility) => (
    <Marker
      key={facility.id}
      position={[facility.lat, facility.lng]}
      icon={ICONS_BY_TYPE[facility.type]}
      // Under the item markers, which are what people pick
      zIndexOffset={-1000}
      keyboard={false}
      alt={hoverText(facility)}
    >
      <Tooltip direction="top" offset={tooltipOffset(SIZE)}>
        {hoverText(facility)}
      </Tooltip>
    </Marker>
  ));
}
