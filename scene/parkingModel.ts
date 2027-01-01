import {detailSurface,type ContactMaps} from "./surfaceDetail";
import * as T from "three";
import { Spring, fadedOpacity } from "@/architecture/selection";
import { isBasement, type Basement } from "@/data/levels";
import survey from "@/data/parking-survey.json";
import { useViewer } from "@/lib/viewer";

type Sources = Record<Basement, T.Object3D>;
const footprints = new Map<string, number[]>([
  ...survey.bays.map((box, i): [string, number[]] => ["bay-" + (i + 1), box]),
  ...survey.lifts.map((box, i): [string, number[]] => ["lift-" + i, box]),
  ...survey.stairs.map((box, i): [string, number[]] => ["steps-" + i, box]),
  ["ramp", survey.ramp],
]);

// Bake the GLB's quantisation transforms exactly once. Separate unrendered
// proxies retain collection-level ray hits. The visible deck takes one draw.
function deck(source: T.Object3D, id: Basement,maps?:ContactMaps,dusk?:T.IUniform<number>) {
  source.updateMatrixWorld(true);
  const parts: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>[] = [];
  source.traverse((o) => {
    const n = o as (typeof parts)[number];
    if (n.isMesh) parts.push(n);
  });
  const count = parts.reduce((n, p) => n + p.geometry.attributes.position.count, 0);
  const positions = new T.BufferAttribute(new Float32Array(count * 3), 3);
  const normals = new T.BufferAttribute(new Float32Array(count * 3), 3);
  const colors = new T.BufferAttribute(new Float32Array(count * 3), 3);
  const indices: number[] = [];
  const vec = new T.Vector3();
  let start = 0;
  const targets: T.Mesh[] = [];
  const zones = parts.map((n) => {
    const name = n.material.name.split("__")[0].slice(2).replaceAll("_", "-");
    const { position, normal, color } = n.geometry.attributes;
    const norm = new T.Matrix3().getNormalMatrix(n.matrixWorld);
    const first = start;
    for (let j = 0; j < position.count; j++, start++) {
      vec.fromBufferAttribute(position, j).applyMatrix4(n.matrixWorld);
      positions.setXYZ(start, vec.x, vec.y, vec.z);
      vec.fromBufferAttribute(normal, j).applyNormalMatrix(norm);
      normals.setXYZ(start, vec.x, vec.y, vec.z);
      colors.setXYZ(start, color.getX(j), color.getY(j), color.getZ(j));
    }
    const idx = n.geometry.index;
    for (let j = 0; j < (idx?.count ?? position.count); j++) indices.push(first + (idx ? idx.getX(j) : j));
    const proxy = new T.Mesh(n.geometry, n.material);
    proxy.matrixAutoUpdate = false;
    proxy.matrixWorld.copy(n.matrixWorld);
    proxy.userData.zone = name;
    const box = footprints.get(name);
    n.geometry.computeBoundingBox();
    if (box) targets.push(proxy);
    return {
      first,
      end: start,
      name,
      box,
      proxy,
      y: n.matrixWorld.elements[13],
      lift: new Spring(0),
      dim: new Spring(1),
    };
  });
  const xyz = positions.array.slice(),
    rgb = colors.array.slice();
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", positions.setUsage(T.DynamicDrawUsage));
  geo.setAttribute("color", colors.setUsage(T.DynamicDrawUsage));
  geo.setAttribute("normal", normals);
  geo.setIndex(indices);
  geo.computeBoundingSphere();
  geo.boundingSphere!.radius += 1;
  const surface = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.62,
    transparent: true,
    side: T.DoubleSide,
    depthWrite: true,
  });
  detailSurface(surface,id,maps?.[id],undefined,dusk);
  surface.forceSinglePass = true;
  const mesh = new T.Mesh(geo, surface);
  mesh.name = id === "basement" ? "Basement 01 · Blender" : "Basement 02 · Blender";
  mesh.visible = false;
  const plane = new T.Plane(new T.Vector3(0, 1, 0), -0.012),
    point = new T.Vector3(),
    raycaster = new T.Raycaster();
  function pick(ray: T.Ray) {
    if (!mesh.visible) return;
    const intersects = ray.intersectPlane(plane, point);
    const x = survey.origin[0] - point.x / survey.scale,
      y = survey.origin[1] - point.z / survey.scale;
    const contains = ({ box: b }: (typeof zones)[number]) =>
      intersects && b && x >= b[0] && y >= b[1] && x <= b[2] && y <= b[3];
    const hovered = useViewer.getState().hoveredSpace;
    // Include the unlifted footprint at the trailing edge of a moving target.
    if (hovered && zones.some((z) => z.name === hovered && z.lift.value > 0 && contains(z))) return hovered;
    raycaster.ray.copy(ray);
    const hit = raycaster.intersectObjects(targets, false)[0];
    return hit ? String(hit.object.userData.zone) : zones.find(contains)?.name;
  }
  function update(visible: boolean, hover: string | null, dt: number) {
    if (!visible && !mesh.visible) return false;
    mesh.visible = visible;
    let more = false;
    for (const z of zones) {
      if (!z.box) continue;
      const lift = z.lift.value,
        dim = z.dim.value;
      more = z.lift.advance(hover === z.name ? 1 : 0, dt, 17) || more;
      more = z.dim.advance(hover && hover !== z.name ? 0.64 : 1, dt, 17) || more;
      const t = z.lift.value,
        d = z.dim.value;
      if (t === lift && dim === d) continue;
      z.proxy.matrixWorld.elements[13] = z.y + 0.78 * t;
      for (let i = z.first; i < z.end; i++) {
        const j = 3 * i;
        positions.setY(i, xyz[j + 1] + 0.78 * t);
        colors.setXYZ(i, rgb[j] * d + 0.23 * t, rgb[j + 1] * d + 0.13 * t, rgb[j + 2] * d + 0.022 * t);
      }
      for (const buffer of [positions, colors]) {
        buffer.addUpdateRange(3 * z.first, 3 * (z.end - z.first));
        buffer.needsUpdate = true;
      }
    }
    return more;
  }
  return {
    mesh,
    pick,
    update,
    dispose() {
      geo.dispose();
      surface.dispose();
    },
  };
}

export function createParking(sources?: Sources,maps?:ContactMaps,dusk?:T.IUniform<number>) {
  const group = new T.Group();
  group.name = "Parking sections";
  group.renderOrder = 3501;
  group.visible = false;
  const levels = new Map<Basement, ReturnType<typeof deck>>();
  const faded = new T.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: fadedOpacity,
    depthWrite: false,
  });
  // Share B1's one draw with the upper-deck ghost. Always draw the selected
  // section after the context, with fresh depth between cars, walls and stairs.
  const gate = new T.Mesh(
    new T.PlaneGeometry(0.001, 0.001),
    new T.MeshBasicMaterial({ transparent: true, colorWrite: false, depthWrite: false }),
  );
  gate.onBeforeRender = (r) => {
    // WebGL honours the previous material's depth mask even for gl.clear.
    // The translucent B1 ghost has writes off, so re-enable them first.
    r.state.buffers.depth.setMask(true);
    r.clearDepth();
  };
  gate.frustumCulled = false;
  gate.renderOrder = -10;
  group.add(gate);
  let ghost: T.Mesh | undefined;
  function ensure(id: Basement) {
    if (levels.has(id) || !sources) return;
    const level = deck(sources[id],id,maps,dusk);
    levels.set(id, level);
    group.add(level.mesh);
    if (id === "basement") {
      ghost = new T.Mesh(level.mesh.geometry, faded);
      ghost.name = "Basement 01 · lifted";
      ghost.renderOrder = -20;
      group.add(ghost);
    }
  }
  function update(dt: number, upperY: number) {
    const s = useViewer.getState();
    const active = sources && s.live3d && isBasement(s.selectedFloor) ? s.selectedFloor : null;
    if (!active && !group.visible) return false;
    group.visible = !!active;
    if (active) {
      ensure("basement");
      ensure(active);
    }
    if (ghost) {
      ghost.visible = active === "basement-2";
      ghost.position.y = upperY;
    }
    let more = false;
    levels.forEach((level, id) => {
      more =
        level.update(id === active, id === active ? s.hoveredSpace : null, id === active ? dt : 3) || more;
    });
    return more;
  }
  function pick(ray: T.Ray) {
    const level = useViewer.getState().selectedFloor;
    return group.visible && isBasement(level) ? levels.get(level)?.pick(ray) : undefined;
  }
  return {
    group,
    update,
    pick,
    dispose() {
      levels.forEach((d) => d.dispose());
      faded.dispose();
      gate.material.dispose();
      gate.geometry.dispose();
    },
  };
}
