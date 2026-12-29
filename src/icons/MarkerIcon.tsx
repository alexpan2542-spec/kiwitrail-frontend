import Icon from "./Icon";
import { MARKER_COLORS, type IconName, type MarkerKind } from "./iconShapes";

type MarkerIconProps = {
  name: IconName;
  kind: MarkerKind; // decides the colour: item, facility or place
  size?: number; // the circle's size in px
  title?: string;
};

// A round coloured marker with a white icon: for the map (and the legend).
// A white ring keeps it visible on any map colour.
export default function MarkerIcon({
  name,
  kind,
  size = 30,
  title,
}: MarkerIconProps) {
  return (
    <span
      style={{
        display: "inline-grid",
        placeItems: "center",
        width: size,
        height: size,
        borderRadius: "50%",
        background: MARKER_COLORS[kind],
        color: "#fff",
        boxShadow: "0 0 0 2px #fff, 0 1px 4px rgba(0, 0, 0, 0.35)",
      }}
      role={title ? "img" : undefined}
      aria-label={title}
    >
      <Icon name={name} size={Math.round(size * 0.6)} />
    </span>
  );
}
