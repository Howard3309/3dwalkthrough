import cameras from "./terrace-cameras.json";

// C01–C15 correspond one-to-one to the Blender camera names and original WebPs.
// The existing Full plan slot is separate from the photographic series.
const shots = [
  ["Children’s pool", "The raised shallow pool and lift lobby from the western deck"],
  ["Swimming pool", "Across the pool towards the loungers and western steps"],
  ["Sun deck", "Four teak loungers beside the pool"],
  ["Poolside café", "Round café tables looking towards the raised deck"],
  ["Glass gym", "Free weights and cardio machines alongside the yoga garden"],
  ["Gym entrance", "The glazed cross-deck and yoga lawn from the gym entrance"],
  ["Yoga garden", "Outdoor yoga mats beside the glass gym"],
  ["Fitness studio", "Cardio machines, yoga lawn and pool beyond"],
  ["Private dining", "Teak dining table alongside the party lawn"],
  ["Party lawn", "The lawn and dining terrace with the gym beyond"],
  ["Garden lounge", "Outdoor lounge and dining deck from the service counter"],
  ["Lounge deck", "Club chairs and the long table looking across the lawn"],
  ["Lift lobby", "Rooftop lift and bronze-framed doors facing the pool"],
  ["Cardio deck", "Exercise bikes and free weights inside the pavilion"],
  ["Infinity edge", "View along the pool towards the skyline"],
];
export const terraceViews = [
  {
    id: "north-up",
    title: "Terrace plan",
    alt: "Blender plan of the pool, glass gym, gardens and dining terrace",
  },
  ...cameras.map(({ id }, i) => ({ id, title: shots[i][0], alt: shots[i][1] })),
];

type XY = [number, number];
// Blender coordinates in metres. The pool's southwest corner is the file origin.
// Keep this transform paired with scripts/export-terrace.py and terrace-plan.py.
export const worldRoof = ([e, n]: XY): XY => [6.38629 - e, n + 13.0835];
export const planRoof = ([e, n]: XY): XY => [
  768 + ((e - 6.38629) * 2048) / 48,
  1024 - ((n + 12.3) * 2048) / 48,
];
export function cameraPose(index: number) {
  if (!index) return { x: 0.5, y: 0.5, lookAngleDeg: 0 };
  const { eye, forward } = cameras[index - 1];
  const [u, v] = planRoof([eye[0], eye[1]]);
  return {
    x: u / 1536,
    y: v / 2048,
    lookAngleDeg: ((Math.atan2(forward[0], forward[1]) * 180) / Math.PI + 360) % 360,
  };
}
const rect = (x: number, y: number, X: number, Y: number): XY[] => [
  [x, y],
  [X, y],
  [X, Y],
  [x, Y],
];
// Boundaries follow the actual paving, coping and roof edges in the B file.
// Anchors are inside the usable footprint even for L-shaped decks.
function area(id: string, title: string, index: number, anchor: XY, outline: XY[], z: number) {
  return {
    id: "roof-" + id,
    title,
    index,
    anchor: worldRoof(anchor),
    polygon: outline.map(worldRoof),
    height: 0.42 + z,
    plan: outline.map((p) => planRoof(p).join(",")).join(" "),
    point: planRoof(anchor),
  };
}
export const amenities = [
  area("splash", "Children’s pool", 1, [3.12, 1.52], rect(0, 0, 6.4, 3.355), 0.462),
  area(
    "pool",
    "Swimming pool",
    2,
    [11.3, 5.2],
    [
      [0, 3.355],
      [6.4, 3.355],
      [6.4, 0],
      [21.336, 0],
      [21.336, 9.144],
      [0, 9.144],
    ],
    0.005,
  ),
  area("sun", "Sun deck", 3, [16, -3.86], rect(9.87, -6.938, 22.071, -0.305), 0.152),
  area(
    "cafe",
    "Poolside café",
    4,
    [-7.14, -4.8],
    [
      [-10.235, -6.938],
      [2.146, -6.938],
      [2.146, -2.363],
      [-4.861, -2.363],
      [-4.861, 1.794],
      [-10.235, 1.794],
    ],
    0,
  ),
  area(
    "fitness",
    "Glass gym",
    5,
    [-6.46, -28],
    [
      [-9.47, -34.669],
      [-3.376, -34.669],
      [-3.376, -22.021],
      [4.619, -22.021],
      [4.619, -18.973],
      [-9.47, -18.973],
    ],
    0.152,
  ),
  area("yoga", "Yoga garden", 7, [0.7, -28.65], rect(-3.376, -34.669, 4.619, -22.021), 0.012),
  area("dining", "Private dining", 9, [10.52, -27.1], rect(8.124, -30.05, 12.7, -24.554), 0.152),
  area(
    "lawn",
    "Party lawn",
    10,
    [17.7, -25.1],
    [
      [8.124, -18.973],
      [22.21, -18.973],
      [22.21, -34.669],
      [12.7, -34.669],
      [12.7, -24.554],
      [8.124, -24.554],
    ],
    0,
  ),
  area("lounge", "Lounge deck", 12, [10.44, -32.6], rect(8.124, -34.669, 12.7, -30.05), 0.152),
  area(
    "lobby",
    "Lift lobby",
    13,
    [7.62, -12.4],
    [
      [4.619, -6.938],
      [10.332, -6.938],
      [10.332, -10.216],
      [13.914, -10.216],
      [13.914, -13.721],
      [11.399, -13.721],
      [11.399, -18.973],
      [4.619, -18.973],
    ],
    3.545,
  ),
  area(
    "west",
    "Raised pool deck",
    1,
    [-2.3, 5.9],
    [
      [-4.635, 9.754],
      [-0.302, 9.754],
      [-0.302, -0.305],
      [0.318, -0.305],
      [0.318, -2.133],
      [-4.635, -2.133],
    ],
    0.914,
  ),
];
export const terraceSpots = amenities.map(({ id, title, index, point: [x, y], plan }, i) => ({
  id,
  title,
  index,
  x,
  y,
  polygon: plan,
  pin: i + 1,
}));
