import { useEffect, useState } from "react";
import { Circle, CircleMarker, useMap } from "react-leaflet";
import { centerForFreePart } from "../map/visibleArea";
import { OVERVIEW_ZOOM } from "../map/zoomOut";
import "./LocateButton.css";

// The "look around" zoom (10): the tracks, huts and campsites around you,
// the same zoom as after a search pick or closing an item
const LOCATE_ZOOM = OVERVIEW_ZOOM;
const MY_LOCATION_COLOR = "#1a73e8"; // the usual "you are here" blue

type MyLocation = {
  lat: number;
  lng: number;
  accuracy: number; // metres: the real spot is somewhere in this circle
};

// What went wrong, in words a user understands (GeolocationPositionError codes)
const ERROR_MESSAGES: Record<number, string> = {
  1: "Location is blocked. Allow it for this site in your browser settings.",
  2: "Your location isn't available right now.",
  3: "Finding your location took too long. Please try again.",
};

// The "show my location" button (above the map-type button), and the blue dot
// + accuracy circle on the map once found.
//
// The browser asks the user first ("Allow location?"); we only ask when the
// button is clicked, never on page load. The position stays in the browser:
// only the map moves (the result list then follows the new map area, as
// after any move).
// It must be under <MapContainer> (it uses useMap and draws on the map).
function LocateButton() {
  const map = useMap();
  const [myLocation, setMyLocation] = useState<MyLocation | null>(null);
  const [locating, setLocating] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // The error note hides itself after a few seconds
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 6000);
    return () => clearTimeout(timer);
  }, [message]);

  function locate() {
    if (locating) return;
    if (!("geolocation" in navigator)) {
      setMessage("This browser can't share your location.");
      return;
    }
    setLocating(true);
    setMessage(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        setMyLocation({ lat: latitude, lng: longitude, accuracy });
        setLocating(false);
        // In the middle of the free part of the map, not under the side column
        map.flyTo(
          centerForFreePart(map, [latitude, longitude], LOCATE_ZOOM),
          LOCATE_ZOOM,
        );
      },
      (error) => {
        setLocating(false);
        setMessage(ERROR_MESSAGES[error.code] ?? "Couldn't find your location.");
      },
      // A fix up to 1 minute old is fine; give up after 10 s
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 },
    );
  }

  return (
    <>
      <div className="locate">
        <button
          type="button"
          className={`map-control-button${locating ? " is-locating" : ""}`}
          aria-label="Show my location"
          title="Show my location"
          aria-busy={locating}
          onClick={locate}
        >
          {/* A crosshair: the usual "my location" icon */}
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <circle cx="12" cy="12" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.75" />
            <circle cx="12" cy="12" r="2.5" fill="currentColor" />
            <path
              d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </svg>
        </button>
        {message && (
          <p className="locate__message" role="alert">
            {message}
          </p>
        )}
      </div>

      {/* On the map: how sure the position is, and the dot itself.
          Not clickable, so a click there is still a normal map click. */}
      {myLocation && (
        <>
          <Circle
            center={[myLocation.lat, myLocation.lng]}
            radius={myLocation.accuracy}
            interactive={false}
            pathOptions={{
              color: MY_LOCATION_COLOR,
              weight: 1,
              fillColor: MY_LOCATION_COLOR,
              fillOpacity: 0.12,
            }}
          />
          <CircleMarker
            center={[myLocation.lat, myLocation.lng]}
            radius={7}
            interactive={false}
            pathOptions={{
              color: "#fff",
              weight: 2,
              fillColor: MY_LOCATION_COLOR,
              fillOpacity: 1,
            }}
          />
        </>
      )}
    </>
  );
}

export default LocateButton;
