import { positionTerrace } from "./terraceProjection";
import { liftPx } from "@/lib/photoView";
import * as T from "three";
import { flatIds, floorplates, hasModel, residences, isBasement, type FlatId, type Level } from "@/data/flats";
import { zones } from "@/data/common";

import { basementXZ } from "@/data/basement";
import { origin, scale } from "@/data/stilt";
import { Spring, levelBase } from "@/architecture/selection";
import { buildPackets, type Packets, type Pt, Kit } from "@/architecture/kit";
import { parking, parkingTargets, bridge, contains } from "@/architecture/sectionRooms";

import { liveFlats,liveRoof,useViewer } from "@/lib/viewer";

import { positionGround } from "./groundProjection";
import { positionFlat } from "./angled";
import { positionLabels } from "./volumes";
export const isCut = (level: Level | null) => level !== null && level !== "terrace";
export const scenePose = (floor: Level | null, id: FlatId | null, aspect: number) => {
  const f = id && floorplates[id];
  return f && typeof floor === "number"
    ? {
        x: f.x,
        z: f.z,
        y: levelBase(floor) + 0.63,
        a: -Math.PI,
        p: Math.PI / 4,
        r: aspect < 0.84 ? 44 : Math.max(37, f.depth * 2.13),
      }
    : null;
};
export function roomPoints(id: FlatId) {
  // Local trace coordinates of the spaces in the order of the existing photos.
  const f = floorplates[id],
    n = id === "A3" || id === "A2" ? 45 : 0,
    d = id === "A3" ? 415 : n ? 386 : 381;
  const centres: Pt[] =
    id === "A3"
      ? [
          [78, 144],
          [150, 264],
          [46, 330],
          [25, 215],
          [98, 48],
          [245, 50],
          [204, 209],
          [146, 346],
        ]
      : id === "A4"
        ? [
            [143, 239],
            [248, 140],
            [43, 302],
            [25, 199],
            [98, 48],
            [245, 50],
            [205, 192],
            [139, 329],
          ]
        : [
            [107, 138],
            [193, 228],
            [98, 286],
            [77, 205],
            [142, 48],
            [290, 46],
            [263, 198],
            [191, 309],
          ];
  return residences[id].shots.map((_, i) => {
    const [x, z] = centres[i];
    return new T.Vector3(f.x + (0.5 - x / 345) * f.width, 1.2, f.z + (0.5 - (z + n) / d) * f.depth);
  });
}
export function hitShared(x: number, z: number, level: Level | null) {
  if (level === "ground") {
    const p: Pt = [origin[0] - x / scale, origin[1] - z / scale];
    return zones.find((a) => contains(p, a.polygon))?.id;
  }
  if (isBasement(level)) {
    return parkingTargets.find(({ box: [u, v, r, b] }) => {
      const [X, Z] = basementXZ([u, v]),
        [R, B] = basementXZ([r, b]);
      return x <= X && x >= R && z <= Z && z >= B;
    })?.id;
  }
}
export function createDollhouse(root?: T.Object3D, dusk?: T.IUniform<number>) {
  const group = new T.Group();
  group.name = "Selected cutaway";
  group.renderOrder = 3500;
  // Render the solid section after the lifted translucent shells. Reset depth
  // exactly once, then retain depth writes across every item in the section.
  const gate = new T.Mesh(
    new T.PlaneGeometry(0.001, 0.001),
    new T.MeshBasicMaterial({ transparent: true, depthWrite: false, colorWrite: false }),
  );
  gate.name = "Section depth";
  gate.frustumCulled = false;
  gate.renderOrder = -10;
  gate.onBeforeRender = (renderer) => renderer.clearDepth();
  group.add(gate);
  const models = new Map<string, Packets>();
  const lifts = new Map<string, Spring>(),
    dims = new Map<string, Spring>();
  const reveal = new Spring(0);
  let upper: T.Group | undefined, upperMat: T.ShaderMaterial | undefined;
  // B1 above B2 uses the same vehicle and structural instance buffers. It
  // follows its own LevelMotion and never takes on the hovered bay's lift.
  function parkingAbove(level: Level | null) {
    const pack = models.get("Parking");
    if (level === "basement-2" && root && pack && !upper) {
      upper = new T.Group();
      upper.name = "Lifted B1";
      upper.renderOrder = 2900;
      upperMat = (pack.group.children[0] as T.Mesh<T.BufferGeometry, T.ShaderMaterial>).material.clone();
      upperMat.uniforms.lifts.value = new Float32Array(64);
      upperMat.uniforms.alpha.value = new Float32Array(64).fill(1);
      upperMat.uniforms.fade.value = 0.15;
      for (const mesh of pack.group.children)
        if (mesh instanceof T.InstancedMesh) {
          const clone = new T.InstancedMesh(mesh.geometry, upperMat, mesh.count);
          clone.instanceMatrix = mesh.instanceMatrix;
          clone.instanceColor = mesh.instanceColor;
          clone.frustumCulled = false;
          upper.add(clone);
        }
      group.add(upper);
    }
    if (upper) {
      upper.visible = level === "basement-2";
      upper.position.y =
        root?.getObjectByName("Residences")?.children.find((m) => m.userData.kind === "basement")?.position
          .y ?? 0;
    }
  }
  let current = "",
    active: Packets[] = [];
  const acquire = (key: string, make: () => Kit, ids: string[]) => {
    let pack = models.get(key);
    if (pack) return pack;
    pack = buildPackets(make(), key, ids);
    models.set(key, pack);
    group.add(pack.group);
    return pack;
  };
  function update(camera: T.Camera, w: number, h: number, dt: number, base?: number) {
    const state = useViewer.getState(),
      level = state.selectedFloor,
      flat = state.selectedFlat;
    const kind =
      typeof level === "number"
        ? "rooms"
        : level === "ground"
          ? "ground"
          : isBasement(level) && !state.live3d
            ? "parking"
            : "";
    if (!kind) {
      if (level === "terrace" && !liveRoof(state)) positionTerrace(camera, w, h, base ?? levelBase(level));
      active = [];
      group.visible = false;
      current = "";
      reveal.value = 0;
      reveal.velocity = 0;
      return false;
    }
    if (kind !== current) {
      current = kind;
      // The source renders own all interiors. Only the connector and the two
      // parking decks still need geometry in the selected section.
      active =
        kind === "rooms"
          ? [acquire("Passage", bridge, [])]
          : kind === "parking"
            ? [
                acquire(
                  "Parking",
                  parking,
                  parkingTargets.map((t) => t.id),
                ),
              ]
            : [];
      models.forEach((p) => {
        p.group.visible = active.includes(p);
      });
      lifts.clear();
      dims.clear();
    }
    const y = base ?? levelBase(level!);
    group.position.y = y;
    group.visible = true;
    parkingAbove(level);
    let running = reveal.advance(1, dt, 12);
    const hover = flat ? null : kind === "rooms" ? state.hoveredFlat : state.hoveredSpace;
    const step = (map: Map<string, Spring>, key: string, to: number, initial: number) => {
      if (!map.has(key)) map.set(key, new Spring(initial));
      const s = map.get(key)!;
      if (s.advance(to, dt, 16)) running = true;
      return s.value;
    };
    // The spatial layer owns authored apartments. Keep the photo only on other plates.
    const above = T.MathUtils.smoothstep(camera.position.y - y, 0, 6);
    const opacity = reveal.value * above;
    if (kind === "ground" && !state.live3d) positionGround(camera, w, h, opacity, y);
    if (kind === "rooms") {
      const ready = state.modelView && state.route.step === "level";
      for (const id of flatIds) {
        const lift = step(lifts, id, hover === id ? liftPx : 0, 0);
        const dim = step(dims, id, flat && flat !== id ? 0.15 : hover && hover !== id ? 0.6 : 1, 1);
        positionFlat(camera, w, h, id, y, lift, dim, ready && !(liveFlats(state) && hasModel(id,level)) ? opacity : 0, hover === id);
      }
      if (!flat) positionLabels(camera, w, h, y, ready ? opacity : 0);
    }
    for (const pack of active) {
      const u = pack.uniforms;
      // Parking retains its original entry animation. No interior fade or
      // photo weighting is applied to the residential section.
      if (kind === "parking") u.fade.value = reveal.value;
      u.night.value = dusk?.value ?? (state.night ? 1 : 0);
      if (pack.group.name === "Passage") u.alpha.value[0] = step(dims, "passage", flat ? 0.15 : 1, 1);
      for (const [j, id] of pack.ids.entries()) {
        u.lifts.value[j + 1] = step(lifts, id, hover === id ? 0.6 : 0, 0);
        u.alpha.value[j + 1] = step(dims, id, hover && hover !== id ? 0.78 : 1, 1);
      }
    }
    return running;
  }
  return {
    group,
    update,
    active: () => active,
    dispose() {
      upperMat?.dispose();
      upper?.children.forEach((m) => {
        if (m instanceof T.InstancedMesh) m.dispose();
      });
      models.forEach((p) => p.dispose());
      gate.material.dispose();
      gate.geometry.dispose();
    },
  };
}
