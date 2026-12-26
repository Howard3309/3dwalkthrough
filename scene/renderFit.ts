import { cardGutter } from "@/lib/photoView";
import * as T from "three";
import { flatIds, type Level } from "@/data/flats";
import { paper } from "@/data/stilt";
import { selectionPose } from "./viewpoints";
import { imagePlane, edges, artHeight, mapPoint, viewPlane } from "./angled";
import { groundFrame } from "./groundProjection";

// A corner of the long plate can reach the controls partway through a
// rotation. Derive the optical fit from the visible outlines at the normal
// orbit radius. Dolly and pinch zoom always remain relative to this fit.
const reference = new T.PerspectiveCamera();
const centre = new T.Vector3(0, 0.65, 0);
const plot = [
  [40, 506],
  [683, 51],
  [1159, 387],
  [1159, 400],
  [561, 822],
  [413, 734],
  [162, 573],
  [40, 518],
];
export function renderFit(level: Level | null, w: number, h: number, angle: number, polar: number) {
  if (level !== "ground" && typeof level !== "number") return 1;
  const radius = selectionPose(level, w / h, angle).r;
  reference.aspect = w / h;
  reference.fov = T.MathUtils.radToDeg(2 * Math.atan(Math.max(0.285, (0.239 * h) / w)));
  reference.updateProjectionMatrix();
  reference.position.setFromSphericalCoords(radius, polar, angle).add(centre);
  reference.lookAt(centre);
  reference.updateMatrixWorld();
  const ground = level === "ground";
  const directory = ground && w > 1030 && h > 680;
  const rail = w > 800 && h > 584;
  const x0 = directory ? w * 0.455 : w / 2;
  const y0 = ground ? h * 0.475 : h / 2;
  const left = rail ? Math.min(168, 0.16 * w) : w * 0.035;
  const gutter = cardGutter(w, h);
  const right = directory
    ? w - Math.min(302, 0.25 * w)
    : w - (ground ? (rail ? 90 : w * 0.035) : Math.max(gutter.right + 6, w * 0.035));
  const bottom =
    h - Math.max(ground ? 0 : gutter.bottom + 6, Math.min(0.21 * h, h <= 480 ? 64 : rail ? 96 : 136));
  const top = Math.min(h * 0.12, 85);
  const plane = viewPlane(reference, w, h, ground ? 0.9 : artHeight);
  let fit = 1;
  function include(m: T.Matrix3, x: number, y: number) {
    const pos = mapPoint(m, x, y);
    const dx = pos.x - w / 2,
      dy = pos.y - h / 2;
    if (dx !== 0) fit = Math.min(fit, ((dx > 0 ? right : left) - x0) / dx);
    if (dy !== 0) fit = Math.min(fit, ((dy > 0 ? bottom : top) - y0) / dy);
  }
  if (ground) {
    const m = plane.multiply(groundFrame(w, h).frame);
    for (const [x, y] of plot) include(m, (x * paper[2]) / 1200, (y * paper[3]) / 874);
  } else
    for (const id of flatIds) {
      const [a, b, c, d, e, g] = edges[id];
      const m = plane.clone().multiply(imagePlane(id, w / h));
      include(m, a, e);
      include(m, b, e);
      include(m, c, g);
      include(m, d, g);
    }
  return T.MathUtils.clamp(fit, 0.45, 1);
}
