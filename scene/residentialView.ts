import type { PerspectiveCamera } from "three";
import { floorplates } from "@/data/floorplates";
import { cardGutter, type PhotoView } from "@/lib/photoView";

// Measure the swept floor in model units, including the deeper A3 balcony.
const plates = Object.values(floorplates);
const halfX = Math.max(...plates.map((f) => Math.abs(f.x) + f.width / 2));
const halfZ = Math.max(...plates.map((f) => Math.abs(f.z) + f.depth / 2));

export function floorWindow(w: number, h: number, terrace = false, ground = false, parking = false) {
  if (parking) {
    const narrow = w <= 960 || h <= 640;
    const landscape = h <= 530;
    const touch = typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches;
    return {
      left: w > 800 && h > 584 && !(touch && h <= 900) ? Math.min(165, w * 0.16) : 12,
      right: w - (landscape ? 226 : narrow ? 12 : Math.min(304, Math.max(228, w * 0.2)) + 58),
      top: landscape ? 36 : w <= 800 || touch ? Math.min(168, h * 0.22) : 96,
      bottom: h - (landscape ? 84 : narrow ? 253 : touch && h <= 900 ? 166 : 112),
    };
  }
  const gutter = terrace || ground ? { right: w > 800 ? 94 : 0, bottom: 0 } : cardGutter(w, h);
  const left = w > 800 && h > 584 ? Math.min(165, w * 0.16) : 14;
  const right =
    ground && w > 1030 && h > 680 ? w - Math.min(304, Math.max(228, w * 0.2)) - 54 : w - gutter.right - 14;
  const top = h <= 480 ? 22 : gutter.bottom || w <= 800 ? Math.min(154, h * 0.22) : Math.min(108, h * 0.16);
  // The floor picker moves below the toolbar on short or touch screens.
  const compact =
    h <= 584 || (h <= 900 && typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches);
  const inset = Math.min(54, Math.max(24, h * 0.044));
  const bottom = h - (gutter.bottom ? gutter.bottom + 8 : h <= 480 ? 82 : inset + (compact ? 134 : 86));
  return { left, right, top, bottom };
}

// Reuse the scene camera so the tower, shared core, photos, labels and inverse
// hit tests all see the very same parallel projection during rotation.
export function applyFloorLens(
  camera: PerspectiveCamera,
  w: number,
  h: number,
  photo: PhotoView,
  terrace = false,
  ground = false,
  parking = false,
) {
  const { left, right, top, bottom } = floorWindow(w, h, terrace, ground, parking);
  // Interior limits measured in the stilt coordinates, allowing for the courtyard trees.
  const X = parking ? 20.4 : ground ? 15.5 : halfX,
    Z = parking ? 30.6 : ground ? 23.5 : halfZ;
  const turn = (photo.yaw * Math.PI) / 180;
  const c = Math.abs(Math.cos(turn)),
    s = Math.abs(Math.sin(turn));
  const width = 2 * (c * X + s * Z);
  // Do not enlarge the scene as the camera is lowered. Keep the selected floor
  // in frame at steep tilts and through all four quadrants.
  const height = 2 * Math.max(Math.SQRT1_2, Math.sin((photo.elevation * Math.PI) / 180)) * (s * X + c * Z);
  const scale = Math.max(1, Math.min((right - left) / width, (bottom - top) / height)) * photo.zoom;
  const x = (left + right) / 2 + photo.x,
    y = (top + bottom) / 2 + photo.y;
  camera.zoom = photo.zoom;
  camera.projectionMatrix.makeOrthographic(
    -x / scale,
    (w - x) / scale,
    y / scale,
    (y - h) / scale,
    camera.near,
    camera.far,
  );
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}
