import type { PointTuple } from "leaflet";

// Space between a marker's top and its hover label: the marker's white ring
// and shadow stick out past its size, and a label right on the edge covered them
const TOOLTIP_GAP = 8;

// The offset for <Tooltip direction="top">: up from the marker's centre by
// half its size plus the gap
export function tooltipOffset(markerSize: number): PointTuple {
  return [0, -(markerSize / 2 + TOOLTIP_GAP)];
}
