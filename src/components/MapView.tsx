import { useState, type Ref } from "react";
import {
  MapContainer,
  TileLayer,
  ZoomControl,
  useMapEvent,
} from "react-leaflet";
import type { Feature } from "geojson";
import type { Map as LeafletMap } from "leaflet";
import "leaflet/dist/leaflet.css";
import "./MapView.css";
import FlyTo from "./FlyTo";
import MapCoordinates from "./MapCoordinates";
import MapScaleBar from "./MapScaleBar";
import ClusterMarkers from "./ClusterMarkers";
import MapAreaWatcher from "./MapAreaWatcher";
import SelectedTrackLine from "./SelectedTrackLine";
import HoverTrackLine from "./HoverTrackLine";
import PlaceMarker, { type PickedPlace } from "./PlaceMarker";
import FacilityMarkers from "./FacilityMarkers";
import BaseLayerSwitcher from "./BaseLayerSwitcher";
import MapCornerControl from "./MapCornerControl";
import LocateButton from "./LocateButton";
import Map3DButton from "./Map3DButton";
import WholeNzButton from "./WholeNzButton";
import { NZ_CENTER, NZ_ZOOM, showWholeNz } from "../map/nzView";
import { HAS_3D } from "../map/has3d";
import {
  BASE_LAYERS,
  saveBaseLayer,
  savedBaseLayer,
  type BaseLayerId,
} from "../map/baseLayers";
import type { SearchSuggestion } from "../type/SearchSuggestion";
import type { SearchArea } from "../type/SearchArea";
import type { ItemKey, MapMarker } from "../type/SearchResult";


type MapViewProp = {
  suggestion?: SearchSuggestion;
  place: PickedPlace | null; // a place picked in the search: a blue pin
  onAreaChange: (area: SearchArea) => void; // what the user can see changed
  markers: MapMarker[]; // every item in the view
  selectedKey: ItemKey | null; // that marker looks selected
  // The selected track: its id and line (null: not a track, or not loaded)
  selectedTrack: { id: number; feature: Feature } | null;
  onSelectItem: (item: MapMarker) => void; // a marker was clicked
  // The track under the mouse (marker or card): its dashed line is shown
  hoveredTrackId: number | null;
  onHoverTrack: (trackId: number | null) => void; // the mouse on a track marker
  onMapClick: () => void; // a click on the map itself (not on a marker)
  // The Leaflet map, for MapPage's click handlers (e.g. zoom out after
  // "Back"). React 19: a function component can take `ref` as a prop.
  ref?: Ref<LeafletMap>;
  onShow3D: () => void; // the "3D" button
};

// Calls onClick for a click on the map. Leaflet doesn't send marker clicks
// to the map, and a drag is not a click, so this is "the empty map".
// (A double-click zoom is two clicks, so it also counts.)
function MapClick({ onClick }: { onClick: () => void }) {
  useMapEvent("click", onClick);
  return null;
}
function MapView({
  suggestion,
  place,
  onAreaChange,
  markers,
  selectedKey,
  selectedTrack,
  onSelectItem,
  hoveredTrackId,
  onHoverTrack,
  onMapClick,
  ref,
  onShow3D,
}: MapViewProp) {
  // The map background. State here: the tile layer and the switcher both
  // need it, and MapView is their closest common parent.
  // A function as the start value: localStorage is read once, not on every render.
  const [baseLayerId, setBaseLayerId] = useState<BaseLayerId>(savedBaseLayer);
  const baseLayer =
    BASE_LAYERS.find((layer) => layer.id === baseLayerId) ?? BASE_LAYERS[0];

  // A user action, so it is handled here (not in an effect): save and show
  function changeBaseLayer(id: BaseLayerId) {
    setBaseLayerId(id);
    saveBaseLayer(id);
  }

  return (
    <>
      <MapContainer
        ref={ref}
        className="map-view"
        center={NZ_CENTER}
        zoom={NZ_ZOOM}
        // The first view: all of NZ, right of the side column (as after the
        // "Show all of New Zealand" button). The side column's space depends
        // on the map's size, known only now. whenReady runs once the map
        // exists and before its children (markers, the area watcher) first
        // read the view, so they all start from this one. Leaflet calls it
        // with `this` = the map (react-leaflet's type has no arguments), so
        // a `function`, not an arrow function (an arrow has no own `this`).
        whenReady={function (this: LeafletMap) {
          showWholeNz(this, false);
        }}
        // The left column covers the top-left corner: zoom buttons go bottom right
        zoomControl={false}
      >
        <ZoomControl position="bottomright" />
        {/* Bottom left of the map, right of the side column. Metric only. */}
        <MapScaleBar />
        <MapCoordinates />
        {/* key: a new layer, not the old one with a new url. react-leaflet
          only updates `url` in place; attribution and zoom limits are set
          once, so a new key makes it build the layer again with all of them. */}
        <TileLayer
          key={baseLayer.id}
          url={baseLayer.url}
          attribution={baseLayer.attribution}
          maxZoom={baseLayer.maxZoom}
          maxNativeZoom={baseLayer.maxNativeZoom}
        />
        {/* Before the markers: lines go under them anyway (Leaflet's
            panes), and this keeps the code in drawing order */}
        {/* key: a new track = a new line component (it flies once) */}
        {selectedTrack && (
          <SelectedTrackLine
            key={selectedTrack.id}
            feature={selectedTrack.feature}
          />
        )}
        {/* Toilets, parking, peaks... at zoom 13+, under the item markers */}
        <FacilityMarkers />
        <ClusterMarkers
          markers={markers}
          selectedKey={selectedKey}
          onSelectItem={onSelectItem}
          onHoverTrack={onHoverTrack}
        />
        {place && <PlaceMarker place={place} />}
        {/* Not for the selected track: it already has its solid line */}
        {hoveredTrackId !== null && hoveredTrackId !== selectedTrack?.id && (
          <HoverTrackLine trackId={hoveredTrackId} />
        )}
        {/* Every move (pan, zoom, a fly to a suggestion) ends here */}
        <MapAreaWatcher onAreaChange={onAreaChange} />
        <MapClick onClick={onMapClick} />
        {suggestion && <FlyTo suggestion={suggestion} />}
        {/* Above the zoom buttons, in Leaflet's own corner (it stacks them):
            3D on top, then all of NZ, "my location", then the map type */}
        <MapCornerControl>
          <div className="map-corner-stack">
            {HAS_3D && <Map3DButton onClick={onShow3D} />}
            <WholeNzButton />
            <LocateButton />
            <BaseLayerSwitcher value={baseLayerId} onChange={changeBaseLayer} />
          </div>
        </MapCornerControl>
      </MapContainer>
    </>
  );
}

export default MapView;
