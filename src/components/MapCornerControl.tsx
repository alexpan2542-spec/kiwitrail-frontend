import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useMap } from "react-leaflet";
import { DomEvent, DomUtil } from "leaflet";

// Puts React content into Leaflet's bottom-right corner, as a normal Leaflet
// control: above the zoom buttons, with Leaflet's own 10 px gaps. Leaflet
// stacks the corner's controls itself, so nothing overlaps even when the
// attribution line under them wraps onto two lines (e.g. Satellite on a phone).
//
// It must be a child of <MapContainer>, because useMap() only works there.
// (Context still reaches the children through the portal, so they can use
// useMap() and draw on the map too.)
function MapCornerControl({ children }: { children: ReactNode }) {
  const map = useMap();

  // The control's box: made once, on the first render (a detached element,
  // nothing on the page changes yet)
  const [box] = useState(() => {
    const control = DomUtil.create("div", "leaflet-control");
    // Clicks and scrolls on the control are not map clicks: they must not
    // pan, zoom or unselect the item (Leaflet does the same for its controls)
    DomEvent.disableClickPropagation(control);
    DomEvent.disableScrollPropagation(control);
    return control;
  });

  // Put the box into Leaflet's corner while this component is on the page
  useEffect(() => {
    const corner = map
      .getContainer()
      .querySelector<HTMLElement>(".leaflet-bottom.leaflet-right");
    // In a bottom corner, the first control is the top one: above the zoom
    corner?.prepend(box);
    return () => box.remove();
  }, [map, box]);

  return createPortal(children, box);
}

export default MapCornerControl;
