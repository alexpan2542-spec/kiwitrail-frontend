// The KiwiTrail icon set: the drawings only (no React), so the app and the
// preview sheet use exactly the same shapes.
//
// All icons are line icons on a 24 × 24 grid, drawn with one stroke width,
// round ends and corners, no fill, in `currentColor` (the text colour where
// they are used). That keeps them one family, and lets CSS colour them.

export type IconName =
  // What the result list and the map show
  | "track"
  | "hut"
  | "campsite"
  // Places from the search
  | "city"
  | "area"
  | "place"
  // Facilities (trail_osm_facilities.facility_type)
  | "peak"
  | "toilet"
  | "parking"
  | "viewpoint"
  | "drinking_water"
  | "picnic_site"
  | "shelter"
  // Actions on a result card (light outline buttons, like Twitter's)
  | "comment"
  | "like"
  | "save"
  | "completed";

export type IconShape = {
  label: string; // what it means, for screen readers and tooltips
  paths: string[]; // SVG path data
  circles?: [cx: number, cy: number, r: number][];
  dashed?: boolean; // the whole icon drawn with a dashed line (an area's border)
  dashedPaths?: string[]; // only these paths dashed (the track's route)
  dots?: [cx: number, cy: number, r: number][]; // filled dots
};

export const ICON_SHAPES: Record<IconName, IconShape> = {
  // ---- Actions (result card) ----
  // A round speech bubble with its tail at the bottom left
  comment: {
    label: "Comments",
    paths: ["M20.5 11.5a8 8 0 0 1-11.7 7.1L4 20l1.4-4.3a8 8 0 1 1 15.1-4.2z"],
  },
  // A heart
  like: {
    label: "Like",
    paths: [
      "M12 20s-7.5-4.6-9.3-9C1.5 7.8 3.5 4.5 7 4.5c2.1 0 3.6 1.2 5 3 1.4-1.8 2.9-3 5-3 3.5 0 5.5 3.3 4.3 6.5-1.8 4.4-9.3 9-9.3 9z",
    ],
  },
  // A bookmark ribbon
  save: {
    label: "Save",
    paths: ["M6.5 3.5h11v17L12 16.5l-5.5 4z"],
  },
  // A tick in a circle: "I've done this walk". The circle is a path, first,
  // so the tick is drawn on top of it (MarkButton fills the circle when on,
  // and the tick must stay visible)
  completed: {
    label: "Completed",
    paths: [
      "M3.5 12a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0-17 0z",
      "M8 12.4l2.8 2.8L16.2 9.6",
    ],
  },

  // A dotted route from a start point to a flag: "a way to walk"
  track: {
    label: "Track",
    paths: ["M17 8V3l3.5 1.4L17 5.8"],
    dashedPaths: ["M5.5 19.5c4.5 0 6-2.5 5-5.5s1.5-6.5 6.5-6.5"],
    dots: [[5, 19.5, 1.8]],
  },
  // A house with a chimney and a door
  hut: {
    label: "Hut",
    paths: [
      "M3 11 12 4l9 7",
      "M5 9.5V20h14V9.5",
      "M10 20v-5h4v5",
      "M16 6.2V4h2v3.8",
    ],
  },
  // A tent with an open door, on the ground
  campsite: {
    label: "Campsite",
    paths: ["M12 4 3 20h18L12 4Z", "M9.5 20 12 15l2.5 5", "M2 20h20"],
  },

  // Two buildings with windows
  city: {
    label: "City or town",
    paths: [
      "M3 21h18",
      "M5 21V10h6v11",
      "M11 21V4h8v17",
      "M14 8h2M14 12h2M14 16h2M7.5 14h1M7.5 17.5h1",
    ],
  },
  // A region or district: an outline with a dashed border
  area: {
    label: "Region or district",
    paths: ["M4 8l6-4 7 2 3 6-3 7-8 1-5-5Z"],
    dashed: true,
  },
  // Any other named place (a lake, a bay, a valley): a map pin
  place: {
    label: "Place",
    paths: ["M12 21s-7-6.2-7-11.2a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"],
    circles: [[12, 9.8, 2.6]],
  },

  // A mountain with a snow line
  peak: {
    label: "Peak",
    paths: ["M2.5 20 9.5 7l3.5 6 2-3 6.5 10Z", "M7.6 10.5l1.9 1.4 1.6-1.6"],
  },
  // A man and a woman, with a line between them
  toilet: {
    label: "Toilet",
    paths: [
      "M12 3v18",
      "M4.5 9h4v6h-1v5h-2v-5h-1Z",
      "M17 9l3 7h-2v4h-2v-4h-2Z",
    ],
    circles: [
      [6.5, 5.5, 1.6],
      [17, 5.5, 1.6],
    ],
  },
  // A P in a rounded square, like a road sign
  parking: {
    label: "Parking",
    paths: [
      "M7 3h10a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z",
      "M10 17V7.5h3.2a2.8 2.8 0 0 1 0 5.6H10",
    ],
  },
  // A camera: "a view worth a photo" (easier to read than binoculars)
  viewpoint: {
    label: "Viewpoint",
    paths: [
      "M3.5 8.5a2 2 0 0 1 2-2h2.2l1.5-2h5.6l1.5 2h2.2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z",
    ],
    circles: [[12, 13, 3.5]],
    dots: [[17.4, 9.4, 0.9]],
  },
  // A drop of water
  drinking_water: {
    label: "Drinking water",
    paths: [
      "M12 3c3.6 4.6 6 7.9 6 11.2a6 6 0 0 1-12 0C6 10.9 8.4 7.6 12 3Z",
      "M9.2 14.5a2.8 2.8 0 0 0 2.8 2.8",
    ],
  },
  // A picnic table with its bench
  picnic_site: {
    label: "Picnic area",
    paths: ["M4 9h16", "M8.5 9 5.5 20", "M15.5 9l3 11", "M3 15h18"],
  },
  // A roof on two posts
  shelter: {
    label: "Shelter",
    paths: ["M2.5 10.5 12 5l9.5 5.5", "M5.5 9v11", "M18.5 9v11", "M3 20h18"],
  },
};

// Track grades, easiest to hardest. The grade icon shows this many of five
// bars filled, so the grade is readable without colour.
export const TRACK_GRADES = [
  "Easiest",
  "Easy",
  "Intermediate",
  "Advanced",
  "Expert",
] as const;
export type TrackGradeName = (typeof TRACK_GRADES)[number];

// The grade icon is a square sign with a walking figure, in the style of NZ
// track signs: the harder the grade, the steeper the ground and the more gear
// the walker carries. Our own drawing (not DOC's or Plan My Walk's artwork).
//   ground: a straight line [x1, y1, x2, y2]   feetX: where the walker stands
//   lean: degrees forward   pack / pole / scramble: what the walker does
export type GradeSign = {
  ground: [x1: number, y1: number, x2: number, y2: number];
  feetX: number;
  lean: number;
  pack: boolean;
  pole: boolean;
  scramble: boolean; // a hand on the ground: hands needed
};

export const GRADE_SIGNS: Record<TrackGradeName, GradeSign> = {
  Easiest: { ground: [3, 20, 21, 20], feetX: 11, lean: 0, pack: false, pole: false, scramble: false },
  Easy: { ground: [3, 21, 21, 18], feetX: 11, lean: 3, pack: false, pole: false, scramble: false },
  Intermediate: { ground: [3, 22, 21, 16], feetX: 11, lean: 8, pack: true, pole: false, scramble: false },
  Advanced: { ground: [3, 22.5, 21, 14], feetX: 10.5, lean: 12, pack: true, pole: true, scramble: false },
  Expert: { ground: [3, 22.5, 21, 10], feetX: 9.5, lean: 24, pack: true, pole: false, scramble: true },
};

// Marker colours, each with a white icon on it (contrast 3.7:1 or more).
// All items (tracks, huts, campsites) share the green; their icons tell them
// apart. Green, plum and grey stay apart in a colour-blind simulation.
export const MARKER_COLORS = {
  item: "#456b1e", // green: tracks, huts and campsites (told apart by icon)
  facility: "#9a3f86", // plum
  place: "#5f6368", // grey: places are context, not destinations
} as const;
export type MarkerKind = keyof typeof MARKER_COLORS;

// The selected item: its track line and its marker's ring. Magenta, because
// the backgrounds have almost none of it: NZ Topo and satellite are green
// (forest), blue (water), red/orange (roads) and brown (contours, rock).
// The CSS has the same colour as --selected (index.css): Leaflet sets the
// line's colour as an SVG attribute, where var() doesn't work.
export const SELECTED_COLOR = "#d6247a";
