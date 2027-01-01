import {detailSurface,type ContactMaps} from "./surfaceDetail";
import * as T from "three";
import { Spring } from "@/architecture/selection";
import { groundXZ, zones } from "@/data/common";
import { inside } from "@/data/spatial";
import { useViewer } from "@/lib/viewer";

// The same zone keys drive Blender collections, GLB batches, the directory and photo URLs.
export const commonFootprints = zones.map(({ id, polygon }) => ({
  id,
  polygon: polygon.map(groundXZ),
  grade: id.startsWith("drive-")
    ? 0.001
    : id.startsWith("tot-lot")
      ? 0.018
      : id === "entry" || id === "exit"
        ? 0.024
        : 0.3048,
}));
export function createCommon(source?: T.Object3D,maps?:ContactMaps,dusk?:T.IUniform<number>) {
  const group = new T.Group();
  group.name = "Common areas · Blender";
  group.visible = false;
  group.renderOrder = 3501;
  const materials: T.MeshStandardMaterial[] = [];
  const parts = commonFootprints.map(({ id, polygon, grade }) => {
    const layer = new T.Group();
    layer.renderOrder = 3501;
    layer.name = "Ground · " + id;
    const shape = new T.Shape(polygon.map(([x, z]) => new T.Vector2(x, -z)));
    const tint = new T.Mesh(
      new T.ShapeGeometry(shape).rotateX(-Math.PI / 2),
      new T.MeshBasicMaterial({
        color: 0xffc873,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    );
    tint.position.y = grade + 0.012;
    tint.renderOrder = 4;
    tint.visible = false;
    layer.add(tint);
    group.add(layer);
    return {
      id,
      polygon,
      grade,
      layer,
      tint,
      light: new Spring(0),
      dim: new Spring(1),
      finishes: [] as T.MeshStandardMaterial[],
    };
  });
  const targets: T.Mesh[] = [];
  source?.updateMatrixWorld(true);
  source?.traverse((object) => {
    const n = object as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
    if (!n.isMesh) return;
    const id = n.material.name.split("__")[0].slice(2).replaceAll("_", "-");
    const part = parts.find((p) => p.id === id);
    const copy = n.clone(false);
    n.matrixWorld.decompose(copy.position, copy.quaternion, copy.scale);
    const mat = (copy.material = n.material.clone() as T.MeshStandardMaterial);
    mat.transparent = true;
    mat.forceSinglePass = true;
    mat.depthWrite = mat.opacity >= 0.99;
    copy.renderOrder = mat.depthWrite ? 0 : 2;
    detailSurface(mat,"ground",maps?.ground,n.matrixWorld.clone(),dusk);
    materials.push(mat);
    if (part) {
      part.finishes.push(mat);
      copy.userData.zone = id;
      copy.geometry.computeBoundingBox();
      targets.push(copy);
    }
    (part?.layer ?? group).add(copy);
  });
  // Draw after the lifted ghost floors, preserving depth between every room.
  const clear = new T.Mesh(
    new T.PlaneGeometry(0.001, 0.001),
    new T.MeshBasicMaterial({ transparent: true, colorWrite: false, depthWrite: false }),
  );
  clear.frustumCulled = false;
  clear.renderOrder = -10;
  clear.onBeforeRender = (r) => r.clearDepth();
  group.add(clear);
  const plane = new T.Plane(new T.Vector3(0, 1, 0));
  const point = new T.Vector3(),
    caster = new T.Raycaster();
  function pick(ray: T.Ray) {
    if (!group.visible) return;
    // Keep the original footprint active under the raised section on its lower edge.
    const onFloor = (p: (typeof parts)[number]) => {
      plane.constant = -p.grade;
      return ray.intersectPlane(plane, point) && inside([point.x, point.z], p.polygon);
    };
    const active = parts.find((p) => p.id === useViewer.getState().hoveredSpace);
    if (active && active.light.value > 0 && onFloor(active)) return active.id;
    // Test the visible surfaces, including tables, plants and stair flights.
    caster.ray.copy(ray);
    const hit = caster.intersectObjects(targets, false)[0];
    return hit ? String(hit.object.userData.zone) : parts.find(onFloor)?.id;
  }
  function update(dt: number) {
    const s = useViewer.getState();
    const was = group.visible;
    group.visible = !!source && s.selectedFloor === "ground" && s.modelView && s.live3d;
    if (!group.visible && !was) return false;
    const hovered = group.visible ? s.hoveredSpace : null;
    let moving = false;
    for (const p of parts) {
      const selected = hovered === p.id;
      if (p.light.advance(selected ? 1 : 0, group.visible ? dt : 3, 16)) moving = true;
      if (p.dim.advance(hovered && !selected ? 0.7 : 1, group.visible ? dt : 3, 16)) moving = true;
      const t = p.light.value;
      p.layer.position.y = p.id.startsWith("drive-") ? 0 : t * 0.48;
      p.tint.visible = t > 0.001;
      p.tint.material.opacity = t * 0.24;
      for (const m of p.finishes) {
        m.color.setScalar(p.dim.value);
        m.emissive.setRGB(t * 0.12, t * 0.074, t * 0.027);
      }
    }
    return moving;
  }
  return {
    group,
    pick,
    update,
    dispose() {
      clear.geometry.dispose();
      clear.material.dispose();
      for (const p of parts) {
        p.tint.geometry.dispose();
        p.tint.material.dispose();
      }
      for (const m of materials) m.dispose();
    },
  };
}
