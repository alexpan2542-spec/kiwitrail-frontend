// The "3D" button in the map's corner stack (above "my location"): shows
// the 3D map instead of this one (MapPage). In 3D, the same corner has a
// "2D" button to come back (Map3DView). The label says where it goes, like
// Google Maps.
export default function Map3DButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      className="map-control-button map-control-button--text"
      title="3D map"
      aria-label="Switch to the 3D map"
      onClick={onClick}
    >
      3D
    </button>
  );
}
