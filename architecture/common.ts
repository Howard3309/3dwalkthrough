import * as T from "three";
import { Batch, ShapeLibrary } from "./geometry";
import type { Surfaces } from "./materials";
import { groundXZ, metresPerUnit as scale, type Point } from "@/data/common";
import { stilt, slabBottom, ft } from "@/data/project";
import {
  coreWalls,
  rampWalls,
  flights,
  landings,
  unmarked,
  basementXZ,
  pixel,
  outline,
  stairs,
  lifts,
  ramp,
  bays,
  columns,
  type Box,
} from "@/data/basement";
import { isolateLevel } from "./selection";
import type { Basement } from "@/data/levels";

import { core, piers, lines, strip, solids, tableCentres, type Span } from "@/data/stilt";

// Coordinates are shared with scripts/ground-sheet.mjs. The only vertical datums
// on the common drawing are the driveway and the raised entrance platform.
export function buildGround(shapes: ShapeLibrary, m: Surfaces) {
  const root = new T.Group();
  root.name = "Ground";
  const b = new Batch(shapes, root),
    deck = ft(1),
    ceiling = stilt + slabBottom;
  const stone = 0xe4d9ca,
    black = 0x393531,
    bronze = 0x9e7854;
  function part(
    name: string,
    mat: T.Material,
    [x, y, r, d]: Span,
    lo: number,
    hi: number,
    tint = 0xffffff,
    cast = false,
  ) {
    if (r <= x || d <= y || hi <= lo) throw new Error("Invalid stilt component " + name);
    const [u, v] = groundXZ([(x + r) / 2, (y + d) / 2]);
    b.add(
      name,
      shapes.box,
      mat,
      [u, (lo + hi) / 2, v],
      [(r - x) * scale, hi - lo, (d - y) * scale],
      0,
      tint,
      cast,
    );
  }
  const floor = (s: Span, t = stone, mat: T.Material = m.chalk) => part("Common floors", mat, s, 0, deck, t);
  // Lobby and hall. The waiting group has no perimeter partition.
  floor([7.3, 105, 296, 244], 0xaca095);
  floor([7.3, 244, 296, 414], black);
  floor([296, 105, 546, 414], black);
  floor([440, 414, 546, 597], black);
  floor([546, 63, 751, 210], 0xc5b9a6);
  floor([546, 210, 751, 347], black);
  floor([546, 347, 751, 597]);
  floor([7.3, 414, 440, 597], 0xf5d2aa, m.wood);
  floor([440, 597, 619, 703], black);
  floor([440, 703, 738, 814], black);
  floor([440, 814, 654, 983], black);
  floor([406, 686, 440, 798]);
  floor([7.3, 983, 440, 1467.7]);
  floor([440, 983, 546, 1173], black);
  floor([440, 1173, 546, 1467.7]);
  floor([546, 983, 979, 1467.7]);
  // Open courtyards are at grade. No slab, canopy or extra rooms over the grass.
  for (const box of [
    [7.3, 597, 440, 686],
    [7.3, 686, 406, 798],
    [7.3, 798, 440, 983],
    [619, 597, 979, 703],
    [738, 703, 979, 814],
    [654, 814, 979, 983],
  ] as Span[])
    part("Tot-lots", m.lawn, box, -0.04, 0.018, 0xb6ca92);
  part("Entrance landing", m.chalk, [293, 74.8, 408, 108], 0, deck, stone);
  part("Entrance tread", m.chalk, [293, 64.9, 408, 74.8], 0, deck / 2, 0xcdb99b);
  for (const x of [280, 405]) {
    part("Planter", m.chalk, [x, 63, x + 16, 105], 0, 0.46, bronze);
    part("Hedge", m.hedge, [x + 1, 63, x + 15, 104], 0.46, 1.01, 0x637942);
  }
  // The plan has no door or glazing head schedule. Glazing, hinges and
  // transoms are presentation details confined to the traced openings.
  for (const run of lines) {
    for (const s of solids(run)) part("Ground walls", m.chalk, strip(run, s), 0, ceiling, 0xf0e8dd, true);
    for (const [a, c] of run.glass) {
      part("Ground glazing", m.glass, strip(run, [a, c], 2), deck, ceiling, 0xc7e1e2, true);
      for (const t of [a, c])
        part("Bronze reveals", m.metal, strip(run, [t - 1.4, t + 1.4], 4), deck, ceiling, 0xefd3ad, true);
      for (let i = a + 39; i < c - 10; i += 39)
        part("Bronze reveals", m.metal, strip(run, [i - 0.8, i + 0.8], 3), deck, ceiling, 0xe0b48b, true);
      for (const h of [deck, ceiling - 0.12])
        part("Bronze reveals", m.metal, strip(run, [a, c], 4), h, h + 0.12, 0xffcc92, true);
    }
    for (const [a, c] of run.doors) {
      const isLift =
        (run.axis === "V" && a === core.doors[0][1]) || (run.axis === "H" && a === core.doors[1][0]);
      const double = c - a >= 36;
      const head = deck + 2.4;
      part("Ground walls", m.chalk, strip(run, [a, c]), head, ceiling, 0xf0e8dd, true);
      for (const t of [a, c, ...(double ? [(a + c) / 2] : [])])
        part("Bronze reveals", m.metal, strip(run, [t - 0.8, t + 0.8], 4), deck, head, 0xe0b88b, true);
      part(
        "Ground doors",
        isLift ? m.metal : double ? m.glass : m.wood,
        strip(run, [a, c], 1.4),
        deck,
        head,
        isLift ? 0xeee4d4 : 0xe7cdb4,
        true,
      );
      if (!isLift)
        part(
          "Bronze reveals",
          m.metal,
          strip(run, [c - 4, c - 3], 4),
          deck + 0.84,
          deck + 1.28,
          0xffdcac,
          true,
        );
    }
  }
  for (const box of piers) part("Ground walls", m.chalk, box, 0, ceiling, 0xe6ddd3, true);
  // The ramp connects to the same shaft on the basement drawing. A gradient
  // cannot be derived from these two horizontal sheets, so show the approach.
  const [l, t, r, d] = core.rampClear[0];
  const centre = (l + r) / 2;
  part("Ramp approaches", m.asphalt, [l, t, r, d], -0.02, 0.026, 0xcccccc);
  for (let i = 70; i < 596; i += 32) part("Lane paint", m.markings, [843.5, i, 846.5, i + 14], 0.026, 0.031);
  for (const [x, y, k] of [
    [(l + centre) / 2, 162, 1],
    [(r + centre) / 2, 385, -1],
  ]) {
    part(
      "Lane paint",
      m.markings,
      [x - 1.5, Math.min(y, y + 53 * k), x + 1.5, Math.max(y, y + 53 * k)],
      0.026,
      0.033,
    );
    for (let j = 0; j < 16; j++)
      part(
        "Lane paint",
        m.markings,
        [x - j * 0.62, y + k * j, x + j * 0.62 + 1, y + k * j + 1.05],
        0.027,
        0.034,
      );
  }
  // Stair runs stop at the printed landings. Heights are indicative only.
  part("Stage and core", m.chalk, [336, 1117, 438, 1323], deck, deck + 0.3, stone);
  for (let i = 0; i < 2; i++) {
    part("Stage and core", m.chalk, core.cabs[i] as Span, deck, deck + 0.014, bronze);
    for (let s = 0; s < 2; s++) {
      const [x, y, X, Y] = core.flights[2 * i + s];
      const dx = i === 0 ? (X - x) / 8 : 0,
        dy = i === 1 ? (Y - y) / 8 : 0;
      for (let j = 0; j < 8; j++) {
        const h = deck + 0.04 + 0.105 * (s === 0 ? j : 15 - j);
        part(
          "Stairs",
          m.chalk,
          [x + dx * j, y + dy * j, X - dx * (7 - j), Y - dy * (7 - j)],
          deck,
          h,
          0xe3d3be,
        );
      }
    }
    part("Stairs", m.chalk, core.landings[i] as Span, deck, deck + 0.88, stone);
    part("Stairs", m.metal, core.spines[i] as Span, deck, deck + 1.64, bronze);
  }
  // Furniture symbols. One cylinder packet for round tops, legs and chairs.
  function circle(x: number, y: number, d: number, lo: number, h: number, tint: number) {
    const [u, v] = groundXZ([x, y]);
    b.add(
      "Round furniture",
      shapes.column,
      m.chalk,
      [u, deck + lo + h / 2, v],
      [d * scale, h, d * scale],
      0,
      tint,
      false,
    );
  }
  for (const [x, y] of tableCentres) {
    circle(x, y, 15, 0, 0.73, bronze);
    circle(x, y, 50, 0.73, 0.06, 0xfff5e8);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      circle(x + 35 * Math.cos(a), y + 35 * Math.sin(a), 15, 0, 0.48, 0xe4d3be);
      circle(x + 39 * Math.cos(a), y + 39 * Math.sin(a), 11, 0.48, 0.47, 0xf2e5d5);
    }
  }
  const item = (s: Span, h: number, t = stone) => part("Furniture", m.chalk, s, deck, deck + h, t);
  for (const s of [
    [15, 115, 35, 237],
    [120, 115, 160, 185],
    [553, 104, 604, 125],
    [673, 80, 717, 108],
    [546, 165, 589, 185],
    [679, 260, 700, 340],
    [699, 324, 746, 341],
    [656, 350, 745, 370],
  ] as Span[])
    item(s, 0.81, bronze);
  for (const [x, y] of [
    [46, 141],
    [46, 178],
    [46, 213],
    [104, 128],
    [104, 162],
    [175, 128],
    [175, 162],
    [231, 144],
    [271, 144],
    [575, 91],
    [684, 116],
    [704, 116],
    [718, 280],
    [205, 349],
    [332, 349],
    [565, 307],
    [593, 330],
    [388, 488],
    [388, 571],
  ])
    circle(x, y, 19, 0, 0.75, 0xd8c7ae);
  item([229, 379, 307, 407], 0.76);
  item([244, 333, 293, 360], 0.39, 0xae8870);
  item([60, 461, 110, 553], 0.84, 0x345846);
  item([174, 431, 264, 481], 0.76, 0x405f67);
  item([412, 503, 436, 562], 0.74);
  for (const x of [210, 292]) {
    circle(x, 553, 38, 0, 0.74, bronze);
    for (const i of [-1, 1]) for (const j of [-1, 1]) circle(x + i * 19, 553 + j * 19, 14, 0, 0.51, stone);
  }
  for (const [x, y] of [
    [26, 313],
    [26, 349],
    [26, 395],
    [954, 1141],
    [954, 1178],
    [954, 1312],
  ])
    circle(x, y, 15, 0, 0.48, 0xffffff);
  for (const s of [
    [101, 279, 117, 327],
    [101, 334, 117, 382],
    [954, 1202, 971, 1283],
    [784, 1440, 971, 1460],
    [951, 1353, 971, 1440],
  ] as Span[])
    item(s, 0.84, 0xeedfcc);
  return isolateLevel(b.finish(), "ground");
}
// There is no basement section. Display the drawn footprints on the horizontal
// cut plane at the datum. Layer bias is for depth testing only.
export function buildBasement(shapes: ShapeLibrary, m: Surfaces, id: Basement) {
  const root = new T.Group();
  root.name = id === "basement" ? "Basement_01" : "Basement_02";
  const b = new Batch(shapes, root);
  const shape = new T.Shape(
    outline.map((p) => {
      const [x, z] = basementXZ(p);
      return new T.Vector2(x, -z);
    }),
  );
  const slab = new T.Mesh(new T.ShapeGeometry(shape), m.pavers);
  slab.rotation.x = -Math.PI / 2;
  slab.name = "Parking footprint";
  root.add(slab);
  function patch(name: string, box: Box, mat: T.Material, y: number, tint = 0xffffff) {
    const [x, v, r, d] = box,
      [u, z] = basementXZ([(x + r) / 2, (v + d) / 2]);
    b.add(
      name,
      shapes.plane,
      mat,
      [u, y, z],
      [(r - x) * pixel, (d - v) * pixel, 1],
      [-Math.PI / 2, 0, 0],
      tint,
      false,
    );
  }
  // The drawn outline separates the drive aisles from the cutaway void.
  // Lines use the existing road paint with a depth bias, with no implied kerb height.
  function line([x, y]: Point, [r, d]: Point, weight: number = 1.5) {
    const [u, v] = basementXZ([(x + r) / 2, (y + d) / 2]);
    b.add(
      "Paint",
      shapes.plane,
      m.markings,
      [u, 0.028, v],
      [Math.hypot(r - x, d - y) * pixel, weight * pixel, 1],
      [-Math.PI / 2, Math.atan2(d - y, x - r), 0],
      0xffffff,
      false,
    );
  }
  for (const [i, a] of outline.entries()) line(a, outline[(i + 1) % outline.length], 4);
  for (const [x, y, r, d] of unmarked) {
    line([x, y], [x, d]);
    line([x, d], [r, d]);
    line([r, d], [r, y]);
    line([r, y], [x, y]);
  }
  for (const [x, y, k] of [
    [(3 * ramp[0] + ramp[2]) / 4, ramp[1] + 68, 1],
    [(ramp[0] + 3 * ramp[2]) / 4, ramp[3] - 94, -1],
  ]) {
    line([x, y], [x, y + k * 38], 2);
    line([x, y], [x - 7, y + k * 7], 2);
    line([x, y], [x + 7, y + k * 7], 2);
  }
  for (const box of columns) patch("Columns", box, m.clay, 0.033);
  for (const box of bays) {
    patch("Parking bays", box, m.pavers, 0.008, 0x537772);
    const [x, y, r, d] = box;
    line([x, y], [r, y]);
    line([x, d], [r, d]);
    line([x, y], [x, d]);
    line([r, y], [r, d]);
  }
  patch("Ramp", ramp, m.asphalt, 0.009);
  const mid = (ramp[0] + ramp[2]) / 2;
  for (let y = ramp[1]; y < ramp[3]; y += 32)
    patch("Ramp divider", [mid - 1, y, mid + 1, Math.min(y + 16, ramp[3])], m.chalk, 0.02);
  for (const box of lifts) patch("Lift cores", box, m.clay, 0.01);
  for (const box of stairs) patch("Stair cores", box, m.metal, 0.01);
  for (const box of landings) patch("Stair landings", box, m.chalk, 0.015);
  for (const [i, [x, y, r, d]] of flights.entries()) {
    for (let j = 0; j < 8; j++) {
      const u = x + (j * (r - x)) / 8,
        v = y + (j * (d - y)) / 8;
      patch("Step markings", i >= 2 ? [x, v, r, v + 1] : [u, y, u + 1, d], m.chalk, 0.02);
    }
  }
  for (const box of [...coreWalls, ...rampWalls]) patch("Core walls", box, m.wood, 0.025);
  return isolateLevel(b.finish(), id);
}
