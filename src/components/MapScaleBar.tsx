import { useState } from "react";
import { useMap, useMapEvents } from "react-leaflet";
import type { Map as LeafletMap } from "leaflet";
import "./MapScaleBar.css";

// The ruler is at most this wide; it is shorter when that gives a round number
// (50 px: half of Leaflet's usual 100, so it stays small and quiet)
const MAX_WIDTH = 50;

type Scale = {
  width: number; // px
  label: string; // "100 km", "500 m"
};

// The biggest "round" number not above `value`: 1, 2, 3 or 5 × 10ⁿ
// (the same rule as Leaflet's own scale control), e.g. 437 -> 300.
function roundDown(value: number): number {
  const power = 10 ** Math.floor(Math.log10(value));
  const digit = value / power;
  const round = digit >= 5 ? 5 : digit >= 3 ? 3 : digit >= 2 ? 2 : 1;
  return round * power;
}

// How many metres MAX_WIDTH pixels are on the map now, measured across the
// middle of the map (on a Mercator map the scale changes with latitude), and
// the ruler for the round distance under that.
function readScale(map: LeafletMap): Scale {
  const y = map.getSize().y / 2;
  const metres = map.distance(
    map.containerPointToLatLng([0, y]),
    map.containerPointToLatLng([MAX_WIDTH, y]),
  );
  const round = roundDown(metres);
  return {
    width: Math.round((MAX_WIDTH * round) / metres),
    label: round >= 1000 ? `${round / 1000} km` : `${round} m`,
  };
}

// The scale bar at the bottom left of the map: a white ruler and its
// distance, in a green bar like the Lat/Lng bar. It must be a child of
// <MapContainer> (it uses useMap).
function MapScaleBar() {
  const map = useMap();
  const [scale, setScale] = useState<Scale>(() => readScale(map));

  // Zooming changes the scale; panning north or south does too, a little
  useMapEvents({
    move() {
      setScale(readScale(map));
    },
    zoomend() {
      setScale(readScale(map));
    },
    resize() {
      setScale(readScale(map));
    },
  });

  return (
    <div className="map-scale" role="img" aria-label={`Scale: ${scale.label}`}>
      <span className="map-scale__ruler" style={{ width: scale.width }} />
      <span className="map-scale__label">{scale.label}</span>
    </div>
  );
}

export default MapScaleBar;
