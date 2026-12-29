import { isBasement } from "@/data/levels";
import { floorWindow } from "./residentialView";
import { changePhoto, turnPhoto } from "@/lib/photoView";
import { photoOverview, useViewer } from "@/lib/viewer";

// Own the entire gesture, including one that starts over an SVG room or pin.
// Keep capture on its original element so a tap still follows the normal flow.
export function photoGestures(canvas: HTMLCanvasElement, cancelPick: () => void) {
  const pointers = new Map<number, PointerEvent>();
  const overlay = ".zone-footprints, .terrace-map, .terrace-pin, .marker-anchor .unit-marker";
  let dragged = false;
  function accepts(target: EventTarget | null) {
    const state = useViewer.getState();
    return (
      state.route.step === "level" &&
      photoOverview(state) &&
      (target === canvas || (target instanceof Element && !!target.closest(overlay)))
    );
  }
  function origin(w: number, h: number) {
    const level = useViewer.getState().selectedFloor;
    if (level === "ground" && !useViewer.getState().live3d) return { x: w * (w > 1030 && h > 680 ? 0.455 : 0.5), y: h * 0.475 };
    const { left, right, top, bottom } = floorWindow(w, h, level === "terrace", level === "ground", isBasement(level));
    return { x: (left + right) / 2, y: (top + bottom) / 2 };
  }
  function centre() {
    const [a, b = a] = pointers.values();
    return {
      x: (a.clientX + b.clientX) / 2,
      y: (a.clientY + b.clientY) / 2,
      span: Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)),
    };
  }
  function down(e: PointerEvent) {
    if (!pointers.size) dragged = false;
    if (!accepts(e.target) || !(e.target instanceof Element)) return;
    pointers.set(e.pointerId, e);
    if (pointers.size > 1) {
      dragged = true;
      cancelPick();
    }
    if (e.target !== canvas) e.target.setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent) {
    const s = useViewer.getState();
    if (!photoOverview(s) || !pointers.has(e.pointerId)) return;
    const from = centre();
    if (!dragged && Math.hypot(e.clientX - from.x, e.clientY - from.y) <= (e.pointerType === "touch" ? 8 : 4))
      return;
    if (!dragged) cancelPick();
    dragged = true;
    pointers.set(e.pointerId, e);
    const to = centre(),
      { left, top, width, height } = canvas.getBoundingClientRect();
    if (pointers.size === 1 && !e.shiftKey && !(e.buttons & 2)) {
      const rate = (360 * 0.58) / height;
      s.setPhoto(turnPhoto(s.photo, (from.x - to.x) * rate, (to.y - from.y) * rate));
      return;
    }
    const pivot = origin(width, height);
    s.setPhoto(
      changePhoto(
        s.photo,
        width,
        height,
        to.span / from.span,
        to.x - from.x,
        to.y - from.y,
        from.x - left - pivot.x,
        from.y - top - pivot.y,
      ),
    );
  }
  function up(e: PointerEvent) {
    if (!pointers.delete(e.pointerId)) return;
    if (dragged) {
      cancelPick();
      return;
    }
    // A browser can suppress the next click after a fast swipe. Resolve the
    // captured touch on pointerup just as the canvas picker does. Never
    // activate on cancellation, lift after pinch or loss of capture.
    if (
      e.type === "pointerup" &&
      e.pointerType === "touch" &&
      e.isPrimary &&
      e.target !== canvas &&
      e.target instanceof Element &&
      accepts(e.target)
    ) {
      e.target.dispatchEvent(
        new MouseEvent("click", { bubbles: true, cancelable: true, clientX: e.clientX, clientY: e.clientY }),
      );
    }
  }
  function reset() {
    dragged = false;
    pointers.clear();
  }
  function click(e: MouseEvent) {
    if (dragged && e.detail && accepts(e.target)) {
      e.preventDefault();
      e.stopPropagation();
    }
  }
  function wheel(e: WheelEvent) {
    if (!accepts(e.target)) return;
    e.preventDefault();
    const s = useViewer.getState();
    const { width, height, left, top } = canvas.getBoundingClientRect();
    const pivot = origin(width, height);
    s.setPhoto(
      changePhoto(
        s.photo,
        width,
        height,
        Math.exp(-e.deltaY * (e.deltaMode === 1 ? 0.035 : 0.0016)),
        0,
        0,
        e.clientX - left - pivot.x,
        e.clientY - top - pivot.y,
      ),
    );
  }
  function touchStart(e: TouchEvent) {
    if (e.cancelable && accepts(e.target)) e.preventDefault();
  }
  function context(e: MouseEvent) {
    if (accepts(e.target)) e.preventDefault();
  }
  const controller = new AbortController(),
    options = { capture: true, signal: controller.signal };
  window.addEventListener("touchstart", touchStart, { ...options, passive: false });
  window.addEventListener("contextmenu", context, options);
  window.addEventListener("pointerdown", down, options);
  window.addEventListener("pointermove", move, options);
  window.addEventListener("pointerup", up, options);
  window.addEventListener("pointercancel", up, options);
  window.addEventListener("lostpointercapture", up, options);
  window.addEventListener("wheel", wheel, { ...options, passive: false });
  window.addEventListener("click", click, options);
  // Listen only for window blur. A focus change from a level button is part of the same drag.
  window.addEventListener("blur", reset, { signal: controller.signal });
  return () => controller.abort();
}
