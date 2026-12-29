// The map backgrounds the user can switch between. Pure data, no React.
//
// Keys come from .env.local (never written in the code): Vite puts any
// VITE_* variable into the app. Note it still ends up in the browser, so it
// must be a key meant for browsers (a LINZ Basemaps key is), ideally limited
// to your own website in the LINZ dashboard.
const LINZ_KEY = import.meta.env.VITE_LINZ_API_KEY as string | undefined;

export type BaseLayerId = "osm" | "nz-topo" | "satellite";

export type BaseLayer = {
  id: BaseLayerId;
  label: string;
  description: string;
  url: string;
  attribution: string;
  maxZoom: number; // how far the user can zoom in
  maxNativeZoom?: number; // the last zoom with real tiles; past it, tiles are enlarged
  // The .env.local variable this layer needs, if it is missing (else null):
  // the switcher shows the layer greyed out with this name.
  missingKey: string | null;
};

const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

export const BASE_LAYERS: BaseLayer[] = [
  {
    id: "osm",
    label: "OpenStreetMap",
    description: "Streets and places",
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: OSM_ATTRIBUTION,
    maxZoom: 19,
    missingKey: null,
  },
  {
    id: "nz-topo",
    label: "NZ Topo",
    description: "LINZ topographic map: contours, huts, tracks",
    url: `https://basemaps.linz.govt.nz/v1/tiles/topo-raster/WebMercatorQuad/{z}/{x}/{y}.webp?api=${LINZ_KEY}`,
    attribution:
      '&copy; <a href="https://www.linz.govt.nz/">LINZ</a> CC BY 4.0 · <a href="https://basemaps.linz.govt.nz/">Basemaps</a>',
    maxZoom: 18,
    maxNativeZoom: 17,
    missingKey: LINZ_KEY ? null : "VITE_LINZ_API_KEY",
  },
  {
    id: "satellite",
    label: "Satellite",
    description: "Esri World Imagery photos",
    // Esri's tiles are {z}/{y}/{x}: y before x
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution:
      "Tiles &copy; Esri — Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community",
    maxZoom: 19,
    missingKey: null,
  },
];

export const DEFAULT_BASE_LAYER: BaseLayerId = "osm";

const STORAGE_KEY = "kiwitrail.baseLayer";

// The layer picked last time (kept in the browser), if it still works
export function savedBaseLayer(): BaseLayerId {
  const saved = localStorage.getItem(STORAGE_KEY);
  const layer = BASE_LAYERS.find((l) => l.id === saved);
  return layer && !layer.missingKey ? layer.id : DEFAULT_BASE_LAYER;
}

export function saveBaseLayer(id: BaseLayerId) {
  localStorage.setItem(STORAGE_KEY, id);
}
