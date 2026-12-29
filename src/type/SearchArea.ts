// Where the result list looks: the part of the map the user can see (not
// the part under the side column). It changes on every pan, zoom or fly,
// and the list follows it. Picking a suggestion only moves the map.
export type SearchArea = {
  // The visible part of the map: "minLng,minLat,maxLng,maxLat",
  // the format the API wants. A string, so React compares it by value.
  bbox: string;
  // The middle of the visible part (where FlyTo puts a picked place):
  // the API sorts the results by distance from it.
  lat: number;
  lng: number;
};
