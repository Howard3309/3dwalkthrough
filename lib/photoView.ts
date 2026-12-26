import type { Level } from "@/data/levels";

export type PhotoView = { x: number; y: number; zoom: number; yaw: number; elevation: number };
export const homePhoto: PhotoView = { x: 0, y: 0, zoom: 1, yaw: 0, elevation: 45 };

// Heading in degrees clockwise from plan north. No azimuth stop at the seam.
export function turnPhoto(view: PhotoView, degrees: number, tilt = 0): PhotoView {
  return {
    ...view,
    // A single photo has no underside. Keep it just above the horizon.
    elevation: Math.min(85, Math.max(5, view.elevation + tilt)),
    yaw: (((view.yaw + degrees) % 360) + 360) % 360,
  };
}
export const liftPx = 18;
export const photoWidth = (zoom: number) => (zoom > 1.01 ? 4096 : 1440);
export const photoFloor = (level: Level | null) =>
  typeof level === "number" || level === "ground" || level === "terrace";

// CSS pixels from the centre of the capture. Preserve the point beneath the
// fingers as their centre moves. Leave enough of the sheet in reach to pan back.
export function changePhoto(
  current: PhotoView,
  w: number,
  h: number,
  factor = 1,
  dx = 0,
  dy = 0,
  anchorX = 0,
  anchorY = 0,
): PhotoView {
  const zoom = Math.min(3.6, Math.max(1, current.zoom * factor));
  const next = (extent: number, value: number, delta: number, anchor: number) => {
    const limit = extent * (0.22 + (zoom - 1) * 0.48);
    const offset = anchor + ((value - anchor) * zoom) / current.zoom + delta;
    return Math.max(-limit, Math.min(limit, offset));
  };
  return { ...current, zoom, x: next(w, current.x, dx, anchorX), y: next(h, current.y, dy, anchorY) };
}

// Space reserved for the fixed unit card, shared by framing, clipping and picking.
export function cardGutter(w: number, h: number) {
  if (w <= 800 && h > 480) return { right: 0, bottom: 210 };
  return { right: w < 1100 ? 208 : 250, bottom: 0 };
}
