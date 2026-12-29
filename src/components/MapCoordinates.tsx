import { useRef, useState } from "react";
import { useMap, useMapEvents } from "react-leaflet";
import type { Point } from "leaflet";
import "./MapCoordinates.css";

type Position = {
  lat: number;
  lng: number;
  zoom: number;
};

// The small bar at the bottom centre of the map: latitude, longitude, zoom.
// It shows the point under the mouse, or the map centre when the mouse is
// off the map. It must be a child of <MapContainer> (it uses useMap).
function MapCoordinates() {
  const map = useMap();

  // Where the mouse is, in pixels inside the map (null = not over the map).
  // A ref, not state: changing it should not re-render anything by itself.
  const mousePoint = useRef<Point | null>(null);

  // At the start the mouse is not over the map yet: use the centre.
  const [position, setPosition] = useState<Position>(() => {
    const center = map.getCenter();
    return { lat: center.lat, lng: center.lng, zoom: map.getZoom() };
  });

  // The point under the mouse if there is one, else the map centre.
  function readPosition(): Position {
    const latLng = mousePoint.current
      ? map.containerPointToLatLng(mousePoint.current)
      : map.getCenter();
    return { lat: latLng.lat, lng: latLng.lng, zoom: map.getZoom() };
  }

  useMapEvents({
    mousemove(event) {
      mousePoint.current = event.containerPoint;
      setPosition(readPosition());
    },
    mouseout() {
      mousePoint.current = null;
      setPosition(readPosition());
    },
    // Panning or zooming (also with the keyboard or FlyTo) changes what is
    // under the mouse or in the centre, even when the mouse does not move.
    move() {
      setPosition(readPosition());
    },
    zoomend() {
      setPosition(readPosition());
    },
  });

  const lat = position.lat.toFixed(4);
  const lng = position.lng.toFixed(4);

  return (
    <div
      className="map-coordinates"
      aria-label={`Latitude ${lat}, longitude ${lng}, zoom ${position.zoom}`}
    >
      <span>Lat {lat}°</span>
      <span className="map-coordinates__separator" aria-hidden="true">
        ·
      </span>
      <span>Lng {lng}°</span>
      <span className="map-coordinates__separator" aria-hidden="true">
        ·
      </span>
      <span>Zoom {position.zoom}</span>
    </div>
  );
}

export default MapCoordinates;
