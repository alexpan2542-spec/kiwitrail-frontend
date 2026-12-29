import type { ReactNode } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";

// Leaflet draws markers itself, outside React, so it needs the marker as
// HTML. We render our MarkerIcon into a spare element and copy its HTML, so
// the map and the Map markers help show exactly the same marker.
// (Not react-dom/server's renderToStaticMarkup: it adds ~200 kB to the app
// for this; react-dom/client is loaded anyway.)
export function toHtml(element: ReactNode): string {
  const container = document.createElement("div");
  const root = createRoot(container);
  flushSync(() => root.render(element)); // render now, not later
  const html = container.innerHTML;
  root.unmount();
  return html;
}
