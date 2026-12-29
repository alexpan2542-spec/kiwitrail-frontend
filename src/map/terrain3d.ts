// MapLibre GL setup shared by the 3D map (Map3DView) and the /3d-demo page:
// the worker, and a style with LINZ aerial photos on LINZ terrain.
import { setWorkerUrl, type StyleSpecification } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
// MapLibre does heavy work (e.g. GeoJSON) in a web worker. It finds the
// worker file next to its own file, but Vite's dev server moves MapLibre
// into a cache folder, so that address is wrong ("Worker failed to load").
// ?worker&url: Vite bundles the worker into one file and gives us its URL,
// in dev and in the build.
import maplibreWorkerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";

setWorkerUrl(maplibreWorkerUrl);

const LINZ_KEY = import.meta.env.VITE_LINZ_API_KEY as string | undefined;
const LINZ = "https://basemaps.linz.govt.nz/v1/tiles";

export { HAS_3D } from "./has3d";

// How much taller than real the mountains are drawn (they look flat at x1)
export const TERRAIN_EXAGGERATION = 1.5;
export const TILT = 60; // degrees from looking straight down

// Leaflet and MapLibre count zoom levels differently: MapLibre's tiles are
// 512 px, Leaflet's 256 px, so the same view is one level lower in MapLibre.
export const leafletToMaplibreZoom = (zoom: number) => zoom - 1;
export const maplibreToLeafletZoom = (zoom: number) => zoom + 1;

// Satellite photos on the ground, heights from LINZ's elevation model.
// "terrain-rgb": each pixel's colour is a height (Mapbox's encoding).
export function terrainStyle(): StyleSpecification {
  const dem = {
    type: "raster-dem" as const,
    tiles: [
      `${LINZ}/elevation/WebMercatorQuad/{z}/{x}/{y}.png?api=${LINZ_KEY}&pipeline=terrain-rgb`,
    ],
    tileSize: 256,
    maxzoom: 14,
    encoding: "mapbox" as const,
  };
  return {
    version: 8,
    sources: {
      aerial: {
        type: "raster",
        tiles: [`${LINZ}/aerial/WebMercatorQuad/{z}/{x}/{y}.webp?api=${LINZ_KEY}`],
        tileSize: 256,
        maxzoom: 19,
        attribution:
          '&copy; <a href="https://www.linz.govt.nz/">LINZ</a> CC BY 4.0 (aerial imagery, elevation)',
      },
      terrain: dem,
      hillshade: dem, // a second copy: MapLibre recommends one per use
    },
    layers: [
      { id: "aerial", type: "raster", source: "aerial" },
      {
        id: "hillshade",
        type: "hillshade",
        source: "hillshade",
        paint: {
          "hillshade-exaggeration": 0.25,
          "hillshade-shadow-color": "#000",
        },
      },
    ],
    sky: {
      "sky-color": "#88b6e8",
      "horizon-color": "#dfeaf5",
      "sky-horizon-blend": 0.6,
    },
  };
}
