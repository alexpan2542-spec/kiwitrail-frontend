import MarkerIcon from "../icons/MarkerIcon";
import GradeIcon from "../icons/GradeIcon";
import {
  ICON_SHAPES,
  TRACK_GRADES,
  type IconName,
  type MarkerKind,
} from "../icons/iconShapes";
import "./MapKey.css";

type KeyItem = { name: IconName; kind: MarkerKind };
type KeyGroup = { title: string; items: KeyItem[] };

// What each marker on the map means. The kind decides the marker's colour.
// The list is data, so a new icon is one more line here.
const KEY_GROUPS: KeyGroup[] = [
  {
    title: "Tracks, huts and campsites",
    items: [
      { name: "track", kind: "item" },
      { name: "hut", kind: "item" },
      { name: "campsite", kind: "item" },
    ],
  },
  {
    title: "Places",
    items: [
      { name: "city", kind: "place" },
      { name: "area", kind: "place" },
      { name: "place", kind: "place" },
    ],
  },
  {
    title: "Facilities",
    items: (
      [
        "toilet",
        "parking",
        "drinking_water",
        "shelter",
        "picnic_site",
        "viewpoint",
        "peak",
      ] as const
    ).map((name) => ({ name, kind: "facility" })),
  },
];

// The content of the "Map markers" help dialog
function MapKey() {
  return (
    <div className="map-key">
      {KEY_GROUPS.map((group) => (
        <section key={group.title}>
          <h3>{group.title}</h3>
          <ul className="map-key__list">
            {group.items.map(({ name, kind }) => (
              <li key={name}>
                <MarkerIcon name={name} kind={kind} />
                {ICON_SHAPES[name].label}
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section>
        <h3>Track grades</h3>
        <p className="map-key__note">On the map, a track’s marker is its grade sign. Steeper ground and more gear mean a harder track.</p>
        <ul className="map-key__list">
          {TRACK_GRADES.map((grade) => (
            <li key={grade}>
              <GradeIcon grade={grade} size={24} />
              {grade}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default MapKey;
