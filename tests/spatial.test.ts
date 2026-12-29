import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import * as T from "three";
import { atLevel, floorplates } from "@/data/flats";
import { a1Zones, a2Zones, a3Zones, a4Zones, roofZones, inside, centre } from "@/data/spatial";
import { spatialHit } from "@/scene/spatial";
import { reduceRoute, visibleShots } from "@/lib/navigation";
test("A3 new PDF media and live routes are shared on every floor", () => {
  assert.equal(atLevel(1, "A3").shots.length, 11);
  for (let n = 1; n <= 11; n++) {
    const r = reduceRoute({ step: "level", level: n }, { type: "flat", id: "A3" });
    assert.equal(r.step, "flat");
    assert.equal(visibleShots(r).length, 11);
    for (let i = 0; i < 11; i++) {
      assert.ok(existsSync("public" + visibleShots(r)[i].src));
      const shot = reduceRoute(r, { type: "shot", index: i });
      assert.equal(shot.step, "shot");
      assert.deepEqual(reduceRoute(shot, { type: "back" }), r);
    }
  }
  const glb = readFileSync("public/a3-live/model.glb");
  assert.equal(glb.toString("ascii", 0, 4), "glTF");
  const json = JSON.parse(glb.toString("utf8", 20, 20 + glb.readUInt32LE(12)));
  assert.ok(json.meshes.length >= 2 && json.extensionsUsed.includes("EXT_meshopt_compression"));
});
test("Spatial polygons pick at world coordinates from several directions", () => {
  for (const zs of [a1Zones, a2Zones, a3Zones, a4Zones, roofZones])
    for (const z of zs) {
      const [x, y] = centre(z);
      if (!inside([x, y], z.polygon)) continue;
      const aim = new T.Vector3(x, z.height, y);
      for (const angle of [0, 1.57, 3.14, 4.71]) {
        const dir = new T.Vector3(Math.cos(angle), 2, Math.sin(angle)).normalize();
        const ray = new T.Ray(aim.clone().addScaledVector(dir, 20), dir.negate());
        const hit = spatialHit(ray, 0, zs);
        assert.equal(hit, z.id);
      }
    }
  assert.ok(Math.abs(floorplates.A3.width - 15.312) < 0.1);
  assert.ok(Math.abs(floorplates.A3.depth - 18.418) < 0.1);
});

import { liveFlatIds, hasModel } from "@/data/flats";
import { roomZones } from "@/data/spatial";
import { fromURL, toURL } from "@/lib/navigation";
import { createSpatial } from "@/scene/spatial";
import { useViewer, openFurnishedFlat } from "@/lib/viewer";
import { applyFloorLens } from "@/scene/residentialView";
import { homePhoto } from "@/lib/photoView";

test("Every authored room on all eleven floors opens a valid photo, with reversible URLs", () => {
  const url = new URL("https://example.org/?quality=low");
  for (const id of liveFlatIds) {
    const zones = roomZones(id);
    const shots = atLevel(1, id).shots;
    assert.equal(new Set(zones.map((z) => z.index)).size, shots.length);
    for (let n = 1; n <= 11; n++) {
      assert(hasModel(id, n));
      assert.equal(atLevel(n, id), atLevel(1, id));
      const flat = reduceRoute({ step: "level", level: n }, { type: "flat", id });
      assert.equal(flat.step, "flat");
      for (const z of zones) {
        assert(shots[z.index]);
        assert.ok(existsSync("public" + shots[z.index].src));
        const photo = reduceRoute(flat, { type: "shot", index: z.index });
        assert.deepEqual(fromURL(toURL(photo, url)), photo);
        assert.deepEqual(reduceRoute(photo, { type: "back" }), flat);
      }
      const plan = reduceRoute(flat, { type: "unfold" });
      assert.equal(plan.step, "plan");
      assert.deepEqual(fromURL(toURL(plan, url)), plan);
    }
  }
  assert(hasModel("A1", 1));
  assert(!hasModel("A2", "ground"));
});
test("A1, A2 and A4 files have distinct compressed geometry, colour and glass", () => {
  for (const id of ["A1", "A2", "A4"]) {
    const buffers = ["model", "interior"].map((name, i) => {
      assert(existsSync("incoming/Flat-" + id + "-" + (i ? "Interiors" : "Cutaway") + ".blend"));
      const b = readFileSync("public/" + id.toLowerCase() + "-live/" + name + ".glb");
      assert.equal(b.toString("ascii", 0, 4), "glTF");
      assert.equal(b.readUInt32LE(8), b.length);
      const gl = JSON.parse(b.toString("utf8", 20, 20 + b.readUInt32LE(12)));
      assert(gl.extensionsUsed.includes("EXT_meshopt_compression"));
      assert(gl.materials.some((m: { name: string }) => m.name === "Glass"));
      for (const mesh of gl.meshes) assert("COLOR_0" in mesh.primitives[0].attributes);
      return b;
    });
    assert(!buffers[0].equals(buffers[1]));
  }
});
test("Overview picking survives parallel lens, pan, yaw, hover and model switching", () => {
  const source = () => ({ cut: new T.Group(), room: new T.Group() });
  const models = { A1: source(), A2: source(), A3: source(), A4: source() };
  models.A3.room = models.A3.cut;
  const system = createSpatial(models);
  const prev = useViewer.getState();
  try {
    const camera = new T.PerspectiveCamera(35, 1.6, 0.1, 500);
    useViewer.setState({ live3d: true });
    useViewer.getState().restore({ step: "level", level: 1 });
    for (const id of liveFlatIds)
      for (const yaw of [0, 40, 90, 180, 270]) {
        camera.position.setFromSphericalCoords(80, Math.PI / 4, Math.PI + (yaw * Math.PI) / 180);
        camera.lookAt(0, 0, 0);
        camera.updateMatrixWorld();
        applyFloorLens(camera, 1280, 800, { ...homePhoto, zoom: 1.2, x: 14, y: -12, yaw });
        const f = floorplates[id];
        useViewer.getState().hoverFlat(id);
        system.update(camera, 1280, 800, 3, 0);
        const pos = new T.Vector3(f.x, 0, f.z).project(camera);
        const origin = new T.Vector3(pos.x, pos.y, -1).unproject(camera);
        const dir = new T.Vector3(pos.x, pos.y, 0.5).unproject(camera).sub(origin).normalize();
        assert.equal(system.pickFlat(new T.Ray(origin, dir)), id);
        assert(system.group.getObjectByName(id + " authored cutaway")!.position.y > 0.59);
      }
    useViewer.setState({ live3d: false });
    for (const id of liveFlatIds) {
      openFurnishedFlat(id);
      assert.equal(useViewer.getState().route.step, "plan");
    }
  } finally {
    system.dispose();
    useViewer.setState(prev, true);
  }
});
