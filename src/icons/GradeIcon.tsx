import {
  GRADE_SIGNS,
  MARKER_COLORS,
  type GradeSign,
  type TrackGradeName,
} from "./iconShapes";

type GradeIconProps = {
  grade: TrackGradeName;
  size?: number;
  title?: string; // as in Icon: leave out when the grade's name is next to it
  className?: string;
};

type Point = [x: number, y: number];

const LEG = 6.2; // hip height above the ground
const STEP = 2.6; // each foot's distance from the middle

// The height of the ground line at x
function groundY([x1, y1, x2, y2]: GradeSign["ground"], x: number) {
  return y1 + ((y2 - y1) * (x - x1)) / (x2 - x1);
}

// Works out the walker's lines for one sign. Pure: no React.
// Legs: from the hip straight to the ground under each foot, so the feet
// always stand on the slope. Upper body: drawn upright around the hip, then
// turned forward by `lean` degrees.
function walker(sign: GradeSign) {
  const fx = sign.feetX;
  const hip: Point = [fx, groundY(sign.ground, fx) - LEG];
  const front: Point = [fx + STEP, groundY(sign.ground, fx + STEP)];
  const back: Point = [fx - STEP, groundY(sign.ground, fx - STEP)];
  const knee = (foot: Point, bend: number): Point => [
    (hip[0] + foot[0]) / 2 + bend,
    (hip[1] + foot[1]) / 2,
  ];

  const angle = (sign.lean * Math.PI) / 180;
  // A point of the upper body, given upright with the hip at (0, 0)
  const body = (x: number, y: number): Point => [
    hip[0] + x * Math.cos(angle) - y * Math.sin(angle),
    hip[1] + x * Math.sin(angle) + y * Math.cos(angle),
  ];

  const shoulder = body(0.5, -4.4);
  const hand = sign.scramble
    ? body(4.2, 0.8)
    : sign.pole
      ? body(3.4, -1.6) // arm forward, holding the pole
      : body(3.2, -0.4);
  const poleX = hand[0] + 2.4;
  const poleTip: Point = [poleX, groundY(sign.ground, poleX)];

  return {
    head: body(1, -7.9),
    torso: [hip, body(0.6, -5.2)],
    frontArm: [shoulder, sign.scramble ? body(2.6, -2.6) : body(2.2, -2.4), hand],
    backArm: [shoulder, body(-1.3, -2.2)],
    frontLeg: [hip, knee(front, 0.6), front],
    backLeg: [hip, knee(back, -0.2), back],
    pack: [body(-2.9, -5.6), body(-0.2, -5.6), body(-0.2, -0.8), body(-2.9, -0.8)],
    pole: [hand, poleTip],
  };
}

const line = (points: Point[]) =>
  "M" + points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(" ");

// A track grade as a small square sign: a white walker on a green square.
// Harder grades: steeper ground, then a pack, a pole, and hands on the rock.
// The drawing tells the grade, so it works without colour; show the grade's
// name next to it where there is room.
export default function GradeIcon({
  grade,
  size = 24,
  title,
  className,
}: GradeIconProps) {
  const sign = GRADE_SIGNS[grade];
  const [x1, y1, x2, y2] = sign.ground;
  const w = walker(sign);

  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      width={size}
      height={size}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <rect width="24" height="24" rx="3.5" fill={MARKER_COLORS.item} />
      <g
        fill="none"
        stroke="#fff"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={`M${x1} ${y1} ${x2} ${y2}`} />
        {sign.pack && (
          <path d={line(w.pack) + "Z"} fill="#fff" strokeWidth={1} />
        )}
        <path d={line(w.torso)} />
        <path d={line(w.backArm)} />
        <path d={line(w.frontArm)} />
        <path d={line(w.backLeg)} />
        <path d={line(w.frontLeg)} />
        {sign.pole && <path d={line(w.pole)} strokeWidth={1.1} />}
        <circle cx={w.head[0]} cy={w.head[1]} r="1.75" fill="#fff" stroke="none" />
      </g>
    </svg>
  );
}
