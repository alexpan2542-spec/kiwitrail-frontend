import { createElement } from "react";
import Icon from "../icons/Icon";
import { MARKER_COLORS, SELECTED_COLOR } from "../icons/iconShapes";
import { toHtml } from "./toHtml";
import type { MapMarker } from "../type/SearchResult";

// The 3D map's pins (Map3DView): a waterdrop with its tip on the spot, so it
// stands on the terrain (a flat circle would seem to float on a slope), and
// the item's white icon in its round head.

// Made once when this file loads (toHtml can't run while React renders)
const TYPE_ICONS: Record<MapMarker["type"], string> = {
  track: toHtml(createElement(Icon, { name: "track", size: 14 })),
  hut: toHtml(createElement(Icon, { name: "hut", size: 14 })),
  campsite: toHtml(createElement(Icon, { name: "campsite", size: 14 })),
};

function dropSvg(color: string): string {
  return `<svg viewBox="0 0 28 36" width="28" height="36" aria-hidden="true">
    <path d="M14 1C6.8 1 1 6.6 1 13.6 1 23 14 35 14 35s13-12 13-21.4C27 6.6 21.2 1 14 1z"
          fill="${color}" stroke="#fff" stroke-width="2"/></svg>`;
}

// A <button>, so it can be clicked and reached with the keyboard. The name
// label shows on hover (CSS), like the 2D map's tooltip. The name is set as
// text, never as HTML.
export function pinElement(item: MapMarker, selected: boolean): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `pin3d${selected ? " pin3d--selected" : ""}`;
  button.setAttribute("aria-label", item.name);
  button.innerHTML =
    dropSvg(selected ? SELECTED_COLOR : MARKER_COLORS.item) +
    `<span class="pin3d__icon">${TYPE_ICONS[item.type]}</span>`;
  const label = document.createElement("span");
  label.className = "pin3d__name";
  label.setAttribute("aria-hidden", "true"); // aria-label already says it
  label.textContent = item.name;
  button.append(label);
  return button;
}
