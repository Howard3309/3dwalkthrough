import * as T from "three";
import { terraceSpots } from "@/data/terrace";
import { cssPlane, mapPoint, viewPlane } from "./angled";

// 36 × 48 m orthographic camera from scripts/terrace-plan.py.
export const roofRegistration = new T.Matrix3().set(
  -48 / 2048,
  0,
  18,
  0,
  -48 / 2048,
  24 + 13.0835 - 12.3,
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
  spaceRoofPins(positions,w<960?42:36);
  for (const [i, spot] of terraceSpots.entries()) {
    const pin = document.getElementById("terrace-" + spot.pin);
    if (!pin) continue;
    const { x, y } = positions[i];
    pin.dataset.compact = String(compact);
    pin.style.transform = "translate3d(" + x + "px," + y + "px,0) translate(-50%,-50%)";
    pin.style.visibility = "visible";
  }
}

// Only move the labels when their projected circles overlap. Keep the actual
// deck footprints and the camera registration untouched throughout the orbit.
export function spaceRoofPins(points: { x: number; y: number }[],spacing=36) {
  for (let pass = 0; pass < 24; pass++) {
    let changed = false;
    for (let i = 0; i < points.length; i++)
      for (let j = i + 1; j < points.length; j++) {
        const a = points[i],
          b = points[j];
        const dx = b.x - a.x,
          dy = b.y - a.y;
        const distance = Math.hypot(dx, dy);
        if (distance >= spacing) continue;
        const move = (spacing+.5 - distance) / 2;
        const x = distance ? (move * dx) / distance : 0;
        const y = distance ? (move * dy) / distance : move;
        a.x -= x;
        a.y -= y;
        b.x += x;
        b.y += y;
        changed = true;
      }
    if (!changed) break;
  }
}
