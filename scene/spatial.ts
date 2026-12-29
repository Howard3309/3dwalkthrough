import { spaceRoofPins } from "./terraceProjection";
import * as T from "three";
import { roomZones, roofZones, centre, inside, type SpatialZone } from "@/data/spatial";
import { liveFlats, liveRoof, spatialFlat, useViewer } from "@/lib/viewer";
import { floorplates, liveFlatIds, type LiveId } from "@/data/flats";
import { Spring, levelBase } from "@/architecture/selection";
import { liftPx } from "@/lib/photoView";
import { createCommon } from "./commonModel";
import { roof } from "@/data/project";

export const spatialZones = () => {
  const s = useViewer.getState();
  return liveRoof(s) ? roofZones : spatialFlat(s) ? roomZones(s.selectedFlat) : [];
};
export function spatialHit(ray: T.Ray, base: number, zones: SpatialZone[]) {
  // Pick horizontal room polygons at actual modeled elevations. Ray projection
  // is evaluated in world space every time, independent of camera heading.
  const p = new T.Vector3();
  const plane = new T.Plane(new T.Vector3(0, 1, 0));
  let best: string | undefined;
  let nearest = Infinity;
  for (const z of zones) {
    plane.constant = -(base + z.height);
    if (!ray.intersectPlane(plane, p) || !inside([p.x, p.z], z.polygon)) continue;
    const d = ray.origin.distanceToSquared(p);
    if (d < nearest) {
      best = z.id;
      nearest = d;
    }
  }
  return best;
}
export type SpatialModels = Record<LiveId, { cut: T.Object3D; room: T.Object3D }> & {ground?: T.Object3D; parking?:Record<"basement"|"basement-2",T.Object3D>};

export function createSpatial(models?: SpatialModels) {
  const group = new T.Group(),
    flats = new T.Group(),
    overlay = new T.Group();
  group.name = "Spatial selections";
  flats.renderOrder = 3501;
  const common = createCommon(models?.ground);
  group.add(flats, overlay, common.group);
  const packets = liveFlatIds.map((id) => {
    const flat = new T.Group(),
      lift = new Spring(0),
      dim = new Spring(1);
    flat.name = id + " authored cutaway";
    flat.renderOrder = 3501;
    flat.visible = false;
    flats.add(flat);
    const materials: T.MeshStandardMaterial[] = [];
    function instance(source: T.Object3D, name: string) {
      const copy = source.clone(true);
      copy.name = id + " " + name;
      copy.traverse((n) => {
        n.renderOrder = 3501;
        if (n instanceof T.Mesh) {
          const m = (n.material = n.material.clone() as T.MeshStandardMaterial);
          m.transparent = true;
          m.depthWrite = m.opacity >= 0.99;
          m.forceSinglePass = true;
          n.renderOrder = m.depthWrite ? 0 : 2;
          materials.push(m);
        }
      });
      flat.add(copy);
      return copy;
    }
    const source = models?.[id];
    const cut = source && instance(source.cut, "overview");
    const room = source && source.cut !== source.room ? instance(source.room, "interior") : cut;
    const box = new T.Box3();
    return { id, flat, cut, room, materials, lift, dim, box };
  });
  // Clear once per section. A separate reset per flat would break occlusion at shallow angles.
  const gate = new T.Mesh(
    new T.PlaneGeometry(0.001, 0.001),
    new T.MeshBasicMaterial({ transparent: true, depthWrite: false, colorWrite: false }),
  );
  gate.frustumCulled = false;
  gate.renderOrder = -10;
  gate.onBeforeRender = (r) => r.clearDepth();
  flats.add(gate);
  const hit = new T.Vector3();
  function pickFlat(ray: T.Ray) {
    let nearest = Infinity,
      selected: LiveId | undefined;
    for (const { id, flat, box } of packets) {
      if (!flats.visible || !flat.visible || !ray.intersectBox(box, hit)) continue;
      const distance = ray.origin.distanceToSquared(hit);
      if (distance < nearest) {
        nearest = distance;
        selected = id;
      }
    }
    return selected;
  }
  const highlights = new Map<string, T.Mesh>();
  for (const z of [...liveFlatIds.flatMap(roomZones), ...roofZones]) {
    const shape = new T.Shape(z.polygon.map(([x, y]) => new T.Vector2(x, -y)));
    const g = new T.ShapeGeometry(shape);
    g.rotateX(-Math.PI / 2);
    const m = new T.Mesh(
      g,
      new T.MeshBasicMaterial({
        color: 0xc6a46b,
        transparent: true,
        opacity: 0.27,
        depthWrite: false,
        side: T.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
    );
    m.visible = false;
    overlay.renderOrder = 3503;
    m.renderOrder = 3503;
    overlay.add(m);
    highlights.set(z.id, m);
  }
  function update(camera: T.Camera, w: number, h: number, dt: number, base?: number) {
    const s = useViewer.getState(),
      roofActive = liveRoof(s),
      detail = spatialFlat(s);
    const y = base ?? (s.selectedFloor !== null ? levelBase(s.selectedFloor) : 0);
    flats.visible = !!models && liveFlats(s) && s.modelView && (s.route.step === "level" || detail);
    let animating = false;
    const verticalPixels =
      (Math.abs(new T.Vector3(0, y + 1, 0).project(camera).y - new T.Vector3(0, y, 0).project(camera).y) *
        h) /
      2;
    const rise = Math.min(2.1, liftPx / Math.max(0.01, verticalPixels));
    for (const { id, flat, cut, room, lift, dim, materials, box } of packets) {
      flat.visible = flats.visible && (!detail || s.selectedFlat === id);
      if (!cut || !room) continue;
      cut.visible = !detail || cut === room;
      if (room !== cut) room.visible = detail;
      const hover = flat.visible && !detail ? s.hoveredFlat : null;
      const step = detail || !flat.visible ? 3 : dt;
      if (lift.advance(hover === id ? rise : 0, step, 16)) animating = true;
      if (dim.advance(hover && hover !== id ? 0.6 : 1, step, 16)) animating = true;
      const f = floorplates[id];
      flat.position.set(f.x, y + lift.value, f.z);
      if (flat.visible && !detail && typeof document !== "undefined") {
        document
          .getElementById("anchor-" + id)
          ?.style.setProperty("--unit-offset", -lift.value * verticalPixels + "px");
      }
      for (const m of materials) m.color.setScalar(dim.value);
      // Retain the lower edge only while this apartment owns the hover.
      box.min.set(f.x - f.width / 2, (hover === id ? y : flat.position.y) - 0.24, f.z - f.depth / 2);
      box.max.set(f.x + f.width / 2, flat.position.y + 1.36, f.z + f.depth / 2);
    }
    const zones = roofActive ? roofZones : detail ? roomZones(s.selectedFlat) : [];
    const zoneBase = roofActive ? roof : y;
    for (const [id, m] of highlights) {
      const z = zones.find((z) => z.id === id);
      m.visible = !!z && s.hoveredSpace === id;
      if (z) m.position.y = zoneBase + z.height + 0.04;
    }
    const pins = zones.map(z => {
      const [x, zpos] = centre(z);
      const p = new T.Vector3(x, zoneBase + z.height + (roofActive ? 0.75 : 1.05), zpos).project(camera);
      return { id:z.id, x: ((p.x + 1)*w)/2, y: ((1 - p.y)*h)/2, z:p.z };
    });
    if (roofActive) spaceRoofPins(pins);
    for (const p of pins) {
      const node = document.getElementById("spatial-" + p.id);
      if (!node) continue;
      const { x:sx, y:sy } = p;
      node.style.visibility =
        p.z > -1 && p.z < 1 && sx > 10 && sx < w - 10 && sy > 10 && sy < h - 10 ? "visible" : "hidden";
      node.style.transform = `translate3d(${sx}px,${sy}px,0) translate(-50%,-50%)`;
    }
    return common.update(dt) || animating;
  }
  return {
    group,
    pickFlat,
    pickGround: common.pick,
    update,
    dispose() {
      common.dispose();
      packets.forEach((p) => p.materials.forEach((m) => m.dispose()));
      gate.geometry.dispose();
      gate.material.dispose();
      highlights.forEach((m) => {
        m.geometry.dispose();
        (m.material as T.Material).dispose();
      });
    },
  };
}
