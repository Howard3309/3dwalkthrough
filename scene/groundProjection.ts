import * as T from "three";
import { paper } from "@/data/stilt";
import { cssPlane, loadedArt, referencePlane, viewPlane } from "./angled";

// The 45° Ground render and its 31 SVG targets have ONE parent transform.
// Keep their registration even across the azimuth wrap and after zooming.
let cache: { w: number; h: number; frame: T.Matrix3; dx: number; dy: number } | undefined;
export function groundFrame(w: number, h: number) {
  if (cache && cache.w === w && cache.h === h) return cache;
  const directory = w > 1030 && h > 680;
  const width = Math.min(w * (directory ? 0.66 : w > 800 ? 0.8 : 1.018), h * 1.14);
  const height = (width * 2982) / 4096;
  const frame = referencePlane(w, h, "ground", 0.9)
    .invert()
    .multiply(
      new T.Matrix3().set(
        width / paper[2],
        0,
        (w - width) / 2,
        0,
        height / paper[3],
        (h - height) / 2,
        0,
        0,
        1,
      ),
    );
  cache = { w, h, frame, dx: directory ? -0.045 * w : 0, dy: -0.025 * h };
  return cache;
}
export function positionGround(camera: T.Camera, w: number, h: number, alpha: number, base: number) {
  const surface = document.getElementById("ground-projection");
  if (!surface) return;
  const img = loadedArt("ground");
  surface.style.visibility = img && alpha > 0.01 ? "visible" : "hidden";
  if (!img) return;
  const { frame, dx, dy } = groundFrame(w, h);
  const plane = viewPlane(camera, w, h, base + 0.9).multiply(frame);
  surface.style.transform = "translate(" + dx + "px," + dy + "px) " + cssPlane(plane);
  surface.style.opacity = String(alpha);
  img.style.opacity = "1";
}
