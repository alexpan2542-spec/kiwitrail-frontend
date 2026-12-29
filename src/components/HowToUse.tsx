import type { ReactNode } from "react";
import Icon from "../icons/Icon";
import MarkerIcon from "../icons/MarkerIcon";
import GradeIcon from "../icons/GradeIcon";
import { MARKER_COLORS, SELECTED_COLOR, type IconName } from "../icons/iconShapes";
import "./HelpTopics.css";
import "./HowToUse.css";

// Help topic "How to use KiwiTrail": seven short steps, each with a small
// picture. The pictures are drawn from the app's own pieces (the same
// marker icons, grade signs, cluster circles and colours), not screenshots:
// they stay sharp, and they can't go out of date when the colours change.
// They are decoration: the text says the same (aria-hidden).

// A tiny map: land, a lake and some bush, like the OpenStreetMap background
function MiniMap({ children }: { children?: ReactNode }) {
  return (
    <div className="demo demo--map" aria-hidden="true">
      <svg className="demo__ground" viewBox="0 0 160 100" preserveAspectRatio="none">
        <rect width="160" height="100" fill="#f2efe9" />
        <path d="M0 62c18-6 30 4 46-2s20-20 40-16 24 18 44 12 22-4 30-2v46H0z" fill="#c8e6b0" />
        <path d="M112 0h48v34c-10 6-22 4-30-4s-14-18-18-30z" fill="#aad3df" />
        <path d="M0 30c30 4 60-6 90 4s50 2 70-4" stroke="#fff" strokeWidth="3" fill="none" />
        <path d="M0 30c30 4 60-6 90 4s50 2 70-4" stroke="#f7d7a0" strokeWidth="1.5" fill="none" />
      </svg>
      {children}
    </div>
  );
}

// Something placed on the mini map, by its centre (in % of the picture)
function At({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return (
    <span className="demo__at" style={{ left: `${x}%`, top: `${y}%` }}>
      {children}
    </span>
  );
}

function Cluster({ count, size }: { count: number; size: number }) {
  return (
    <span
      className="demo__cluster"
      style={{ width: size, height: size, background: MARKER_COLORS.item }}
    >
      {count}
    </span>
  );
}

// The mouse pointer, so the picture says "click" or "hover"
function Pointer() {
  return (
    <svg className="demo__pointer" viewBox="0 0 16 22" width="14" height="19">
      <path d="M1 1v16l4.2-4 3 7 3-1.3-3-6.8H14z" fill="#202124" stroke="#fff" strokeWidth="1.3" />
    </svg>
  );
}

// A track's line on the mini map: solid (selected) or dashed (hover preview)
function TrackLine({ dashed }: { dashed?: boolean }) {
  const d = "M20 78c14-10 22-30 40-34s26 10 42 2 18-24 34-26";
  return (
    <svg className="demo__line" viewBox="0 0 160 100" preserveAspectRatio="none">
      <path d={d} stroke="#fff" strokeWidth={dashed ? 5 : 7} fill="none" strokeLinecap="round" />
      <path
        d={d}
        stroke={SELECTED_COLOR}
        strokeWidth={dashed ? 3 : 4}
        strokeDasharray={dashed ? "6 7" : undefined}
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SearchDemo() {
  return (
    <div className="demo demo--plain" aria-hidden="true">
      <div className="demo__search">
        <span>Tongari</span>
        <span className="demo__caret" />
      </div>
      <ul className="demo__suggestions">
        <li>
          <Icon name="track" size={13} />
          <span className="demo__name">Tongariro Alpine Crossing</span>
        </li>
        <li>
          <Icon name="area" size={13} />
          <span className="demo__name">Tongariro National Park</span>
        </li>
      </ul>
    </div>
  );
}

function MoveDemo() {
  return (
    <MiniMap>
      <At x={30} y={40}>
        <Cluster count={12} size={26} />
      </At>
      <At x={66} y={66}>
        <Cluster count={5} size={22} />
      </At>
      <At x={46} y={70}>
        <MarkerIcon name="hut" kind="item" size={18} />
      </At>
      <At x={80} y={44}>
        <GradeIcon grade="Easy" size={16} className="demo__grade" />
      </At>
      <span className="demo__move">⟵ drag ⟶</span>
    </MiniMap>
  );
}

function OpenDemo() {
  return (
    <MiniMap>
      <TrackLine />
      <At x={62} y={46}>
        <span className="demo__selected">
          <GradeIcon grade="Intermediate" size={18} />
        </span>
      </At>
      <At x={68} y={58}>
        <Pointer />
      </At>
    </MiniMap>
  );
}

function HoverDemo() {
  return (
    <MiniMap>
      <TrackLine dashed />
      <At x={62} y={46}>
        <GradeIcon grade="Advanced" size={18} className="demo__grade" />
      </At>
      <At x={62} y={22}>
        <span className="demo__tooltip">Mueller Hut Route</span>
      </At>
      <At x={68} y={58}>
        <Pointer />
      </At>
    </MiniMap>
  );
}

const MAP_BUTTONS: { label: string; content: ReactNode }[] = [
  { label: "3D view", content: <b>3D</b> },
  {
    label: "All of NZ",
    content: (
      <svg viewBox="0 0 24 24" width="11" height="11">
        <path
          d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    label: "My location",
    content: (
      <svg viewBox="0 0 24 24" width="11" height="11">
        <circle cx="12" cy="12" r="6.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
        <circle cx="12" cy="12" r="2.5" fill="currentColor" />
      </svg>
    ),
  },
  {
    label: "Map background",
    content: (
      <svg viewBox="0 0 24 24" width="11" height="11">
        <path
          d="M12 4 3 9l9 5 9-5zM3 14l9 5 9-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  { label: "Zoom in / out", content: <b>+</b> },
];

function ButtonsDemo() {
  return (
    <div className="demo demo--plain demo--buttons" aria-hidden="true">
      {MAP_BUTTONS.map((button) => (
        <span key={button.label} className="demo__button-row">
          <span className="demo__button">{button.content}</span>
          {button.label}
        </span>
      ))}
    </div>
  );
}

const ACTIONS: { icon: IconName; label: string; on?: boolean }[] = [
  { icon: "comment", label: "Comment" },
  { icon: "like", label: "Like", on: true },
  { icon: "save", label: "Save" },
  { icon: "completed", label: "Done" },
];

function SignInDemo() {
  return (
    <div className="demo demo--plain demo--actions" aria-hidden="true">
      {ACTIONS.map((action) => (
        <span
          key={action.icon}
          className={`demo__action${action.on ? " demo__action--on" : ""}`}
        >
          <Icon name={action.icon} size={20} strokeWidth={1.5} />
          {action.label}
        </span>
      ))}
    </div>
  );
}

// A hill in 3D: sky, a snowy peak, bush, a track and a nearby pin
function ThreeDDemo() {
  return (
    <div className="demo" aria-hidden="true">
      <svg className="demo__ground" viewBox="0 0 160 100" preserveAspectRatio="none">
        <defs>
          <linearGradient id="demo-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#cfe3f3" />
            <stop offset="1" stopColor="#eef5fb" />
          </linearGradient>
        </defs>
        <rect width="160" height="100" fill="url(#demo-sky)" />
        <path d="M0 70 30 44l14 10 26-34 22 26 14-8 30 30 24-8v40H0z" fill="#8a8f7a" />
        <path d="M58 32 70 20l10 12-6-2-4 4-5-4z" fill="#fff" />
        <path d="M0 84c30-8 50-4 80-10s50-2 80-8v34H0z" fill="#5f7a45" />
        <path
          d="M18 86c18-6 30-12 44-22s18-26 30-30"
          stroke={SELECTED_COLOR}
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
      </svg>
      <At x={80} y={50}>
        <svg viewBox="0 0 28 36" width="18" height="23" className="demo__pin">
          <path
            d="M14 1C6.8 1 1 6.6 1 13.6 1 23 14 35 14 35s13-12 13-21.4C27 6.6 21.2 1 14 1z"
            fill={MARKER_COLORS.item}
            stroke="#fff"
            strokeWidth="2"
          />
        </svg>
      </At>
    </div>
  );
}

type Step = { title: string; picture: ReactNode; text: ReactNode };

// The steps, in the order a first-time visitor meets them. A new step is
// one more entry here.
const STEPS: Step[] = [
  {
    title: "Search",
    picture: <SearchDemo />,
    text: (
      <>
        Type a track, hut, campsite or place, and pick a suggestion. Use{" "}
        <strong>Filters</strong> for grade, time and length.
      </>
    ),
  },
  {
    title: "Move the map, the list follows",
    picture: <MoveDemo />,
    text: (
      <>
        The list shows what you can see, nearest to the middle first. A numbered circle is a
        group: click it to zoom in.
      </>
    ),
  },
  {
    title: "Click to open",
    picture: <OpenDemo />,
    text: (
      <>
        Click a marker or a card: the map shows the track, and its page opens with photos,
        time, grade and a link to DOC. Click the map to go back.
      </>
    ),
  },
  {
    title: "Hover to preview",
    picture: <HoverDemo />,
    text: (
      <>
        Rest the mouse on a track to see its name and its route as a dashed line, without
        opening it.
      </>
    ),
  },
  {
    title: "Map buttons",
    picture: <ButtonsDemo />,
    text: (
      <>
        On the right of the map. Zoom in close to also see toilets, parking, viewpoints and
        peaks.
      </>
    ),
  },
  {
    title: "Look at the terrain in 3D",
    picture: <ThreeDDemo />,
    text: (
      <>
        <strong>3D</strong> tilts the map over the real hills. Pins show what is nearby: click
        one to open it. <strong>2D</strong> takes you back.
      </>
    ),
  },
  {
    title: "Sign in with Google",
    picture: <SignInDemo />,
    text: (
      <>
        Like and comment on walks, save them for later, and mark the ones you have done. Your
        lists are in the account menu (top right).
      </>
    ),
  },
];

export default function HowToUse() {
  return (
    <div className="help-topic">
      <ol className="howto">
        {STEPS.map((step, index) => (
          <li key={step.title} className="howto__step">
            {step.picture}
            <div>
              <h3>
                <span className="howto__number" aria-hidden="true">
                  {index + 1}
                </span>
                {step.title}
              </h3>
              <p>{step.text}</p>
            </div>
          </li>
        ))}
      </ol>

      <p className="help-topic__note">
        Before you go, always check the DOC page for alerts and track closures, and the
        weather forecast.
      </p>
    </div>
  );
}
