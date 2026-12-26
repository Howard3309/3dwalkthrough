import { cardGutter } from "@/lib/photoView";
import * as T from "three";
import { type FlatId, flatIds, floorplates } from "@/data/flats";
import { levelBase } from "@/architecture/selection";
import { selectionPose } from "./viewpoints";

export function loadedArt(id: FlatId | "ground") {
  const picture = document.getElementById("angle-" + id);
  const image = picture?.querySelector("img");
  return image?.dataset.decoded === "true" && image.naturalWidth > 0 ? picture : null;
}

// Traced left and right X coordinates of the back and front edges, then
// their two Y coordinates, in the 1402 × 1122 mask coordinate system.
export const edges = {
  A1: [153, 1196, 103, 1269, 98, 1079],
  A2: [140, 1260, 94, 1318, 71, 1112],
  A3: [180, 1222, 143, 1308, 56, 1108],
  A4: [162, 1203, 109, 1295, 67, 1079],
};
const clip = new T.Matrix4();
// (world X, world Z, 1) at elevation y -> homogeneous viewport pixels.
export function viewPlane(camera: T.Camera, w: number, h: number, y: number) {
  const v = clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).elements;
  const x = v[4] * y + v[12],
    t = v[5] * y + v[13],
    d = v[7] * y + v[15];
  return new T.Matrix3().set(
    ((v[0] + v[3]) * w) / 2,
    ((v[8] + v[11]) * w) / 2,
    ((x + d) * w) / 2,
    ((v[3] - v[1]) * h) / 2,
    ((v[11] - v[9]) * h) / 2,
    ((d - t) * h) / 2,
    v[3],
    v[11],
    d,
  );
}

export function referencePlane(w: number, h: number, level: 1 | "ground", y: number) {
  const pose = selectionPose(level, w / h, 0);
  const ref = new T.PerspectiveCamera(
    T.MathUtils.radToDeg(2 * Math.atan(Math.max(0.285, (0.239 * h) / w))),
    w / h,
    0.3,
    650,
  );
  const target = new T.Vector3(0, pose.y - levelBase(level), 0);
  ref.position.setFromSphericalCoords(pose.r, pose.p, pose.a).add(target);
  ref.lookAt(target);
  ref.updateMatrixWorld();
  return viewPlane(ref, w, h, y);
}

export function mapPoint(m: T.Matrix3, x: number, y: number) {
  const p = new T.Vector3(x, y, 1).applyMatrix3(m);
  return p.multiplyScalar(1 / p.z);
}

export function cssPlane(m: T.Matrix3) {
  const [a, b, c, d, e, f, g, h, i] = m.elements;
  // Normalise using positive magnitude. Negative w places a point behind the eye.
  const k = 1 / Math.max(1e-6, Math.abs(i));
  return (
    "matrix3d(" +
    [a * k, b * k, 0, c * k, d * k, e * k, 0, f * k, 0, 0, 1, 0, g * k, h * k, 0, i * k].join(",") +
    ")"
  );
}

export const artHeight = 0.04;
// Remove each render's baked-in convergence before applying the shared camera.
// The numerator for depth is scaled by the bottom span so both rows of corners
// land on the real footprint, independent of the viewport and camera heading.
const frames = new Map<FlatId, T.Matrix3>();
export function imagePlane(id: FlatId, _aspect?: number) {
  const cached = frames.get(id);
  if (cached) return cached;
  const { x, z, width, depth } = floorplates[id];
  const [a, b, c, d, top, bottom] = edges[id];
  const h = bottom - top,
    left = (c - a) / h,
    span = (d - c - b + a) / h;
  const unit = new T.Matrix3().set(
    1,
    -left,
    left * top - a,
    0,
    (d - c) / h,
    (-top * (d - c)) / h,
    0,
    span,
    b - a - span * top,
  );
  const frame = new T.Matrix3()
    .set(-width, 0, x + width / 2, 0, -depth, z + depth / 2, 0, 0, 1)
    .multiply(unit);
  frames.set(id, frame);
  return frame;
}
export function liftedPhoto(rest: T.Matrix3, pixels: number) {
  return pixels ? new T.Matrix3().makeTranslation(0, -pixels).multiply(rest) : rest;
}
const regions = new WeakMap<HTMLElement, { rest: T.Matrix3; raised: T.Matrix3 }>();

export function positionFlat(
  camera: T.Camera,
  w: number,
  h: number,
  id: FlatId,
  y: number,
  lift: number,
  dim: number,
  opacity: number,
  active: boolean,
) {
  const node = loadedArt(id);
  if (!node) return;
  node.style.opacity = String(opacity);
  node.style.visibility = opacity > 0 ? "visible" : "hidden";
  if (!opacity) return;
  const frame = imagePlane(id, w / h);
  const rest = viewPlane(camera, w, h, y + artHeight).multiply(frame);
  const raised = liftedPhoto(rest, lift);
  node.style.transform = cssPlane(raised);
  node.style.setProperty("--exposure", String(dim));
  node.dataset.active = String(active);
  node.dataset.raised = String(lift > 0.01);
  node.dataset.lift = String(lift);
  regions.set(node, { rest: rest.clone().invert(), raised: raised.clone().invert() });
}

// Match the alpha masks in scripts/angled-assets.mjs, including step-backs,
// greenery and the thin front edge that a trapezoid misses.
const outlines: Record<FlatId, number[][]> = {
  A1: [
    [153, 98],
    [1196, 98],
    [1269, 1065],
    [1266, 1079],
    [103, 1079],
    [103, 1058],
  ],
  A2: [
    [140, 71],
    [685, 71],
    [735, 62],
    [797, 68],
    [832, 65],
    [854, 70],
    [903, 64],
    [937, 71],
    [1260, 71],
    [1318, 1097],
    [1316, 1112],
    [98, 1112],
    [94, 1082],
  ],
  A3: [
    [180, 56],
    [1222, 56],
    [1308, 1094],
    [1306, 1108],
    [145, 1106],
    [143, 1074],
  ],
  A4: [
    [162, 67],
    [1062, 67],
    [1062, 78],
    [1203, 78],
    [1295, 1060],
    [1292, 1079],
    [112, 1079],
    [109, 1056],
  ],
};
export function insidePhoto(id: FlatId, inverse: T.Matrix3, x: number, y: number) {
  const p = new T.Vector3(x, y, 1).applyMatrix3(inverse);
  if (p.z <= 0) return false;
  const u = p.x / p.z,
    v = p.y / p.z,
    ring = outlines[id];
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [x0, y0] = ring[j],
      [x1, y1] = ring[i];
    if (y0 > v !== y1 > v && u < x0 + ((v - y0) * (x1 - x0)) / (y1 - y0)) inside = !inside;
  }
  return inside;
}
export function photoHit(x: number, y: number) {
  const layer = document.querySelector<HTMLElement>(".angled-flats");
  if (layer?.dataset.overview === "true") {
    const gutter = cardGutter(innerWidth, innerHeight);
    if (x >= innerWidth - gutter.right || y >= innerHeight - gutter.bottom) return;
  }
  let retained: FlatId | undefined;
  for (const id of flatIds) {
    const node = loadedArt(id);
    if (!node || Number(node.style.opacity) < 0.01) continue;
    const m = regions.get(node);
    if (!m) continue;
    if (insidePhoto(id, m.raised, x, y)) return id;
    // Only the current lift retains its original lower edge. A departing
    // flat cannot take a hit away from a visible neighbour.
    if (node.dataset.active === "true" && insidePhoto(id, m.rest, x, y)) retained = id;
  }
  return retained;
}
