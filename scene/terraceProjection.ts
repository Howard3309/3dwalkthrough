import * as T from "three";
import { halfX, halfZ } from "@/data/project";
import { terraceSpots } from "@/data/terrace";
import { cssPlane, mapPoint, viewPlane } from "./angled";

// Trace the outer coping in the original image, excluding the palm overhangs.
// +X is west, +Z is north. Keep the transparent voids on both sides of the core.
export const roofRegistration = new T.Matrix3().set(
  (-2 * halfX) / (1393 - 170),
  0,
  (halfX * (1393 + 170)) / (1393 - 170),
  0,
  (-2 * halfZ) / (1849 - 194),
  (halfZ * (1849 + 194)) / (1849 - 194),
  0,
  0,
  1,
);

export function positionTerrace(camera: T.Camera, w: number, h: number, base: number) {
  const surface = document.getElementById("terrace-projection");
  if (!surface) return;
  const plane = viewPlane(camera, w, h, base).multiply(roofRegistration);
  surface.style.transform = cssPlane(plane);
  surface.style.visibility = "visible";
  // Compact near neighbours at low elevations. Offset only colliding labels,
  // leaving the underlying room polygons at their registered world coordinates.
  const positions = terraceSpots.map((s) => mapPoint(plane, s.x, s.y));
  const compact =
    w <= 950 ||
    h <= 560 ||
    positions.some((p, i) =>
      positions.slice(i + 1).some((q) => Math.abs(p.x - q.x) < 133 && Math.abs(p.y - q.y) < 40),
    );
  for (let pass = 0; pass < 4; pass++) {
    for (const [i, a] of positions.entries())
      for (const b of positions.slice(i + 1)) {
        if (Math.abs(a.x - b.x) >= 36 || Math.abs(a.y - b.y) >= 38) continue;
        const diff = (38 - Math.abs(a.y - b.y)) * 0.51 * (a.y > b.y ? 1 : -1);
        a.y += diff;
        b.y -= diff;
      }
  }
  for (const [i, spot] of terraceSpots.entries()) {
    const pin = document.getElementById("terrace-" + spot.index);
    if (!pin) continue;
    const { x, y } = positions[i];
    pin.dataset.compact = String(compact);
    pin.style.transform = "translate3d(" + x + "px," + y + "px,0) translate(-50%,-50%)";
    pin.style.visibility = "visible";
  }
}
