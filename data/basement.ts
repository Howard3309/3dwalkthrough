import media from "./flats/basement.generated.json";
import survey from "./parking-survey.json";
import type { Plan } from "./flats/media";
import type { Point } from "./common";
export const basementPlan: Plan | null = media.plan;
export const printedParking = 38;
export type Box = [number, number, number, number];
// Keep the illustration unit used by the software car library. Locate every
// feature from the same CAD coordinates as the live GLBs, including both stairs.
export const pixel = 5.49 / 122;
export const basementXZ = ([x, y]: Point): Point => [(503 - x) * pixel, (861 - y) * pixel];
const point = ([x, y]: number[]): Point => [
  503 + ((x - survey.origin[0]) * survey.scale) / pixel,
  861 + ((y - survey.origin[1]) * survey.scale) / pixel,
];
const span = ([x, y, X, Y]: number[]): Box => [...point([x, y]), ...point([X, Y])];
export const outline = survey.outline.map(point);
export const ramp = span(survey.core.rampClear[0]);
export const lifts = survey.lifts.map(span);
export const stairs = survey.stairs.map(span);
export const flights = survey.core.flights.map(span);
export const landings = survey.core.landings.map(span);
export const doors = survey.core.doors.map(span);
export const cabs = survey.core.cabs.map(span);
export const bays = survey.bays.map(span);
export const fronts = survey.fronts;
export const columns = survey.columns.map(span);
export const unmarked = survey.unmarked.map(span);
export const coreWalls = [
  [238.551, 365.331, 240.733, 407.753],
  [238.551, 419.469, 240.733, 478.622],
  [238.551, 365.331, 269.984, 367.513],
  [238.551, 478.622, 310.224, 480.805],
  [301.456, 430.419, 303.639, 457.411],
  [291.195, 388.724, 293.378, 396.764],
  [238.551, 534.368, 240.733, 538.044],
  [238.551, 534.368, 272.205, 536.55],
  [238.551, 546.81, 240.733, 594.862],
  [269.984, 536.55, 272.205, 592.68],
  [240.733, 592.68, 269.984, 594.862],
  [395.796, 209.77, 398.017, 399.942],
  [287.558, 396.764, 327.76, 398.947],
  [325.577, 398.947, 327.76, 428.198],
  [287.558, 428.198, 327.76, 430.419],
  [387.028, 397.76, 395.796, 399.942],
].map(span);
export const rampWalls = [
  [330.019, 209.77, 332.201, 399.942],
  [384.846, 209.77, 387.028, 399.942],
].map(span);
