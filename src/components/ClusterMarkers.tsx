import { useMemo, useState } from "react";
import { Marker, useMap, useMapEvent } from "react-leaflet";
import { divIcon, latLngBounds, type DivIcon } from "leaflet";
import type { Map as LeafletMap } from "leaflet";
import { ItemMarker } from "./ResultMarkers";
import {
  buildClusterIndex,
  clusterLabel,
  clustersInView,
  clusterSize,
  isCluster,
  type ClusterSize,
  type ItemIndex,
} from "../map/clusters";
import { centerForFreePart, flyPadding } from "../map/visibleArea";
import { MARKER_COLORS } from "../icons/iconShapes";
import { itemKey, type ItemKey, type MapMarker } from "../type/SearchResult";
import "./ClusterMarkers.css";

// Never fly closer than this when opening a cluster
const MAX_OPEN_ZOOM = 16;

const CLUSTER_PX: Record<ClusterSize, number> = {
  small: 34, // 2–9
  medium: 42, // 10–99
  large: 50, // 100+
};

// What the clusters are worked out for: the map's view (a bit bigger, so
// markers just off the edge are ready when you pan) and its zoom.
type View = { bbox: [number, number, number, number]; zoom: number };

function readView(map: LeafletMap): View {
  const bounds = map.getBounds().pad(0.25);
  return {
    // supercluster wants [west, south, east, north], inside -180..180
    bbox: [
      Math.max(-180, bounds.getWest()),
      bounds.getSouth(),
      Math.min(180, bounds.getEast()),
      bounds.getNorth(),
    ],
    zoom: Math.round(map.getZoom()),
  };
}

// One icon per count, made once and reused (the same count = the same icon)
const clusterIcons = new Map<number, DivIcon>();

function clusterIcon(count: number): DivIcon {
  let icon = clusterIcons.get(count);
  if (!icon) {
    const size = clusterSize(count);
    const px = CLUSTER_PX[size];
    icon = divIcon({
      // The green comes from MARKER_COLORS, so it can't drift from the markers
      html: `<span class="cluster-marker cluster-marker--${size}" style="background:${MARKER_COLORS.item}">${clusterLabel(count)}</span>`,
      className: "cluster-marker-box", // not Leaflet's default white square
      iconSize: [px, px],
      iconAnchor: [px / 2, px / 2],
    });
    clusterIcons.set(count, icon);
  }
  return icon;
}

type ClusterMarkersProps = {
  // Every item in the view (useMapMarkers): the list shows a page of them
  markers: MapMarker[];
  selectedKey: ItemKey | null;
  onSelectItem: (item: MapMarker) => void;
  onHoverTrack: (trackId: number | null) => void; // the mouse on a track marker
};

// The items on the map: grouped into numbered clusters at zoom 12 and out,
// one marker each from zoom 13. Only what is in view is drawn.
// It must be a child of <MapContainer> (it uses useMap).
function ClusterMarkers({
  markers,
  selectedKey,
  onSelectItem,
  onHoverTrack,
}: ClusterMarkersProps) {
  const map = useMap();
  // The view the clusters are for. State: a new view must draw new clusters.
  const [view, setView] = useState<View>(() => readView(map));
  useMapEvent("moveend", () => setView(readView(map)));

  // The selected item is never hidden in a cluster: it is left out of the
  // tree and drawn on its own, on top (rule from the design).
  const selected = markers.find((m) => itemKey(m) === selectedKey) ?? null;

  // The cluster tree: built again only when the markers or the selection
  // change, not on every render (useMemo). Panning only reads it.
  const index = useMemo(
    () => buildClusterIndex(markers.filter((m) => itemKey(m) !== selectedKey)),
    [markers, selectedKey],
  );

  // Clusters and single items for this view: derived while rendering
  const features = clustersInView(index, view.bbox, view.zoom);

  // A cluster was clicked: fly so all its items fit in the free part of the
  // map (right of the side column). At the new zoom they show as smaller
  // clusters or single markers.
  function openCluster(clusterId: number, tree: ItemIndex) {
    const items = tree.getLeaves(clusterId, Infinity);
    const bounds = latLngBounds(
      items.map((item) => [item.properties.lat, item.properties.lng]),
    );
    const { topLeft, bottomRight } = flyPadding(map);
    const fitZoom = map.getBoundsZoom(bounds, false, topLeft.add(bottomRight));
    // At least the zoom where this cluster splits: else items at (nearly)
    // the same spot would fly to a zoom where they are still one cluster
    const splitZoom = tree.getClusterExpansionZoom(clusterId);
    const zoom = Math.min(Math.max(fitZoom, splitZoom), MAX_OPEN_ZOOM);
    map.flyTo(centerForFreePart(map, bounds.getCenter(), zoom), zoom);
  }

  return (
    <>
      {features.map((feature) => {
        if (isCluster(feature)) {
          const { cluster_id: id, point_count: count } = feature.properties;
          const [lng, lat] = feature.geometry.coordinates;
          return (
            <Marker
              key={`cluster-${id}`}
              position={[lat, lng]}
              icon={clusterIcon(count)}
              // The number is in the circle; this is for hover and screen readers
              title={`${count} tracks, huts and campsites. Click to zoom in.`}
              alt={`${count} tracks, huts and campsites`}
              eventHandlers={{ click: () => openCluster(id, index) }}
            />
          );
        }
        const item = feature.properties;
        return (
          <ItemMarker
            key={itemKey(item)}
            item={item}
            isSelected={false}
            onSelect={onSelectItem}
            onHoverTrack={onHoverTrack}
          />
        );
      })}

      {selected && (
        <ItemMarker
          key={itemKey(selected)}
          item={selected}
          isSelected
          onSelect={onSelectItem}
          onHoverTrack={onHoverTrack}
        />
      )}
    </>
  );
}

export default ClusterMarkers;
