import type { ReactNode } from "react";
import Icon from "../icons/Icon";
import { MARKER_COLORS } from "../icons/iconShapes";
import "./IconsPage.css";

// A page for choosing the track icon: open http://localhost:5173/icons
// Not linked from the app. Each design is shown the ways the app uses it:
// a line icon, a map marker and the small card sign, next to hut and campsite.
// B was chosen (2026-12-25) and is now ICON_SHAPES.track.

type Design = {
  id: string;
  name: string;
  idea: string;
  paths: string[];
  dashed?: string[]; // drawn with a dashed line
  dots?: [cx: number, cy: number, r: number][]; // filled dots
};

const DESIGNS: Design[] = [
  {
    id: "A",
    name: "Signpost (old)",
    idea: "The sign at a track start. Clear, but busy when small.",
    paths: ["M12 21V3", "M12 5h6l2 2-2 2h-6", "M12 11H6l-2 2 2 2h6"],
  },
  {
    id: "B",
    name: "Route with flag (chosen)",
    idea: "A dotted path from a start point to a flag: 'a way to walk'.",
    paths: ["M17 8V3l3.5 1.4L17 5.8"],
    dashed: ["M5.5 19.5c4.5 0 6-2.5 5-5.5s1.5-6.5 6.5-6.5"],
    dots: [[5, 19.5, 1.8]],
  },
  {
    id: "C",
    name: "Footprints",
    idea: "Two boot prints: walking, simple at any size.",
    paths: [
      "M8 3c1.7 0 2.6 1.7 2.6 4.2S9.7 12 8 12 5.4 10 5.4 7.2 6.3 3 8 3Z",
      "M6.3 14.2h3.4v1.3a1.7 1.7 0 0 1-3.4 0Z",
      "M16 8.5c1.7 0 2.6 1.7 2.6 4.2S17.7 17.5 16 17.5s-2.6-2-2.6-4.8.9-4.2 2.6-4.2Z",
      "M14.3 19.7h3.4v.3a1.7 1.7 0 0 1-3.4 0Z",
    ],
  },
  {
    id: "D",
    name: "Hiker",
    idea: "A walker with a pack and pole: matches the grade signs.",
    paths: [
      "M12.6 7.2 11 13.5",
      "M11 13.5 8.6 21",
      "M11 13.5l3.2 3 .8 4.5",
      "M12.3 8.8l2.9 2.7",
      "M15.8 9.5 14.6 21",
      "M10.4 7.6 8 8.2l1.2 5.2 2-.5",
    ],
    dots: [[13.4, 4.2, 1.9]],
  },
  {
    id: "E",
    name: "Boot",
    idea: "A tramping boot: says 'on foot', with a solid shape.",
    paths: [
      "M6 3h6v7l5.5 2.6A2.5 2.5 0 0 1 19 14.9V17H5V4a1 1 0 0 1 1-1Z",
      "M5 17v2.5a.5.5 0 0 0 .5.5h13a.5.5 0 0 0 .5-.5V17",
      "M12 6H9.5",
      "M12 9H9.5",
    ],
  },
  {
    id: "F",
    name: "Hills with a path",
    idea: "A trail over hills. Nice, but close to the Peak icon.",
    paths: ["M2 19 8.5 8l4 6.5L15.5 10 22 19Z"],
    dashed: ["M7 19c1.5-1.5 2.5-3 4.5-3.5"],
  },
  {
    id: "G",
    name: "Track marker",
    idea: "The triangle marker on a post that shows the way on NZ tracks.",
    paths: ["M12 3.5 16.5 11h-9Z", "M12 11v10", "M8.5 21h7"],
  },
  {
    id: "H",
    name: "Winding path",
    idea: "A path going away into the distance: a journey.",
    paths: [
      "M3 21c4-1 7-2.5 7-5s-4-3-4-5.5S9 6.5 12 3",
      "M11 21c3-1 6-2.5 6-5s-4-3-4-5.5S15 6.5 14 3",
    ],
  },
];

const LINE_SIZES = [48, 24, 16];

// Draws a design with the same style as the real Icon component
function DesignIcon({ design, size }: { design: Design; size: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {design.paths.map((d) => (
        <path key={d} d={d} />
      ))}
      {design.dashed?.map((d) => (
        <path key={d} d={d} strokeDasharray="2.5 2.5" />
      ))}
      {design.dots?.map(([cx, cy, r]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill="currentColor" stroke="none" />
      ))}
    </svg>
  );
}

// A white icon on a green circle (map) or square (card sign)
function Badge({
  shape,
  size,
  children,
}: {
  shape: "circle" | "square";
  size: number;
  children: ReactNode;
}) {
  return (
    <span
      className={`icons-page__badge icons-page__badge--${shape}`}
      style={{ width: size, height: size, background: MARKER_COLORS.item }}
    >
      {children}
    </span>
  );
}

export default function IconsPage() {
  return (
    <main className="icons-page">
      <h1>Track icon: pick one</h1>
      <p className="icons-page__intro">
        Each design as a line icon ({LINE_SIZES.join(" / ")} px), a map marker,
        and the card sign, next to the hut and campsite icons.
      </p>

      <ul className="icons-page__grid">
        {DESIGNS.map((design) => (
          <li key={design.id} className="icons-page__card">
            <h2>
              <span className="icons-page__letter">{design.id}</span>
              {design.name}
            </h2>
            <p className="icons-page__idea">{design.idea}</p>

            <div className="icons-page__row icons-page__line">
              {LINE_SIZES.map((size) => (
                <DesignIcon key={size} design={design} size={size} />
              ))}
            </div>

            {/* On the map, among huts and campsites */}
            <div className="icons-page__row icons-page__map">
              <Badge shape="circle" size={30}>
                <DesignIcon design={design} size={18} />
              </Badge>
              <Badge shape="circle" size={30}>
                <Icon name="hut" size={18} />
              </Badge>
              <Badge shape="circle" size={30}>
                <Icon name="campsite" size={18} />
              </Badge>
              <Badge shape="circle" size={30}>
                <DesignIcon design={design} size={18} />
              </Badge>
            </div>

            {/* In a result card */}
            <div className="icons-page__card-line">
              <Badge shape="square" size={16}>
                <DesignIcon design={design} size={13} />
              </Badge>
              Track · Waikato
            </div>
            <div className="icons-page__card-line">
              <Badge shape="square" size={16}>
                <Icon name="hut" size={13} />
              </Badge>
              Hut · Waikato
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
