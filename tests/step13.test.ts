import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { parkingTargets } from "@/architecture/sectionRooms";
import { createParking } from "@/scene/parkingModel";
import { applyFloorLens } from "@/scene/residentialView";
import { homePhoto } from "@/lib/photoView";
import { photoOverview, useViewer } from "@/lib/viewer";
import { fromURL, reduceRoute, toURL } from "@/lib/navigation";
import survey from "@/data/parking-survey.json";
import { printedParking } from "@/data/basement";
const {
  origin: [ox, oy],
  scale,
  bays,
  columns,
  lifts,
  stairs,
  ramp,
} = survey;
const centre = ([x, y, X, Y]: number[], h = 0) =>
  new T.Vector3((ox - (x + X) * 0.5) * scale, h, (oy - (y + Y) * 0.5) * scale);
const areas = [...bays, ...lifts, ...stairs, ramp];
const ids = parkingTargets.map((p) => p.id);
test("Shared 01/02 sheet keeps open aisles, 37 distinct car symbols and 52 pier outlines", () => {
  assert.equal(printedParking, 38);
  assert.equal(bays.length, 37);
  assert.equal(columns.length, 52);
  assert.equal(ids.length, 42);
  for (const [i, [x, y, X, Y]] of bays.entries()) {
    for (const [u, v, U, V] of [...bays.slice(i + 1), ...columns, ...stairs, ...lifts, ramp]) {
      assert(X <= u || x >= U || Y <= v || y >= V, "Overlap at " + ids[i]);
    }
  }
  assert(Math.abs((384.846 - 332.201) * scale - 5.4864) < 1e-6);
});
async function load(id: string) {
  assert(statSync("incoming/Serilingampally-Basement-" + id + ".blend").size > 100000);
  const b = readFileSync("public/parking-live/b" + id + ".glb");
  const scene = (
    await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(Uint8Array.from(b).buffer, "")
  ).scene;
  scene.updateMatrixWorld(true);
  const found = new Set<string>();
  scene.traverse((n) => {
    const m = n as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
    if (!m.isMesh) return;
    const name = m.material.name.split("__")[0].slice(2).replaceAll("_", "-");
    found.add(name);
    if (name === "Structure") return;
    const i = ids.indexOf(name);
    assert(i >= 0, name);
    const b = new T.Box3().setFromObject(m, true);
    const c = centre(areas[i]);
    assert(b.containsPoint(c.clone().setY((b.min.y + b.max.y) / 2)), name);
    if (name.startsWith("bay-")) {
      assert(b.max.y > 1.36);
      assert(b.getCenter(new T.Vector3()).setY(0).distanceTo(c) < 0.05);
    }
  });
  assert.deepEqual(found, new Set([...ids, "Structure"]));
  return scene;
}
test("Authored parking decks, 84 interactive collections, raised B1, gallery and 360° alignment", async () => {
  const m = createParking({ basement: await load("01"), "basement-2": await load("02") });
  const old = useViewer.getState();
  try {
    useViewer.setState({ live3d: true });
    for (const level of ["basement", "basement-2"] as const) {
      const two = level === "basement-2";
      const route = { level, step: "level" } as const;
      useViewer.getState().restore(route);
      assert(photoOverview(useViewer.getState()));
      m.update(3, two ? 13 : 0);
      const ghost = m.group.getObjectByName("Basement 01 · lifted") as T.Mesh<
        T.BufferGeometry,
        T.MeshBasicMaterial
      >;
      assert.equal(ghost.visible, two);
      assert.equal(ghost.material.opacity, 0.15);
      if (two) assert.equal(ghost.position.y, 13);
      const active = m.group.getObjectByName(
        two ? "Basement 02 · Blender" : "Basement 01 · Blender",
      ) as T.Mesh;
      assert(active.visible);
      assert.equal(m.group.getObjectByName("Basement 01 · Blender")!.visible, !two);
      const pos = active.geometry.attributes.position;
      const original = pos.array.slice();
      for (const [i, area] of areas.entries()) {
        const ray = new T.Ray(centre(area, 20), new T.Vector3(0, -1, 0));
        assert.equal(m.pick(ray), ids[i]);
        useViewer.getState().hoverSpace(ids[i]);
        m.update(3, two ? 13 : 0);
        assert.equal(m.pick(ray), ids[i]);
        assert(
          pos.array.some((n, j) => j % 3 === 1 && n - original[j] > 0.75),
          ids[i],
        );
        useViewer.getState().hoverSpace(null);
        m.update(3, two ? 13 : 0);
      }
      assert.deepEqual(pos.array, original);
      const camera = new T.PerspectiveCamera(36, 1.6, 0.1, 500);
      for (let yaw = 0; yaw <= 360; yaw += 15) {
        camera.position.setFromSphericalCoords(103, Math.PI / 4, Math.PI + (yaw * Math.PI) / 180);
        camera.lookAt(0, 0, 0);
        camera.updateMatrixWorld();
        applyFloorLens(
          camera,
          1280,
          800,
          { ...homePhoto, yaw, zoom: 1.32, x: 21, y: -12 },
          false,
          false,
          true,
        );
        for (const j of [1, 22, 35, 41]) {
          const v = centre(areas[j], j === 41 ? 0.44 : 1.35).project(camera);
          const a = new T.Vector3(v.x, v.y, -1).unproject(camera);
          const d = new T.Vector3(v.x, v.y, 0.5).unproject(camera).sub(a).normalize();
          assert.equal(m.pick(new T.Ray(a, d)), ids[j], level + " at " + yaw + " " + ids[j]);
        }
      }
      const gallery = reduceRoute(route, { type: "gallery" });
      assert.equal(gallery.step, "gallery");
      assert.deepEqual(fromURL(toURL(gallery, new URL("https://test.local/"))), gallery);
      assert.deepEqual(reduceRoute(gallery, { type: "back" }), route);
    }
    useViewer.setState({ live3d: false });
    m.update(3, 0);
    assert(!m.group.visible);
    assert(!photoOverview(useViewer.getState()));
  } finally {
    m.dispose();
    useViewer.setState(old);
  }
});
