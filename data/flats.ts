import { floors, mockPrice, type FlatStatus } from "./levels";
import { flatIds, quadrants } from "./floorplates";
export * from "./floorplates";
export * from "./levels";
export const statusInfo = {
  available: { label: "Available", color: "#149773", surface: "#23cea0" },
  sold: { label: "Sold", color: "#cb514b", surface: "#fa7267" },
  hold: { label: "Hold", color: "#cf8413", surface: "#ffb938" },
} as const;

// Demonstration data only. No project pricing or sales records were supplied.
const sampleStatus: FlatStatus[] = ["available", "hold", "available", "sold"];
export const inventory = floors.map((level) =>
  flatIds.map((id, index) => ({
    id,
    floor: level.number,
    type: level.type,
    area: level.areasSft[id],
    facing: quadrants[id].facing,
    status: sampleStatus[(index + level.number - 1) % sampleStatus.length],
    price: mockPrice(level.number, index),
    ...level.overrides?.[id],
    mock: true as const,
  })),
);
export type Flat = (typeof inventory)[number][number];
export function flatsForFloor(number: number): Flat[] {
  return inventory[number - 1] ?? [];
}

import A1 from "./flats/a1";
import A2 from "./flats/a2";
import A3 from "./flats/a3";
import a3New from "./flats/a3.step10.json";
import { residence } from "./flats/media";
export const newA3 = residence("A3", a3New);
export const liveFlatIds = ["A1","A2","A3","A4"] as const;
export type LiveId = typeof liveFlatIds[number];
export function hasModel(id:FlatId|null, level:Level|null):id is LiveId {
  return typeof level==="number" && !!floors[level-1] && liveFlatIds.some(key=>key===id);
}
import type { Level } from "./levels";
import A4 from "./flats/a4";
import type { FlatId } from "./floorplates";
export const residences = { A1, A2, A3, A4 };
export function atLevel(n: number, id: FlatId) {
  if (!floors[n - 1]) throw new RangeError("Invalid floor");
  return id === "A3" ? newA3 : residences[id];
}
