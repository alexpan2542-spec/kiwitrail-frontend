import Supercluster from "supercluster";
import type { BBox, Feature, Point } from "geojson";
import type { MapMarker } from "../type/SearchResult";

// Clusters at zoom 12 and out; from zoom 13 every item has its own marker
// (13 is also where facilities will appear: PLAN.md).
export const CLUSTER_MAX_ZOOM = 12;

// Markers closer than this on screen are grouped. Pixels, not km: the same
// two huts are 1 px apart at zoom 6 and 300 px apart at zoom 14, so the
// groups are different at every zoom.
// 90, not the usual 60: a cluster sits at its items' average point, so two
// clusters can end up closer than the radius. With circles up to 50 px, 60
// gave 41 overlapping pairs over all NZ at zoom 6; 90 gives 4 that just touch.
const CLUSTER_RADIUS_PX = 90;

export type ItemIndex = Supercluster<MapMarker>;

// What getClusters gives back: a cluster (with its id and size) or one item.
// Written out here, because the library's types are hard to import.
export type ClusterFeature = Feature<
  Point,
  { cluster: true; cluster_id: number; point_count: number }
>;
export type ItemFeature = Feature<Point, MapMarker>;

// The cluster tree for these markers. supercluster groups the items at the
// closest zoom first, then groups those groups at each zoom further out, so
// a zoom-8 cluster is exactly its zoom-9 clusters together. Building it for
// ~2,500 items takes a few ms; reading it for one view is much cheaper.
// A pure function (no React, no map): easy to test.
export function buildClusterIndex(markers: MapMarker[]): ItemIndex {
  const index = new Supercluster<MapMarker>({
    radius: CLUSTER_RADIUS_PX,
    maxZoom: CLUSTER_MAX_ZOOM,
    minPoints: 2, // two markers that would overlap are already a cluster
  });
  index.load(
    markers.map((marker) => ({
      type: "Feature" as const,
      properties: marker,
      // GeoJSON order: [lng, lat]
      geometry: { type: "Point" as const, coordinates: [marker.lng, marker.lat] },
    })),
  );
  return index;
}

// The clusters and single items to draw for one view: [west, south, east,
// north] and a whole zoom level. Only reads the tree, so it is fast.
export function clustersInView(
  index: ItemIndex,
  bbox: BBox,
  zoom: number,
): Array<ClusterFeature | ItemFeature> {
  return index.getClusters(bbox, zoom) as Array<ClusterFeature | ItemFeature>;
}

// A cluster, or one item on its own? supercluster marks clusters with
// `cluster: true` in their properties.
export function isCluster(
  feature: ClusterFeature | ItemFeature,
): feature is ClusterFeature {
  return "cluster" in feature.properties && feature.properties.cluster === true;
}

// Three sizes, so the size gives a quick hint and the number the detail
export type ClusterSize = "small" | "medium" | "large";

export function clusterSize(count: number): ClusterSize {
  if (count < 10) return "small";
  if (count < 100) return "medium";
  return "large";
}

// 1234 -> "1.2k": four digits don't fit in the circle
export function clusterLabel(count: number): string {
  return count < 1000 ? String(count) : `${(count / 1000).toFixed(1)}k`;
}
