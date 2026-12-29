import MapView from "../components/MapView";
import SearchPanel from "../components/SearchPanel";
import ResultPanel, { type ResultStatus } from "../components/ResultPanel";
import HelpMenu from "../components/HelpMenu";
import AccountButton from "../components/AccountButton";
import { useAuth } from "../auth/AuthContext";
import type { ListMark } from "../components/MarkedList";
import "./MapPage.css";
import type { SearchSuggestion } from "../type/SearchSuggestion";
import {
  DEFAULT_SEARCH_FILTER,
  filterParams,
  type SearchFilter,
} from "../type/SearchFilter";
import type { SearchArea } from "../type/SearchArea";
import {
  itemKey,
  ITEM_TYPE_LABELS,
  type ItemKey,
  type ItemPage,
  type SearchResult,
  type SelectedItem,
} from "../type/SearchResult";
import { useTrackDetail } from "../hooks/useTrackDetail";
import { useItemDetail } from "../hooks/useItemDetail";
import { useMapMarkers } from "../hooks/useMapMarkers";
import { useNearbyItems, type NearbyCenter } from "../hooks/useNearbyItems";
import { PAGE_SIZE } from "../config";
import { zoomOutToOverview } from "../map/zoomOut";
import type { Map as LeafletMap } from "leaflet";
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import type { MapCamera } from "../components/Map3DView";

// The 3D map is loaded only when 3D is first switched on (lazy): MapLibre
// is big (~1.3 MB with its worker), and most visits never use it
const Map3DView = lazy(() => import("../components/Map3DView"));

// The query for one page of results: the filter + the area + the page.
// One helper for page 1 and for "Show more", so the two can never differ.
function itemsUrl(
  filter: SearchFilter,
  area: SearchArea,
  page: number,
): string {
  const params = filterParams(filter);
  params.set("bbox", area.bbox);
  params.set("lat", String(area.lat)); // nearest first
  params.set("lng", String(area.lng));
  params.set("page", String(page));
  params.set("page_size", String(PAGE_SIZE));
  return `/api/trails/items?${params}`;
}

// One page from the API. fetch only fails on a network error; 404/422/500
// come back as answers, so check the status here.
async function fetchItemPage(
  url: string,
  signal: AbortSignal,
): Promise<ItemPage> {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

// The KiwiTrail map page. Same structure as NZ Schools & Suburbs:
// the map fills the screen, and one column floats on the left.
function MapPage() {
  const [suggestion, setSuggestion] = useState<SearchSuggestion>();
  // The place (town, peak, park...) picked in the search: the map shows a
  // blue pin with its name until the next pick or the search is cleared.
  // (A picked track, hut or campsite is selected instead: no pin.)
  const [pickedPlace, setPickedPlace] = useState<SearchSuggestion | null>(null);
  // A related hut or campsite was opened from a detail page ("Huts on this
  // track"): fly there once its details (with its point) have loaded.
  // Holds that item's key until then. (A track needs no fly: its line fits
  // the map, as for any selected track.)
  const [flyWhenLoaded, setFlyWhenLoaded] = useState<ItemKey | null>(null);
  // The filter in use. It lives here because the filter panel changes it and
  // the result list (and later the map markers) will read it.
  const [filter, setFilter] = useState<SearchFilter>(DEFAULT_SEARCH_FILTER);
  // Where the result list looks: the part of the map the user can see.
  // The map sets it when it first appears and after every move; null only
  // for the moment before the map is ready.
  const [area, setArea] = useState<SearchArea | null>(null);

  // The list: one page at a time (page 1 here, more with "Show more")
  const [results, setResults] = useState<SearchResult[]>([]);
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState<ResultStatus>("idle");

  // "Show more": the state drives the button (disabled, "Loading…", error);
  // the ref is the real guard. Two fast clicks can come before React
  // re-renders, so both would still see loadingMore === false; a ref changes
  // at once, so the second click sees it and is ignored.
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreFailed, setMoreFailed] = useState(false);
  const loadingMoreRef = useRef(false);
  // The running "Show more" request, so a new area or filter can cancel it
  const moreControllerRef = useRef<AbortController | null>(null);

  // The selected track, hut or campsite: what its page shows at once (name,
  // type, region, photo). null = nothing selected: the list is shown.
  // The list reloads after every map move (new objects for the same items),
  // so "is this card selected?" compares keys, not objects.
  const [selected, setSelected] = useState<SelectedItem | null>(null);
  // The track under the mouse (its marker or its card): the map shows its
  // line dashed, as a preview. null = none.
  const [hoveredTrackId, setHoveredTrackId] = useState<number | null>(null);
  const selectedKey = selected ? itemKey(selected) : null;

  // "Saved" or "Completed" from the account menu: the list shows in the
  // result panel instead of the results. Kept with the user id it was opened
  // for, so it closes when they sign out (and doesn't come back for the
  // next user).
  const { user } = useAuth();
  const [listFor, setListFor] = useState<{
    mark: ListMark;
    userId: number;
  } | null>(null);
  const list = user !== null && listFor?.userId === user.id ? listFor.mark : null;

  // The Leaflet map (set by MapContainer once it exists), so click handlers
  // here can move it
  const mapRef = useRef<LeafletMap | null>(null);

  // 3D: the camera the 3D map started from (null = the 2D map is shown).
  // The Leaflet map stays loaded underneath (hidden), so switching back is
  // instant and it keeps its markers.
  const [camera3D, setCamera3D] = useState<MapCamera | null>(null);

  function show3D() {
    const map = mapRef.current;
    if (!map) return;
    const center = map.getCenter();
    setCamera3D({ lat: center.lat, lng: center.lng, zoom: map.getZoom() });
    // The 3D pins: around the selected item, or else the middle of what the
    // user sees. Set once here: the 3D map's moves don't change it.
    const detail = itemDetail.detail;
    setNearCenter(
      detail
        ? { lat: detail.lat, lng: detail.lng }
        : area
          ? { lat: area.lat, lng: area.lng }
          : { lat: center.lat, lng: center.lng },
    );
  }

  // "2D": the 2D map jumps to where the 3D map is now
  function show2D(camera: MapCamera) {
    setCamera3D(null);
    setNearCenter(null);
    mapRef.current?.setView([camera.lat, camera.lng], camera.zoom, {
      animate: false,
    });
  }

  // The map: every item in the view at once, same area and filters as the list
  const markers = useMapMarkers(filter, area);
  // The 3D map's pins: items near where 3D was opened (null = 2D)
  const [nearCenter, setNearCenter] = useState<NearbyCenter | null>(null);
  const nearby = useNearbyItems(nearCenter, filter);

  // The selected track's details: loaded once here, because the map (its
  // line) and the result panel (its page) both need them.
  const selectedTrackId = selected?.type === "track" ? selected.id : null;
  const track = useTrackDetail(selectedTrackId);
  // The selected item's detail page (any type): DOC's text and photos
  const itemDetail = useItemDetail(selected);

  // Where the map should fly: the picked suggestion, or a related item once
  // its point is known. useMemo: FlyTo flies when this object changes, so
  // it must stay the same object between renders.
  const relatedDetail = itemDetail.detail;

  // The selected hut or campsite's point, for the 3D map (a track shows its
  // line instead). useMemo: the 3D map flies when this object changes.
  const pointLat = relatedDetail?.type !== "track" ? relatedDetail?.lat : undefined;
  const pointLng = relatedDetail?.type !== "track" ? relatedDetail?.lng : undefined;
  const selectedPoint = useMemo(
    () =>
      pointLat !== undefined && pointLng !== undefined
        ? { lat: pointLat, lng: pointLng }
        : null,
    [pointLat, pointLng],
  );
  const flyTarget = useMemo<SearchSuggestion | undefined>(() => {
    if (!flyWhenLoaded || !relatedDetail) return suggestion;
    if (itemKey(relatedDetail) !== flyWhenLoaded) return suggestion;
    return {
      kind: "item",
      type: relatedDetail.type,
      label: ITEM_TYPE_LABELS[relatedDetail.type],
      id: relatedDetail.id,
      name: relatedDetail.name,
      context: relatedDetail.region,
      lat: relatedDetail.lat,
      lng: relatedDetail.lng,
      bbox: null,
    };
  }, [flyWhenLoaded, relatedDetail, suggestion]);

  // A suggestion was picked: the map always moves there. A track, hut or
  // campsite is also selected (its key matches the reloaded list, so it is
  // highlighted with no extra code). A place (a town, a park...) is not an
  // item: it clears the old selection.
  // A track only needs selecting: SelectedTrackLine fits the map to its
  // line, so FlyTo would be a second fly to nearly the same place.
  function selectSuggestion(suggestion: SearchSuggestion) {
    // This check also narrows `type` to the three item types for itemKey()
    const type = suggestion.type;
    if (type !== "track") setSuggestion(suggestion);
    setPickedPlace(suggestion.kind === "place" ? suggestion : null);

    if (type === "track" || type === "hut" || type === "campsite") {
      // A suggestion has no photo: the page shows it once the details load
      selectItem({
        type,
        id: suggestion.id,
        name: suggestion.name,
        region: suggestion.context,
        thumbnail_url: null,
      });
    } else {
      selectItem(null);
    }
  }

  // The one way to change the selection: a marker, a card, the search, or
  // unselect() below (null = back to the list)
  function selectItem(item: SelectedItem | null) {
    setSelected(item);
    // The clicked card or marker may go away without a "mouse left" (the
    // list is replaced by the item's page): end the preview here
    setHoveredTrackId(null);
    setFlyWhenLoaded(null);
  }

  // The user closes the item ("Back to results", or a click on the empty
  // map): back to the list, and zoom out to see the area around it.
  // A click handler, not an effect on `selected`: picking a town in the
  // search also unselects, but then FlyTo moves the map, and a zoom-out here
  // would fight it.
  function unselect() {
    if (!selected) return; // a click on the map with nothing selected
    selectItem(null);
    if (mapRef.current) zoomOutToOverview(mapRef.current);
  }

  // A related item on a detail page: select it, and (hut, campsite) fly to
  // it when its point arrives. The old suggestion is cleared, so the map
  // doesn't fly back to it when this fly target goes away.
  function selectRelated(item: SelectedItem) {
    setSelected(item);
    setSuggestion(undefined);
    setFlyWhenLoaded(item.type === "track" ? null : itemKey(item));
  }

  // Keep the list in step with the area and the filter: whenever either one
  // changes (however it changed), load page 1 and replace the list.
  // This is syncing with something outside React (the server), so an effect.
  // "Show more" is a click, so it loads the next pages in its click handler
  // (showMore below), not here.
  useEffect(() => {
    if (!area) return; // the map is not ready yet (the API needs an area)

    // A new list is coming: stop a "Show more" that is still loading, or its
    // old page would be added to the new list.
    moreControllerRef.current?.abort();
    loadingMoreRef.current = false;

    const controller = new AbortController();

    async function loadFirstPage(area: SearchArea) {
      setStatus("loading");
      setLoadingMore(false);
      setMoreFailed(false);
      try {
        const page = await fetchItemPage(
          itemsUrl(filter, area, 1),
          controller.signal,
        );
        setResults(page.items);
        setTotal(page.total);
        setStatus("done");
      } catch (error) {
        // Aborted = a newer area or filter replaced this request: not an error
        if (controller.signal.aborted) return;
        console.error("Loading results failed:", error);
        setStatus("error");
      }
    }

    loadFirstPage(area);
    // Cleanup: the area or filter changed again (or the page closed) before
    // the answer came: cancel it, so an old answer can't replace a newer list.
    return () => controller.abort();
  }, [filter, area]);

  // "Show more" clicked: load the next page and add it to the end.
  // Blocking: while one is loading, more clicks are ignored (one click = one
  // page). Filters and the area work the other way: the newest one wins.
  async function showMore() {
    if (!area || loadingMoreRef.current) return; // already loading: ignore
    loadingMoreRef.current = true;
    setLoadingMore(true);
    setMoreFailed(false);

    const controller = new AbortController();
    moreControllerRef.current = controller;
    // The page after the ones we have, worked out from the list itself
    // (not a separate counter that could get out of step)
    const nextPage = Math.floor(results.length / PAGE_SIZE) + 1;

    try {
      const page = await fetchItemPage(
        itemsUrl(filter, area, nextPage),
        controller.signal,
      );
      // The updater form: add to the newest list, not to an old copy
      setResults((pre) => [...pre, ...page.items]);
      setTotal(page.total);
    } catch (error) {
      if (controller.signal.aborted) return; // a new list replaced this one
      console.error("Loading more results failed:", error);
      setMoreFailed(true);
    } finally {
      // Only if this is still the current "Show more" (not replaced/aborted)
      if (moreControllerRef.current === controller) {
        loadingMoreRef.current = false;
        setLoadingMore(false);
        moreControllerRef.current = null;
      }
    }
  }

  return (
    <div className={camera3D ? "app app--3d" : "app"}>
      {/* onAreaChange={setArea}: a state setter is the same function on
          every render, so the map's listeners are not set up again */}
      <MapView
        suggestion={flyTarget}
        place={pickedPlace}
        onAreaChange={setArea}
        markers={markers}
        selectedKey={selectedKey}
        selectedTrack={
          track.detail
            ? { id: track.detail.id, feature: track.detail.geom_geojson }
            : null
        }
        onSelectItem={selectItem}
        hoveredTrackId={hoveredTrackId}
        onHoverTrack={setHoveredTrackId}
        onMapClick={unselect}
        ref={mapRef}
        onShow3D={show3D}
      />

      {camera3D && (
        <Suspense fallback={<div className="map-3d-loading">Loading 3D…</div>}>
          <Map3DView
            start={camera3D}
            track={track.detail ? track.detail.geom_geojson : null}
            point={selectedPoint}
            onExit={show2D}
            nearby={nearby}
            selectedKey={selectedKey}
            onSelectItem={selectItem}
          />
        </Suspense>
      )}

      {/* Help: top middle of the map; topics open in a dialog */}
      <HelpMenu />

      {/* Signed out: Google's sign-in button; signed in: the user's photo */}
      <div className="map-account">
        <AccountButton
          onShowList={(mark) => {
            if (!user) return;
            selectItem(null); // the list, not an item's page
            setListFor({ mark, userId: user.id });
          }}
        />
      </div>

      {/* Like Google Maps: the search card on top, the result panel under it
          (it fills the rest of the height and scrolls) */}
      <div className="side-column">
        <SearchPanel
          onSelect={selectSuggestion}
          onClear={() => setPickedPlace(null)}
          searchFilter={filter}
          onSearchFilterChange={setFilter}
        />
        <ResultPanel
          results={results}
          total={total}
          status={status}
          loadingMore={loadingMore}
          moreFailed={moreFailed}
          onShowMore={showMore}
          selected={selected}
          selectedKey={selectedKey}
          itemDetail={itemDetail.detail}
          itemFailed={itemDetail.failed}
          onSelectItem={selectItem}
          onHoverTrack={setHoveredTrackId}
          onBack={unselect}
          onSelectRelated={selectRelated}
          list={list}
          onCloseList={() => setListFor(null)}
        />
      </div>
    </div>
  );
}

export default MapPage;
