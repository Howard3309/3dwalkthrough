import { floorplates } from "./floorplates";
import { halfX, halfZ } from "./project";
import { terraceSpots, terraceViews } from "./terrace";
export type SpatialZone = {
  id: string;
  title: string;
  index: number;
  polygon: [number, number][];
  height: number;
  anchor?: [number, number];
};
const rect = (x: number, z: number, X: number, Z: number): [number, number][] => [
  [x, z],
  [X, z],
  [X, Z],
  [x, Z],
];
// Surveyed from the supplied Blender wall bounds in local east/north metres.
// Convert to the existing site's +X west, +Z north convention.
function survey(flat: "A2" | "A3" | "A4") {
  const f = floorplates[flat];
  return (
    id: string,
    title: string,
    index: number,
    e: number,
    s: number,
    E: number,
    N: number,
  ): SpatialZone => ({
    id: flat.toLowerCase() + "-" + id,
    title,
    index,
    polygon: rect(e, s, E, N).map(([x, z]) => [f.x - x, f.z + z]),
    height: 0.035,
  });
}
const a2 = survey("A2"),
  a3 = survey("A3"),
  a4 = survey("A4");
// Several existing photographs cover two spaces. Keep their pick areas separate.
export const a2Zones: SpatialZone[] = [
  a2("drawing", "Drawing room", 0, 3.233, -1.408, 7.422, 2.252),
  a2("living", "Family living", 0, -5.443, -1.408, 0.572, 2.252),
  a2("dining", "Dining", 1, -0.759, -5.946, 3.233, -1.527),
  a2("kitchen", "Kitchen", 1, 3.353, -5.946, 7.422, -3.165),
  a2("master", "Master bedroom", 2, -5.443, -8.343, -0.879, -3.617),
  a2("dressing", "Master dressing", 2, -2.892, -3.506, -0.879, -1.527),
  a2("bath", "Master bathroom", 3, -5.443, -3.506, -3.003, -1.527),
  a2("child", "Children’s bedroom", 4, -3.506, 2.363, 0.461, 6.364),
  a2("guest", "Guest bedroom", 5, 3.771, 2.363, 7.422, 6.364),
  a2("puja", "Puja", 6, 3.353, -3.045, 4.871, -1.527),
  a2("outdoor", "Dining balcony", 7, -0.759, -8.573, 2.354, -6.168),
];
export const a4Zones: SpatialZone[] = [
  a4("drawing", "Drawing room", 0, -7.426, 0.793, -3.041, 4.146),
  a4("living", "Family living", 0, -3.041, -4.726, 0.465, 0.793),
  a4("dining", "Dining", 1, 0.465, 0.793, 5.447, 4.146),
  a4("kitchen", "Kitchen", 1, 2.214, -2.824, 5.447, 0.682),
  a4("master", "Master bedroom", 2, -7.426, -6.244, -3.161, -1.561),
  a4("dressing", "Master dressing", 2, -5.182, -1.45, -3.161, 0.682),
  a4("bath", "Master bathroom", 3, -7.426, -1.45, -5.293, 0.682),
  a4("child", "Children’s bedroom", 4, -5.481, 4.265, -1.139, 8.224),
  a4("guest", "Guest bedroom", 5, 1.258, 4.265, 5.447, 8.224),
  a4("puja", "Puja", 6, 0.576, -0.819, 2.103, 0.682),
  a4("outdoor", "Outdoor living", 7, -3.041, -8.454, 0.465, -4.956),
];
export const a3Zones: SpatialZone[] = [
  a3("drawing", "Drawing room", 0, -7.426, -1.258, -3.041, 2.623),
  a3("living", "Family living", 1, -1.028, -1.258, 5.447, 2.623),
  a3("kitchen", "Kitchen", 2, 2.22, -5.549, 5.447, -2.93),
  a3("diningfromkitchen", "Dining from kitchen", 9, 0.576, -5.549, 2.22, -2.93),
  a3("master", "Master bedroom", 3, -7.426, -8.979, -3.161, -3.698),
  a3("bath", "Master bathroom", 4, -7.426, -3.579, -5.293, -1.369),
  a3("child", "Children’s bedroom", 5, -5.481, 2.734, -1.139, 6.999),
  a3("guest", "Guest bedroom", 6, 1.258, 2.734, 5.447, 6.999),
  a3("north", "North balcony", 7, -7.656, 7.23, 7.656, 9.209),
  a3("dining", "Dining", 8, -3.041, -6.846, 0.465, -1.369),
  a3("outdoor", "Outdoor living", 8, -3.041, -9.209, 0.465, -7.076),
  a3("east", "Long balcony", 10, 5.677, -9.209, 7.656, 7.23),
];
export function roomZones(id: import("./floorplates").FlatId | null): SpatialZone[] {
  return id === "A2" ? a2Zones : id === "A3" ? a3Zones : id === "A4" ? a4Zones : [];
}
function roofPoint(x: number, y: number): [number, number] {
  return [(halfX * (1393 + 170 - 2 * x)) / (1393 - 170), (halfZ * (1849 + 194 - 2 * y)) / (1849 - 194)];
}
const roofZone = (
  key: string,
  title: string,
  index: number,
  p: [number, number][],
  height = 0.46,
): SpatialZone => ({ id: "roof-" + key, title, index, polygon: p.map(([x, y]) => roofPoint(x, y)), height });
export const roofZones: SpatialZone[] = [
  roofZone("pool", "Swimming pool", 1, rect(550, 227, 1326, 562), 0.44),
  roofZone("sun", "Sun deck", 1, rect(904, 563, 1370, 808)),
  roofZone(
    "west",
    terraceViews[2].title,
    2,
    terraceSpots[1].polygon.split(" ").map((p) => p.split(",").map(Number) as [number, number]),
  ),
  roofZone("fitness", "Outdoor fitness", 3, [
    [177, 1239],
    [716, 1239],
    [716, 1350],
    [428, 1350],
    [428, 1821],
    [177, 1821],
  ]),
  roofZone("yoga", "Yoga garden", 3, rect(428, 1350, 716, 1821)),
  roofZone("dining", "Private dining", 4, rect(838, 1442, 1010, 1804)),
  roofZone("lawn", "Lawn and lounge", 4, [
    [838, 1239],
    [1370, 1239],
    [1370, 1821],
    [1010, 1821],
    [1010, 1442],
    [838, 1442],
  ]),
];
roofZones.find((z) => z.id === "roof-fitness")!.anchor = roofPoint(300, 1500);
roofZones.find((z) => z.id === "roof-lawn")!.anchor = roofPoint(1170, 1400);
export function inside(p: [number, number], poly: [number, number][]) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [x, z] = poly[i],
      [X, Z] = poly[j];
    if (z > p[1] !== Z > p[1] && p[0] < ((X - x) * (p[1] - z)) / (Z - z) + x) hit = !hit;
  }
  return hit;
}
export function centre(zone: SpatialZone): [number, number] {
  if (zone.anchor) return zone.anchor;
  const pts = zone.polygon;
  return [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
}
