import { photoGestures } from "./photoGestures";
import { photoHit } from "./angled";
import { hitShared } from "./dollhouse";
import * as T from "three";
import type { FlatId } from "@/data/flats";
import { spatialHit,spatialZones } from "./spatial";
import { roof } from "@/data/project";
import { levelBase } from "@/architecture/selection";
import { liveRoof,liveFlats,spatialFlat,currentLevel, photoOverview, useViewer, openFurnishedFlat, type Level } from "@/lib/viewer";
import { ownerOf, rank } from "@/architecture/selection";
import { floorplates, isBasement } from "@/data/flats";
import { halfZ, wing, storey, stilt, slabBottom, corridor } from "@/data/project";

export type Hit = { flat: FlatId } | { level: Level } | { space: string } | null;

// Keep picking independent of OrbitControls. Once a drag, pinch or non-primary
// pointer starts, neither pointerup can select anything, even back at the origin.
export function bindPicking(canvas: HTMLCanvasElement, hit: (x: number, y: number) => Hit) {
  const unbindPhoto = photoGestures(canvas, () => {
    down = null;
  });
  const active = new Set<number>();
  let down: { id: number; x: number; y: number; tolerance: number; flat?: FlatId; space?:string } | null = null;
  let pos: PointerEvent | null = null,
    raf = 0;
  const clear = () => {
    canvas.style.cursor = "";
    useViewer.getState().hoverFloor(null);
    useViewer.getState().hoverSpace(null);
  };
  const cancelHover = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    pos = null;
    clear();
  };
  // React can dispatch an overlay's pointer-enter before the native canvas
  // pointer-leave. In that case preserve the new hover and drop the queued ray.
  function leave(e: PointerEvent) {
    const related = e.relatedTarget;
    if (related instanceof Element && related.closest('.unit-marker, .level-button, [id^="spatial-roof-"]')) {
      cancelAnimationFrame(raf);
      raf = 0;
      pos = null;
      canvas.style.cursor = "";
    } else cancelHover();
  }
  function hover() {
    raf = 0;
    if (!pos || active.size) return;
    const result = hit(pos.clientX, pos.clientY);
    canvas.style.cursor = result ? "pointer" : "";
    useViewer.getState().hoverSpace(result && "space" in result ? result.space : null);
    if (result && "space" in result) return;
    if (result && "flat" in result) useViewer.getState().hoverFlat(result.flat);
    else useViewer.getState().hoverFloor(result?.level ?? null);
  }
  function start(e: PointerEvent) {
    // A click on the lifted top edge must survive the hover spring returning
    // to rest between press and release. Moving/pinching still cancels it.
    const picked = photoOverview(useViewer.getState()) ? hit(e.clientX, e.clientY) : null;
    cancelHover();
    active.add(e.pointerId);
    down =
      active.size === 1 && e.isPrimary && e.button === 0 && !e.shiftKey && !e.ctrlKey && !e.metaKey
        ? {
            space: picked && "space" in picked ? picked.space : undefined,
            flat: picked && "flat" in picked ? picked.flat : undefined,
            id: e.pointerId,
            x: e.clientX,
            y: e.clientY,
            tolerance: e.pointerType === "touch" ? 8 : 4,
          }
        : null;
    if (canvas.hasPointerCapture?.(e.pointerId) === false) canvas.setPointerCapture(e.pointerId);
  }
  function check(e: PointerEvent) {
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > down.tolerance) down = null;
  }
  function move(e: PointerEvent) {
    if (active.size) {
      check(e);
      return;
    }
    if (e.pointerType === "touch" || e.buttons) return;
    pos = e;
    if (!raf) raf = requestAnimationFrame(hover);
  }
  function end(e: PointerEvent) {
    check(e);
    active.delete(e.pointerId);
    if (!down || e.pointerId !== down.id) return;
    const pressedFlat = down.flat, pressedSpace=down.space;
    down = null;
    const state = useViewer.getState(),
      result = pressedSpace && photoOverview(state) ? {space:pressedSpace} : pressedFlat && photoOverview(state) ? { flat: pressedFlat } : hit(e.clientX, e.clientY);
    if (result && "space" in result) {
      if(state.selectedFloor==="ground"){
        state.dispatch({type:"zone",zone:result.space});
        return;
      }
      const zone=spatialZones().find(z=>z.id===result.space);
      if(zone)state.dispatch(liveRoof(state)?{type:"gallery",index:zone.index}:{type:"shot",index:zone.index});
      else state.dispatch({ type: "gallery" });
      return;
    }
    if (!result && (liveRoof(state)||spatialFlat(state)||isBasement(state.selectedFloor))) return;
    if (!result && state.selectedFlat) {
      state.selectFlat(null);
      return;
    }
    if (!result) state.clearSelection();
    else if ("flat" in result) {
      if (state.selectedFlat) state.selectFlat(result.flat);
      else openFurnishedFlat(result.flat);
    } else state.selectFloor(result.level);
  }
  function cancel(e: PointerEvent) {
    active.delete(e.pointerId);
    down = null;
    cancelHover();
  }
  function reset() {
    active.clear();
    down = null;
    cancelHover();
  }
  const options = { capture: true };
  canvas.addEventListener("pointerdown", start, options);
  canvas.addEventListener("pointermove", move, options);
  canvas.addEventListener("pointerup", end, options);
  canvas.addEventListener("pointercancel", cancel, options);
  canvas.addEventListener("lostpointercapture", cancel, options);
  canvas.addEventListener("pointerleave", leave);
  canvas.addEventListener("wheel", cancelHover);
  window.addEventListener("blur", reset);
  return () => {
    reset();
    unbindPhoto();
    canvas.removeEventListener("pointerdown", start, options);
    canvas.removeEventListener("pointermove", move, options);
    canvas.removeEventListener("pointerup", end, options);
    canvas.removeEventListener("pointercancel", cancel, options);
    canvas.removeEventListener("lostpointercapture", cancel, options);
    canvas.removeEventListener("pointerleave", leave);
    canvas.removeEventListener("wheel", cancelHover);
    window.removeEventListener("blur", reset);
  };
}

// Five invisible pick primitives per level bridge the gaps between individual
// railing bars. They belong to the floor group and follow the animated transforms.
export function attachPicking(
  canvas: HTMLCanvasElement,
  camera: T.Camera,
  levels: T.Object3D[],
  getFlats: () => T.Group | undefined,
  imported = false,
  pickFlat?:(ray:T.Ray)=>FlatId | undefined,
  pickGround?:(ray:T.Ray)=>string | undefined,
  pickParking?:(ray:T.Ray)=>string | undefined,
) {
  const cube = new T.BoxGeometry();
  const proxyMaterial = new T.MeshBasicMaterial({ side: T.DoubleSide });
  const probe = new T.Mesh(cube, proxyMaterial);
  const proxies: T.Object3D[] = [],
    targets: T.Object3D[] = [];
  // A proxy has no renderer material and contributes no draw calls. Reuse one
  // scratch mesh for ray tests so every mesh in the model is real architecture.
  const hits: T.Intersection[] = [];
  function intersect(this: T.Object3D, ray: T.Raycaster, out: T.Intersection[]) {
    probe.matrixWorld.copy(this.matrixWorld);
    hits.length = 0;
    probe.raycast(ray, hits);
    for (const hit of hits) {
      hit.object = this;
      out.push(hit);
    }
  }
  for (const group of levels) {
    if (imported) {
      group.traverse((o) => {
        if (o instanceof T.Mesh) targets.push(o);
      });
      continue;
    }
    const level = ownerOf(group);
    if (isBasement(level)) continue;
    if (level === "terrace") {
      // The lift roof and stair walls extend above the storey proxies.
      // Test those surfaces directly, without raycasting every palm frond.
      group.getObjectByName("Blender terrace")?.traverse((part) => {
        if (part instanceof T.Mesh && part.material.name === "TerraceFabric") targets.push(part);
      });
    }
    const h = level === "ground" ? stilt : typeof level === "number" ? storey : 2;
    const y = h / 2 + slabBottom;
    function add(x: number, z: number, w: number, d: number) {
      const mesh = new T.Object3D();
      mesh.raycast = intersect;
      mesh.visible = false;
      mesh.name = "Pick area";
      mesh.position.set(x, y, z);
      mesh.scale.set(w, h, d);
      group.add(mesh);
      proxies.push(mesh);
      targets.push(mesh);
    }
    for (const { x, z, depth } of Object.values(floorplates)) {
      add(x, z, wing.width, depth);
    }
    add(0, 0, corridor, 2 * halfZ - 1.2);
  }
  const ray = new T.Raycaster(),
    point = new T.Vector2();
  const stop = bindPicking(canvas, (x, y) => {
    const rect = canvas.getBoundingClientRect();
    point.set((2 * (x - rect.left)) / rect.width - 1, 1 - (2 * (y - rect.top)) / rect.height);
    camera.updateMatrixWorld();
    ray.setFromCamera(point, camera);
    const state = useViewer.getState();
    if (state.live3d && (state.selectedFloor==="ground" || isBasement(state.selectedFloor)) && photoOverview(state)) {
      if (camera.projectionMatrix.elements[15]===1) {
        ray.ray.origin.set(point.x,point.y,-1).unproject(camera);
        ray.ray.direction.set(point.x,point.y,0.5).unproject(camera).sub(ray.ray.origin).normalize();
      }
      const space=state.selectedFloor==="ground" ? pickGround?.(ray.ray) : pickParking?.(ray.ray);
      return space ? {space}:null;
    }
    if (liveRoof(state)||spatialFlat(state)) {
      const space=spatialHit(ray.ray, liveRoof(state)?roof:levelBase(state.selectedFloor!),spatialZones());
      return space ? {space}:null;
    }
    const flats = getFlats();
    if (flats?.visible && typeof currentLevel(useViewer.getState()) === "number") {
      const photo = photoHit(x - rect.left, y - rect.top);
      if (photo) return { flat: photo };
      if(liveFlats(state)&&photoOverview(state)){
        // The overview sets a parallel lens on the shared perspective camera.
        // Unproject two points instead of sending every ray from the eye.
        ray.ray.origin.set(point.x,point.y,-1).unproject(camera);
        ray.ray.direction.set(point.x,point.y,0.5).unproject(camera).sub(ray.ray.origin).normalize();
        const id=pickFlat?.(ray.ray);
        if(id)return {flat:id};
      }
      if (photoOverview(useViewer.getState())) return null;
    }
    if (photoOverview(state)) return null;
    if (isBasement(state.selectedFloor)) {
      const p = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -0.75), new T.Vector3());
      const space = p && hitShared(p.x, p.z, state.selectedFloor);
      return space ? { space } : null;
    }
    if (state.selectedFlat) return null;
    const first = ray.intersectObjects(targets, false).find((hit) => {
      for (let n = hit.object.parent; n; n = n.parent) if (!n.visible) return false;
      return true;
    });
    const level = first ? ownerOf(first.object) : null;
    return level === null ? null : { level };
  });
  return () => {
    stop();
    for (const p of proxies) p.removeFromParent();
    cube.dispose();
    proxyMaterial.dispose();
  };
}
