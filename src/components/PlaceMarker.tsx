import { useMemo } from "react";
import { Marker } from "react-leaflet";
import { divIcon } from "leaflet";
import "./PlaceMarker.css";

// The picked place: where it is and what it is called
export type PickedPlace = { name: string; lat: number; lng: number };

// The pin is 28 x 36 px; its tip (bottom middle) is on the place
const PIN_WIDTH = 28;
const PIN_HEIGHT = 36;

const PIN_SVG = `
<svg class="place-marker__pin" viewBox="0 0 28 36" width="${PIN_WIDTH}" height="${PIN_HEIGHT}" aria-hidden="true">
  <path d="M14 1C6.8 1 1 6.6 1 13.6 1 23 14 35 14 35s13-12 13-21.4C27 6.6 21.2 1 14 1z"
        fill="#1a73e8" stroke="#fff" stroke-width="2"/>
  <circle cx="14" cy="13.5" r="4.5" fill="#fff"/>
</svg>`;

// The icon: the pin, with the name to its right. Built as an element (not
// an HTML string) so the name is set with textContent: a place name can
// never become HTML.
function placeIcon(name: string) {
  const box = document.createElement("div");
  box.innerHTML = PIN_SVG; // our own fixed SVG, no user text in it
  const label = document.createElement("span");
  label.className = "place-marker__name";
  label.textContent = name;
  box.append(label);
  return divIcon({
    html: box,
    className: "place-marker", // not Leaflet's white "leaflet-div-icon" box
    iconSize: [PIN_WIDTH, PIN_HEIGHT],
    iconAnchor: [PIN_WIDTH / 2, PIN_HEIGHT],
  });
}

// A blue pin with the name, where the user's picked place is (a town, a
// peak, a park... from the search suggestions), like Google Maps. It stays
// until another pick or the search is cleared.
// Not clickable: a click there is a normal map click. It must be a child of
// <MapContainer>.
export default function PlaceMarker({ place }: { place: PickedPlace }) {
  // A new icon only for a new name, not on every render
  const icon = useMemo(() => placeIcon(place.name), [place.name]);
  return (
    <Marker
      position={[place.lat, place.lng]}
      icon={icon}
      interactive={false}
      keyboard={false}
      // Above the item markers, under the selected one (1000)
      zIndexOffset={500}
    />
  );
}
